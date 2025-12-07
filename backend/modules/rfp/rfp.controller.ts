import { Request, Response, NextFunction } from 'express';
import rfpService from './rfp.service';
import rfpRepository from './rfp.repository';
import aiService from '../../services/aiService';
import ResponseDTO from '../../utils/responseDTO';
import { SUCCESS_MESSAGES, ERROR_MESSAGES } from '../../constants/appMessages';

class RFPController {
  async createRFP(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { naturalLanguageInput } = req.body;
      
      if (!naturalLanguageInput) {
        const { statusCode, response } = ResponseDTO.error(ERROR_MESSAGES.INVALID_INPUT);
        res.status(statusCode).json(response);
        return;
      }

      const rfp = await rfpService.createRFP(naturalLanguageInput);
      const { statusCode, response } = ResponseDTO.created(SUCCESS_MESSAGES.RFP_CREATED, rfp);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getRFP(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const rfp = await rfpService.getRFPById(id);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.RFP_FETCHED, rfp);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getAllRFPs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = req.query;
      const rfps = await rfpService.getAllRFPs(filters);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.RFP_FETCHED, rfps);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateRFP(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const rfp = await rfpService.updateRFP(id, updateData);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.RFP_UPDATED, rfp);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteRFP(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await rfpService.deleteRFP(id);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.RFP_DELETED);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async sendRFPToVendors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { vendorIds } = req.body;
      
      if (!vendorIds || !Array.isArray(vendorIds) || vendorIds.length === 0) {
        const { statusCode, response } = ResponseDTO.error(ERROR_MESSAGES.INVALID_INPUT);
        res.status(statusCode).json(response);
        return;
      }

      const rfp = await rfpService.sendRFPToVendors(id, vendorIds);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.RFP_SENT, rfp);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async createRFPStream(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { naturalLanguageInput } = req.body;
      
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:3001');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      
      if (!naturalLanguageInput || typeof naturalLanguageInput !== 'string') {
        res.write(`data: ${JSON.stringify({ type: 'error', message: 'Invalid input parameter' })}\n\n`);
        res.end();
        return;
      }

      res.write(`data: ${JSON.stringify({ type: 'progress', message: 'Starting RFP creation...' })}\n\n`);

      try {
        res.write(`data: ${JSON.stringify({ type: 'progress', message: 'Parsing natural language input with AI...' })}\n\n`);

        const structuredRFP = await aiService.parseRFPInput(naturalLanguageInput);
        
        res.write(`data: ${JSON.stringify({ type: 'progress', message: 'Creating RFP...', data: structuredRFP })}\n\n`);

        const rfpData = {
          ...structuredRFP,
          naturalLanguageInput: naturalLanguageInput
        };
        
        const rfp = await rfpRepository.create(rfpData);

        res.write(`data: ${JSON.stringify({ type: 'complete', data: rfp })}\n\n`);
        
      } catch (error: any) {
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message || 'Failed to create RFP' })}\n\n`);
      } finally {
        res.end();
      }
    } catch (error) {
      next(error);
    }
  }
}

export default new RFPController();

