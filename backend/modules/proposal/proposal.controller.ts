import { Request, Response, NextFunction } from 'express';
import proposalService from './proposal.service';
import ResponseDTO from '../../utils/responseDTO';
import { SUCCESS_MESSAGES } from '../../constants/appMessages';

class ProposalController {
  async createProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const proposalData = req.body;
      const proposal = await proposalService.createProposal(proposalData);
      const { statusCode, response } = ResponseDTO.created(SUCCESS_MESSAGES.PROPOSAL_CREATED, proposal);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const proposal = await proposalService.getProposalById(id);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.PROPOSAL_FETCHED, proposal);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getAllProposals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = req.query;
      const proposals = await proposalService.getAllProposals(filters);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.PROPOSAL_FETCHED, proposals);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getProposalsByRFP(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { rfpId } = req.params;
      const proposals = await proposalService.getProposalsByRFP(rfpId);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.PROPOSAL_FETCHED, proposals);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async parseProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const proposal = await proposalService.parseProposal(id);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.PROPOSAL_PARSED, proposal);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async evaluateProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const proposal = await proposalService.evaluateProposal(id);
      const { statusCode, response } = ResponseDTO.success('Proposal evaluated successfully', proposal);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async compareProposals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { rfpId } = req.params;
      const result = await proposalService.compareProposals(rfpId);
      const { statusCode, response } = ResponseDTO.success('Proposals compared successfully', result);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const proposal = await proposalService.updateProposal(id, updateData);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.PROPOSAL_UPDATED, proposal);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteProposal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await proposalService.deleteProposal(id);
      const { statusCode, response } = ResponseDTO.success('Proposal deleted successfully');
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default new ProposalController();

