import express from 'express';
import vendorController from './vendor.controller';

const router = express.Router();

// Create vendor
router.post('/', vendorController.createVendor.bind(vendorController));

// Get all vendors
router.get('/', vendorController.getAllVendors.bind(vendorController));

// Get single vendor
router.get('/:id', vendorController.getVendor.bind(vendorController));

// Update vendor
router.put('/:id', vendorController.updateVendor.bind(vendorController));

// Delete vendor
router.delete('/:id', vendorController.deleteVendor.bind(vendorController));

export default router;

