import express from 'express';
import multer from 'multer';
import emailController from './email.controller';

const router = express.Router();

// Configure multer to handle multipart/form-data (CloudMailin format)
// Use .none() to parse multipart form data without expecting file uploads
const upload = multer();

// CloudMailin webhook endpoint
// This should be: POST /api/email/inbound
// Use multer middleware to parse multipart/form-data from CloudMailin
router.post('/inbound', upload.any(), emailController.handleInboundEmail.bind(emailController));

// Health check for webhook
router.get('/webhook/health', emailController.webhookHealth.bind(emailController));

// Test endpoint to inspect raw webhook data
router.post('/inbound/test', upload.any(), (req, res) => {
  console.log('=== TEST WEBHOOK ENDPOINT ===');
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('Files:', (req as any).files);
  console.log('=============================');
  res.json({ received: true, body: req.body, files: (req as any).files });
});

export default router;

