import express from 'express';
import rfpController from './rfp.controller';

const router = express.Router();

// Create RFP from natural language
router.post('/', rfpController.createRFP.bind(rfpController));

// Get all RFPs
router.get('/', rfpController.getAllRFPs.bind(rfpController));

// Get single RFP
router.get('/:id', rfpController.getRFP.bind(rfpController));

// Update RFP
router.put('/:id', rfpController.updateRFP.bind(rfpController));

// Delete RFP
router.delete('/:id', rfpController.deleteRFP.bind(rfpController));

// Send RFP to vendors
router.post('/:id/send', rfpController.sendRFPToVendors.bind(rfpController));

// Create RFP with SSE streaming (POST request)
router.post('/create/stream', rfpController.createRFPStream.bind(rfpController));

export default router;

