import { Request, Response, NextFunction } from 'express';
import vendorService from './vendor.service';
import ResponseDTO from '../../utils/responseDTO';
import { SUCCESS_MESSAGES } from '../../constants/appMessages';

class VendorController {
  async createVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const vendorData = req.body;
      const vendor = await vendorService.createVendor(vendorData);
      const { statusCode, response } = ResponseDTO.created(SUCCESS_MESSAGES.VENDOR_CREATED, vendor);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const vendor = await vendorService.getVendorById(id);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.VENDOR_FETCHED, vendor);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getAllVendors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = req.query;
      const vendors = await vendorService.getAllVendors(filters);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.VENDOR_FETCHED, vendors);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const vendor = await vendorService.updateVendor(id, updateData);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.VENDOR_UPDATED, vendor);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await vendorService.deleteVendor(id);
      const { statusCode, response } = ResponseDTO.success(SUCCESS_MESSAGES.VENDOR_DELETED);
      res.status(statusCode).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default new VendorController();

