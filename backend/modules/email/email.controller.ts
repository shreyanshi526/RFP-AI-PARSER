import { Request, Response, NextFunction } from 'express';
import emailService from '../../services/inboundEmailService';
import ResponseDTO from '../../utils/responseDTO';
import { SUCCESS_MESSAGES } from '../../constants/appMessages';

class EmailController {
  /**
   * Webhook endpoint for CloudMailin
   * CloudMailin sends POST requests to this endpoint when emails are received
   */
  async handleInboundEmail(req: Request, res: Response, _next: NextFunction): Promise<void> {
    try {
      // CloudMailin sends email data in the request body
      // For multipart/form-data, multer parses it into req.body
      let emailData = req.body;

      // Log the full request for debugging
      console.log('=== CloudMailin Webhook Received ===');
      console.log('Method:', req.method);
      console.log('Content-Type:', req.headers['content-type']);
      console.log('Body type:', typeof emailData);
      console.log('Body keys:', emailData ? Object.keys(emailData) : 'empty');
      console.log('Body sample:', JSON.stringify(emailData).substring(0, 1000));
      
      // Check for multer parsed data
      if ((req as any).files && (req as any).files.length > 0) {
        console.log('Multer found files:', (req as any).files.length);
        (req as any).files.forEach((file: any, index: number) => {
          console.log(`File ${index}:`, { fieldname: file.fieldname, originalname: file.originalname, size: file.size });
        });
      }
      
      // Check raw body if available
      if ((req as any).rawBody) {
        console.log('Raw body length:', (req as any).rawBody.length);
      }
      
      console.log('All request headers:', JSON.stringify(req.headers, null, 2));
      console.log('====================================');

      // Handle empty or invalid payloads
      if (!emailData || (typeof emailData === 'object' && Object.keys(emailData).length === 0)) {
        console.warn('Received empty webhook payload from CloudMailin');
        console.warn('This might be a test webhook or the payload format is not being parsed correctly');
        const { statusCode, response } = ResponseDTO.success(
          'Webhook received but payload is empty',
          { received: true, processed: false }
        );
        res.status(statusCode).json(response);
        return;
      }

      console.log('Received inbound email webhook:', {
        from: emailData.envelope?.from || emailData.headers?.from || emailData.from || emailData['from'],
        subject: emailData.headers?.subject || emailData.subject || emailData['subject'],
        hasBody: !!(emailData.html || emailData.plain || emailData.body),
        hasAttachments: !!(emailData.attachments && emailData.attachments.length > 0),
        contentType: req.headers['content-type'],
        bodyType: typeof emailData,
      });

      // Process the incoming email
      await emailService.processInboundEmail(emailData);

      // Always return 200 to CloudMailin to acknowledge receipt
      const { statusCode, response } = ResponseDTO.success(
        SUCCESS_MESSAGES.EMAIL_RECEIVED,
        { processed: true }
      );
      res.status(statusCode).json(response);
    } catch (error: any) {
      console.error('='.repeat(80));
      console.error('ERROR PROCESSING INBOUND EMAIL');
      console.error('Error:', error.message);
      console.error('Stack:', error.stack);
      console.error('='.repeat(80));
      
      const { statusCode, response } = ResponseDTO.success(
        'Email received but processing failed',
        { 
          processed: false,
          error: error.message,
          note: 'Check server logs for details. Proposal was NOT saved to database.'
        }
      );
      res.status(statusCode).json(response);
    }
  }

  /**
   * Health check for CloudMailin webhook
   */
  async webhookHealth(_req: Request, res: Response, _next: NextFunction): Promise<void> {
    try {
      res.status(200).json({ status: 'ok', service: 'email-webhook' });
    } catch (error) {
      throw error;
    }
  }
}

export default new EmailController();

