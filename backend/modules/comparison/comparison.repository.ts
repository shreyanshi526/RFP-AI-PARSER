import Comparison, { IComparison } from './comparison.model';

class ComparisonRepository {
  async findByRFP(rfpId: string): Promise<IComparison | null> {
    try {
      return await Comparison.findOne({ rfpId })
        .populate('rfpId')
        .populate('proposalIds');
    } catch (error: any) {
      console.error('Error finding comparison by RFP:', error);
      throw new Error(`Failed to find comparison: ${error.message}`);
    }
  }

  async create(comparisonData: any): Promise<IComparison> {
    try {
      const comparison = new Comparison(comparisonData);
      return await comparison.save();
    } catch (error: any) {
      console.error('Error creating comparison:', error);
      throw new Error(`Failed to create comparison: ${error.message}`);
    }
  }

  async update(rfpId: string, updateData: any): Promise<IComparison | null> {
    try {
      return await Comparison.findOneAndUpdate(
        { rfpId },
        updateData,
        { new: true, upsert: true, runValidators: true }
      )
        .populate('rfpId')
        .populate('proposalIds');
    } catch (error: any) {
      console.error('Error updating comparison:', error);
      throw new Error(`Failed to update comparison: ${error.message}`);
    }
  }

  async deleteByRFP(rfpId: string): Promise<boolean> {
    try {
      const result = await Comparison.deleteOne({ rfpId });
      return result.deletedCount > 0;
    } catch (error: any) {
      console.error('Error deleting comparison:', error);
      throw new Error(`Failed to delete comparison: ${error.message}`);
    }
  }
}

export default new ComparisonRepository();

