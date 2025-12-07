import rfpRepository from './rfp.repository';
import { ERROR_MESSAGES } from '../../constants/appMessages';
import aiService from '../../services/aiService';
import emailService from '../../services/emailService';
import vendorService from '../vendor/vendor.service';
import path from 'path';
import ejs from 'ejs';
import { promisify } from 'util';

const renderFile = promisify(ejs.renderFile) as (file: string, data?: any, options?: any) => Promise<string>;

const getTemplatePath = (templateName: string): string => {
  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction) {
    return path.join(process.cwd(), 'templates', templateName);
  }
  return path.join(__dirname, '../../templates', templateName);
};

class RFPService {
  async createRFP(naturalLanguageInput: string): Promise<any> {
    try {
      const structuredRFP = await aiService.parseRFPInput(naturalLanguageInput);
      const rfpData = {
        ...structuredRFP,
        naturalLanguageInput
      };
      return await rfpRepository.create(rfpData);
    } catch (error: any) {
      console.error('Error creating RFP:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async getRFPById(id: string): Promise<any> {
    try {
      const rfp = await rfpRepository.findById(id);
      if (!rfp) {
        throw new Error(ERROR_MESSAGES.RFP_NOT_FOUND);
      }
      return rfp;
    } catch (error: any) {
      console.error('Error getting RFP by ID:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async getAllRFPs(filters: any = {}): Promise<any[]> {
    try {
      return await rfpRepository.findAll(filters);
    } catch (error: any) {
      console.error('Error getting all RFPs:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async updateRFP(id: string, updateData: any): Promise<any> {
    try {
      const existingRFP = await this.getRFPById(id);
      const updatedRFP = await rfpRepository.update(id, updateData);
      
      if (existingRFP.status === 'sent' && existingRFP.sentVendors && existingRFP.sentVendors.length > 0) {
        await this.sendRFPUpdateToVendors(id).catch(err => {
          console.error('Failed to send RFP update emails:', err);
        });
      }
      
      return updatedRFP;
    } catch (error: any) {
      console.error('Error updating RFP:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async sendRFPUpdateToVendors(rfpId: string): Promise<void> {
    try {
      const rfp = await this.getRFPById(rfpId);
      
      if (!rfp.sentVendors || rfp.sentVendors.length === 0) {
        return;
      }

      const vendorIds = rfp.sentVendors.map((v: any) => v._id?.toString() || v.toString());
      const vendors = await vendorService.getVendorsByIds(vendorIds);
      
      if (vendors.length === 0) {
        return;
      }

      const templatePath = getTemplatePath('rfp-update-email.ejs');
      const emailSubject = `RFP Update: ${rfp.title} [RFP-${rfp._id}] - Please Revise Your Proposal`;

      const emailResults = await Promise.allSettled(
        vendors.map(async (vendor) => {
          const htmlContent = await renderFile(templatePath, {
            vendorName: vendor.contactPerson || vendor.name,
            rfpId: rfp._id.toString(),
            rfpTitle: rfp.title,
            description: rfp.description,
            requirements: rfp.requirements || [],
            budget: rfp.budget,
            currency: rfp.currency || 'USD',
            deadline: rfp.deadline ? new Date(rfp.deadline).toLocaleDateString() : null,
            deliveryDate: rfp.deliveryDate ? new Date(rfp.deliveryDate).toLocaleDateString() : null,
            paymentTerms: rfp.paymentTerms,
            warranty: rfp.warranty,
          });

          await emailService.sendRFPUpdateEmail(
            vendor.email,
            emailSubject,
            htmlContent as string
          );

          return vendor;
        })
      );

      const successful = emailResults.filter(r => r.status === 'fulfilled').length;

      if (successful > 0) {
        await rfpRepository.updateLastSentAt(rfpId);
      }
    } catch (error: any) {
      console.error('Error sending RFP update to vendors:', error);
      throw error;
    }
  }

  async deleteRFP(id: string): Promise<any> {
    try {
      await this.getRFPById(id);
      return await rfpRepository.delete(id);
    } catch (error: any) {
      console.error('Error deleting RFP:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async sendRFPToVendors(rfpId: string, vendorIds: string[]): Promise<any> {
    try {
      const rfp = await this.getRFPById(rfpId);
      const vendors = await vendorService.getVendorsByIds(vendorIds);
      
      if (vendors.length === 0) {
        throw new Error('No valid vendors found');
      }

      const templatePath = getTemplatePath('rfp-email.ejs');
      const emailSubject = `RFP Request: ${rfp.title} [RFP-${rfp._id}]`;

      const emailResults = await Promise.allSettled(
        vendors.map(async (vendor) => {
          const htmlContent = await renderFile(templatePath, {
            vendorName: vendor.contactPerson || vendor.name,
            rfpId: rfp._id.toString(),
            rfpTitle: rfp.title,
            description: rfp.description,
            requirements: rfp.requirements || [],
            budget: rfp.budget,
            currency: rfp.currency || 'USD',
            deadline: rfp.deadline ? new Date(rfp.deadline).toLocaleDateString() : null,
            deliveryDate: rfp.deliveryDate ? new Date(rfp.deliveryDate).toLocaleDateString() : null,
            paymentTerms: rfp.paymentTerms,
            warranty: rfp.warranty,
          });

          await emailService.sendRFPEmail(
            vendor.email,
            emailSubject,
            htmlContent as string
          );

          return vendor;
        })
      );

      const successfulVendors: any[] = [];
      const failedVendors: Array<{ vendor: any; error: string }> = [];

      emailResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          successfulVendors.push(result.value);
        } else {
          failedVendors.push({
            vendor: vendors[index],
            error: result.reason?.message || 'Unknown error'
          });
          console.error(`Error sending email to vendor ${vendors[index].email}:`, result.reason);
        }
      });

      for (const vendor of successfulVendors) {
        await rfpRepository.addSentVendor(rfpId, vendor._id.toString());
      }

      if (successfulVendors.length === 0) {
        throw new Error(`Failed to send emails to all vendors. Errors: ${failedVendors.map(f => `${f.vendor.email}: ${f.error}`).join('; ')}`);
      }

      if (failedVendors.length > 0) {
        console.warn(`Some emails failed to send: ${failedVendors.map(f => f.vendor.email).join(', ')}`);
      }
      
      await rfpRepository.updateStatus(rfpId, 'sent');
      await rfpRepository.updateLastSentAt(rfpId);
      
      return await rfpRepository.findById(rfpId);
    } catch (error: any) {
      console.error('Error sending RFP to vendors:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }
}

export default new RFPService();

