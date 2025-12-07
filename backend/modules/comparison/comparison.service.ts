import comparisonRepository from './comparison.repository';
import proposalService from '../proposal/proposal.service';
import rfpService from '../rfp/rfp.service';
import aiService from '../../services/aiService';

class ComparisonService {
  async getOrCalculateComparison(rfpId: string): Promise<any> {
    try {
      const cached = await comparisonRepository.findByRFP(rfpId);
      
      if (cached) {
        const proposals = await proposalService.getProposalsByRFP(rfpId);
        
        if (cached.proposalCount === proposals.length) {
          const cachedIds = cached.proposalIds.map(id => id.toString()).sort();
          const currentIds = proposals.map(p => p._id.toString()).sort();
          const idsMatch = cachedIds.length === currentIds.length && 
                          cachedIds.every((id, idx) => id === currentIds[idx]);
          
          if (idsMatch) {
            console.log(`Returning cached comparison for RFP ${rfpId}`);
            return {
              proposals,
              comparison: cached.comparisonData
            };
          }
        }
        
        console.log(`Proposals changed for RFP ${rfpId}, invalidating cache`);
        await this.invalidateComparison(rfpId);
      }
      
      return await this.calculateAndStoreComparison(rfpId);
    } catch (error: any) {
      console.error('Error getting or calculating comparison:', error);
      return await this.calculateComparisonOnly(rfpId);
    }
  }

  async calculateAndStoreComparison(rfpId: string): Promise<any> {
    try {
      const proposals = await proposalService.getProposalsByRFP(rfpId);
      const rfp = await rfpService.getRFPById(rfpId);
      
      if (proposals.length === 0) {
        const emptyComparison = {
          summary: 'No proposals received yet for this RFP',
          recommendation: 'Wait for vendors to submit proposals'
        };
        
        await comparisonRepository.update(rfpId, {
          rfpId,
          comparisonData: emptyComparison,
          proposalIds: [],
          proposalCount: 0,
          calculatedAt: new Date()
        });
        
        return {
          proposals: [],
          comparison: emptyComparison
        };
      }

      const parsePromises = proposals
        .filter(p => p.status === 'received')
        .map(p => proposalService.parseProposal(p._id.toString()).catch(() => null));
      await Promise.allSettled(parsePromises);

      const evaluatePromises = proposals
        .filter(p => p.status !== 'evaluated' && p.extractedData)
        .map(p => proposalService.evaluateProposal(p._id.toString()).catch(() => null));
      await Promise.allSettled(evaluatePromises);

      const updatedProposals = await proposalService.getProposalsByRFP(rfpId);
      const comparison = await aiService.compareProposals(updatedProposals, rfp);
      
      await comparisonRepository.update(rfpId, {
        rfpId,
        comparisonData: comparison,
        proposalIds: updatedProposals.map(p => p._id),
        proposalCount: updatedProposals.length,
        calculatedAt: new Date()
      });
      
      return {
        proposals: updatedProposals,
        comparison
      };
    } catch (error: any) {
      console.error('Error calculating and storing comparison:', error);
      throw new Error(`Failed to calculate comparison: ${error.message}`);
    }
  }

  async calculateComparisonOnly(rfpId: string): Promise<any> {
    try {
      const proposals = await proposalService.getProposalsByRFP(rfpId);
      const rfp = await rfpService.getRFPById(rfpId);
      
      if (proposals.length === 0) {
        return {
          proposals: [],
          comparison: {
            summary: 'No proposals received yet for this RFP',
            recommendation: 'Wait for vendors to submit proposals'
          }
        };
      }

      const comparison = await aiService.compareProposals(proposals, rfp);
      
      return {
        proposals,
        comparison
      };
    } catch (error: any) {
      console.error('Error calculating comparison (fallback):', error);
      throw new Error(`Failed to calculate comparison: ${error.message}`);
    }
  }

  async invalidateComparison(rfpId: string): Promise<void> {
    try {
      await comparisonRepository.deleteByRFP(rfpId);
    } catch (error: any) {
      console.error('Error invalidating comparison:', error);
    }
  }
}

export default new ComparisonService();

