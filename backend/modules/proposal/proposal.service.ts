import proposalRepository from './proposal.repository';
import { ERROR_MESSAGES } from '../../constants/appMessages';
import aiService from '../../services/aiService';
import rfpService from '../rfp/rfp.service';
import vendorService from '../vendor/vendor.service';
import comparisonService from '../comparison/comparison.service';

class ProposalService {
  async createProposal(proposalData: any): Promise<any> {
    try {
      // Verify RFP and Vendor exist
      await rfpService.getRFPById(proposalData.rfpId);
      await vendorService.getVendorById(proposalData.vendorId);
      
      // Check if proposal already exists for this RFP-Vendor combination
      const existing = await proposalRepository.findByRFPAndVendor(
        proposalData.rfpId,
        proposalData.vendorId
      );
      
      if (existing) {
        throw new Error('Proposal already exists for this RFP and Vendor');
      }
      
      const proposal = await proposalRepository.create(proposalData);
      
      // Invalidate comparison cache when new proposal is created
      await comparisonService.invalidateComparison(proposalData.rfpId);
      
      return proposal;
    } catch (error: any) {
      console.error('Error creating proposal:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async getProposalById(id: string): Promise<any> {
    try {
      const proposal = await proposalRepository.findById(id);
      if (!proposal) {
        throw new Error(ERROR_MESSAGES.PROPOSAL_NOT_FOUND);
      }
      return proposal;
    } catch (error: any) {
      console.error('Error getting proposal by ID:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async getAllProposals(filters: any = {}): Promise<any[]> {
    try {
      return await proposalRepository.findAll(filters);
    } catch (error: any) {
      console.error('Error getting all proposals:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async getProposalsByRFP(rfpId: string): Promise<any[]> {
    try {
      await rfpService.getRFPById(rfpId);
      return await proposalRepository.findByRFP(rfpId);
    } catch (error: any) {
      console.error('Error getting proposals by RFP:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async parseProposal(proposalId: string): Promise<any> {
    try {
      const proposal = await this.getProposalById(proposalId);
      
      // Use AI to parse the proposal
      const extractedData = await aiService.parseProposalResponse(
        proposal.emailBody || proposal.rawResponse || '',
        proposal.attachments || []
      );
      
      const normalizedData: any = { ...extractedData };
      
      const stringFields = ['notes', 'terms', 'conditions', 'paymentTerms', 'warranty'];
      stringFields.forEach(field => {
        if (normalizedData[field] !== undefined) {
          if (Array.isArray(normalizedData[field])) {
            normalizedData[field] = normalizedData[field].join(', ');
          } else if (normalizedData[field] !== null && typeof normalizedData[field] !== 'string') {
            normalizedData[field] = String(normalizedData[field]);
          }
        }
      });
      
      if (normalizedData.lineItems && !Array.isArray(normalizedData.lineItems)) {
        normalizedData.lineItems = [];
      }
      
      const updatedProposal = await proposalRepository.update(proposalId, {
        extractedData: normalizedData,
        status: 'parsed'
      });
      
      const rfpId = typeof proposal.rfpId === 'object' && proposal.rfpId?._id 
        ? proposal.rfpId._id.toString() 
        : proposal.rfpId.toString();
      await comparisonService.invalidateComparison(rfpId);
      
      return updatedProposal;
    } catch (error: any) {
      console.error('Error parsing proposal:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async evaluateProposal(proposalId: string): Promise<any> {
    try {
      const proposal = await this.getProposalById(proposalId);
      
      if (!proposal.extractedData) {
        throw new Error('Proposal must be parsed before evaluation');
      }
      
      const rfpId = typeof proposal.rfpId === 'object' && proposal.rfpId?._id 
        ? proposal.rfpId._id.toString() 
        : proposal.rfpId.toString();
      
      const rfp = await rfpService.getRFPById(rfpId);
      const evaluation = await aiService.evaluateProposal(proposal, rfp);
      
      const updatedProposal = await proposalRepository.update(proposalId, {
        aiEvaluation: evaluation,
        status: 'evaluated'
      });
      
      await comparisonService.invalidateComparison(rfpId);
      
      return updatedProposal;
    } catch (error: any) {
      console.error('Error evaluating proposal:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async compareProposals(rfpId: string): Promise<any> {
    try {
      return await comparisonService.getOrCalculateComparison(rfpId);
    } catch (error: any) {
      console.error('Error comparing proposals:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async updateProposal(id: string, updateData: any): Promise<any> {
    try {
      const proposal = await this.getProposalById(id);
      const updatedProposal = await proposalRepository.update(id, updateData);
      const rfpId = typeof proposal.rfpId === 'object' && proposal.rfpId?._id 
        ? proposal.rfpId._id.toString() 
        : proposal.rfpId.toString();
      await comparisonService.invalidateComparison(rfpId);
      return updatedProposal;
    } catch (error: any) {
      console.error('Error updating proposal:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async deleteProposal(id: string): Promise<any> {
    try {
      const proposal = await this.getProposalById(id);
      const rfpId = typeof proposal.rfpId === 'object' && proposal.rfpId?._id 
        ? proposal.rfpId._id.toString() 
        : proposal.rfpId.toString();
      const deletedProposal = await proposalRepository.delete(id);
      await comparisonService.invalidateComparison(rfpId);
      return deletedProposal;
    } catch (error: any) {
      console.error('Error deleting proposal:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }
}

export default new ProposalService();

