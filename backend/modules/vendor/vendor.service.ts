import vendorRepository from './vendor.repository';
import { ERROR_MESSAGES } from '../../constants/appMessages';

class VendorService {
  async createVendor(vendorData: any): Promise<any> {
    try {
      // Check if vendor with email already exists
      const existingVendor = await vendorRepository.findByEmail(vendorData.email);
      if (existingVendor) {
        throw new Error('Vendor with this email already exists');
      }
      
      return await vendorRepository.create(vendorData);
    } catch (error: any) {
      console.error('Error creating vendor:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async getVendorById(id: string): Promise<any> {
    try {
      const vendor = await vendorRepository.findById(id);
      if (!vendor) {
        throw new Error(ERROR_MESSAGES.VENDOR_NOT_FOUND);
      }
      return vendor;
    } catch (error: any) {
      console.error('Error getting vendor by ID:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async getAllVendors(filters: any = {}): Promise<any[]> {
    try {
      return await vendorRepository.findAll(filters);
    } catch (error: any) {
      console.error('Error getting all vendors:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async updateVendor(id: string, updateData: any): Promise<any> {
    try {
      const vendor = await this.getVendorById(id);
      
      // If email is being updated, check for duplicates
      if (updateData.email && updateData.email !== vendor.email) {
        const existingVendor = await vendorRepository.findByEmail(updateData.email);
        if (existingVendor) {
          throw new Error('Vendor with this email already exists');
        }
      }
      
      return await vendorRepository.update(id, updateData);
    } catch (error: any) {
      console.error('Error updating vendor:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async deleteVendor(id: string): Promise<any> {
    try {
      await this.getVendorById(id);
      return await vendorRepository.delete(id);
    } catch (error: any) {
      console.error('Error deleting vendor:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }

  async getVendorsByIds(ids: string[]): Promise<any[]> {
    try {
      return await vendorRepository.findByIds(ids);
    } catch (error: any) {
      console.error('Error getting vendors by IDs:', error);
      throw new Error(error.message || ERROR_MESSAGES.SERVER_ERROR);
    }
  }
}

export default new VendorService();

