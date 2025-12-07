import express from 'express';
import proposalController from './proposal.controller';

const router = express.Router();

// Create proposal
router.post('/', proposalController.createProposal.bind(proposalController));

// Get all proposals
router.get('/', proposalController.getAllProposals.bind(proposalController));

// Get proposals by RFP
router.get('/rfp/:rfpId', proposalController.getProposalsByRFP.bind(proposalController));

// Compare proposals for an RFP
router.get('/rfp/:rfpId/compare', proposalController.compareProposals.bind(proposalController));

// Get single proposal
router.get('/:id', proposalController.getProposal.bind(proposalController));

// Parse proposal with AI
router.post('/:id/parse', proposalController.parseProposal.bind(proposalController));

// Evaluate proposal with AI
router.post('/:id/evaluate', proposalController.evaluateProposal.bind(proposalController));

// Update proposal
router.put('/:id', proposalController.updateProposal.bind(proposalController));

// Delete proposal
router.delete('/:id', proposalController.deleteProposal.bind(proposalController));

export default router;

