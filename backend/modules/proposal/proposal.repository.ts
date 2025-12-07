import Proposal, { IProposal } from './proposal.model';

class ProposalRepository {
  async create(proposalData: any): Promise<IProposal> {
    try {
      const proposal = new Proposal(proposalData);
      return await proposal.save();
    } catch (error: any) {
      console.error('Error creating proposal:', error);
      throw new Error(`Failed to create proposal: ${error.message}`);
    }
  }

  async findById(id: string): Promise<IProposal | null> {
    try {
      return await Proposal.findById(id)
        .populate('rfpId')
        .populate('vendorId');
    } catch (error: any) {
      console.error('Error finding proposal by ID:', error);
      throw new Error(`Failed to find proposal: ${error.message}`);
    }
  }

  async findAll(filters: any = {}): Promise<IProposal[]> {
    try {
      return await Proposal.find(filters)
        .populate('rfpId')
        .populate('vendorId')
        .sort({ createdAt: -1 });
    } catch (error: any) {
      console.error('Error finding all proposals:', error);
      throw new Error(`Failed to find proposals: ${error.message}`);
    }
  }

  async findByRFP(rfpId: string): Promise<IProposal[]> {
    try {
      return await Proposal.find({ rfpId })
        .populate('vendorId')
        .sort({ createdAt: -1 });
    } catch (error: any) {
      console.error('Error finding proposals by RFP:', error);
      throw new Error(`Failed to find proposals by RFP: ${error.message}`);
    }
  }

  async findByRFPAndVendor(rfpId: string, vendorId: string): Promise<IProposal | null> {
    try {
      return await Proposal.findOne({ rfpId, vendorId })
        .populate('rfpId')
        .populate('vendorId');
    } catch (error: any) {
      console.error('Error finding proposal by RFP and vendor:', error);
      throw new Error(`Failed to find proposal: ${error.message}`);
    }
  }

  async update(id: string, updateData: any): Promise<IProposal | null> {
    try {
      return await Proposal.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      )
        .populate('rfpId')
        .populate('vendorId');
    } catch (error: any) {
      console.error('Error updating proposal:', error);
      throw new Error(`Failed to update proposal: ${error.message}`);
    }
  }

  async delete(id: string): Promise<IProposal | null> {
    try {
      return await Proposal.findByIdAndDelete(id);
    } catch (error: any) {
      console.error('Error deleting proposal:', error);
      throw new Error(`Failed to delete proposal: ${error.message}`);
    }
  }
}

export default new ProposalRepository();

