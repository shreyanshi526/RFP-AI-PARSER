import mongoose from 'mongoose';
import RFP, { IRFP } from './rfp.model';

class RFPRepository {
  async create(rfpData: any): Promise<IRFP> {
    try {
      if (mongoose.connection.readyState !== 1) {
        throw new Error('Database connection is not established. Please check your MongoDB connection.');
      }
      const rfp = new RFP(rfpData);
      return await rfp.save();
    } catch (error: any) {
      console.error('Error creating RFP:', error);
      if (error.message?.includes('ENOTFOUND') || error.message?.includes('getaddrinfo') || error.message?.includes('connection')) {
        throw new Error(`Database connection error: ${error.message}. Please check your MongoDB connection string and network connectivity.`);
      }
      throw new Error(`Failed to create RFP: ${error.message}`);
    }
  }

  async findById(id: string): Promise<IRFP | null> {
    try {
      if (mongoose.connection.readyState !== 1) {
        throw new Error('Database connection is not established. Please check your MongoDB connection.');
      }
      return await RFP.findById(id).populate('sentVendors');
    } catch (error: any) {
      console.error('Error finding RFP by ID:', error);
      if (error.message?.includes('ENOTFOUND') || error.message?.includes('getaddrinfo') || error.message?.includes('connection')) {
        throw new Error(`Database connection error: ${error.message}. Please check your MongoDB connection string and network connectivity.`);
      }
      throw new Error(`Failed to find RFP: ${error.message}`);
    }
  }

  async findAll(filters: any = {}): Promise<IRFP[]> {
    try {
      return await RFP.find(filters)
        .populate('sentVendors')
        .sort({ createdAt: -1 });
    } catch (error: any) {
      console.error('Error finding all RFPs:', error);
      throw new Error(`Failed to find RFPs: ${error.message}`);
    }
  }

  async update(id: string, updateData: any): Promise<IRFP | null> {
    try {
      return await RFP.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).populate('sentVendors');
    } catch (error: any) {
      console.error('Error updating RFP:', error);
      throw new Error(`Failed to update RFP: ${error.message}`);
    }
  }

  async delete(id: string): Promise<IRFP | null> {
    try {
      return await RFP.findByIdAndDelete(id);
    } catch (error: any) {
      console.error('Error deleting RFP:', error);
      throw new Error(`Failed to delete RFP: ${error.message}`);
    }
  }

  async addSentVendor(rfpId: string, vendorId: string): Promise<IRFP | null> {
    try {
      return await RFP.findByIdAndUpdate(
        rfpId,
        { $addToSet: { sentVendors: vendorId } },
        { new: true }
      ).populate('sentVendors');
    } catch (error: any) {
      console.error('Error adding sent vendor:', error);
      throw new Error(`Failed to add sent vendor: ${error.message}`);
    }
  }

  async updateStatus(rfpId: string, status: string): Promise<IRFP | null> {
    try {
      return await RFP.findByIdAndUpdate(
        rfpId,
        { status },
        { new: true }
      );
    } catch (error: any) {
      console.error('Error updating RFP status:', error);
      throw new Error(`Failed to update RFP status: ${error.message}`);
    }
  }

  async updateLastSentAt(rfpId: string): Promise<IRFP | null> {
    try {
      return await RFP.findByIdAndUpdate(
        rfpId,
        { lastSentAt: new Date() },
        { new: true }
      );
    } catch (error: any) {
      console.error('Error updating lastSentAt:', error);
      throw new Error(`Failed to update lastSentAt: ${error.message}`);
    }
  }
}

export default new RFPRepository();

