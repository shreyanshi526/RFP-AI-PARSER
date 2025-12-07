import vendorRepository from '../modules/vendor/vendor.repository';
import proposalService from '../modules/proposal/proposal.service';
import proposalRepository from '../modules/proposal/proposal.repository';
import rfpRepository from '../modules/rfp/rfp.repository';
import comparisonService from '../modules/comparison/comparison.service';

interface CloudMailinEmail {
  headers: {
    to?: string;
    from?: string;
    subject?: string;
    'message-id'?: string;
    'in-reply-to'?: string;
    references?: string;
  };
  plain?: string;
  html?: string;
  attachments?: Array<{
    filename: string;
    content: string; // base64 encoded
    content_type: string;
    size: number;
  }>;
  envelope: {
    to?: string;
    from?: string;
  };
}

class InboundEmailService {
  async processInboundEmail(emailData: CloudMailinEmail | any): Promise<void> {
    try {
      console.log('Email data structure:', {
        hasHeaders: !!emailData?.headers,
        hasEnvelope: !!emailData?.envelope,
        keys: emailData ? Object.keys(emailData) : [],
        contentType: typeof emailData,
      });

      if (!emailData || typeof emailData !== 'object') {
        console.warn('Invalid or empty email data received from CloudMailin');
        throw new Error('Invalid email data: empty or malformed payload');
      }

      let headers: any = {};
      let envelope: any = {};
      
      if (emailData.headers && typeof emailData.headers === 'object') {
        headers = emailData.headers;
      }
      if (emailData.envelope && typeof emailData.envelope === 'object') {
        envelope = emailData.envelope;
      }
      
      Object.keys(emailData).forEach(key => {
        if (key.startsWith('headers[') || key.startsWith('Headers[')) {
          const headerKey = key.match(/\[(.*?)\]/)?.[1] || '';
          if (!headers[headerKey]) {
            headers[headerKey] = emailData[key];
          }
        }
        if (key.startsWith('envelope[') || key.startsWith('Envelope[')) {
          const envelopeKey = key.match(/\[(.*?)\]/)?.[1] || '';
          if (!envelope[envelopeKey]) {
            envelope[envelopeKey] = emailData[key];
          }
        }
      });
      
      const fromEmail = envelope?.from || envelope?.From || headers?.from || headers?.From || emailData.from || emailData.From || emailData['envelope[from]'] || emailData['headers[from]'] || '';
      const subject = headers?.subject || headers?.Subject || emailData.subject || emailData.Subject || emailData['headers[subject]'] || '';
      const emailBody = emailData.html || emailData.HTML || emailData.plain || emailData.Plain || emailData.body || emailData.Body || emailData['html'] || emailData['plain'] || '';
      const messageId = headers?.['message-id'] || headers?.['Message-ID'] || headers?.['Message-Id'] || emailData['message-id'] || emailData.messageId || emailData['headers[message-id]'] || '';
      const inReplyTo = headers?.['in-reply-to'] || headers?.['In-Reply-To'] || emailData['in-reply-to'] || emailData['headers[in-reply-to]'] || '';
      const references = headers?.references || headers?.References || emailData.references || emailData['headers[references]'] || '';

      if (!fromEmail && !subject && !emailBody) {
        console.warn('Received webhook with no email data:', JSON.stringify(emailData, null, 2));
        throw new Error('Email data is empty: no from, subject, or body found');
      }

      console.log(`Processing inbound email from: ${fromEmail || 'unknown'}, Subject: ${subject || 'no subject'}`);

      const emailMatch = fromEmail.match(/<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/);
      const cleanEmail = emailMatch ? emailMatch[1] : fromEmail;

      const vendor = await vendorRepository.findByEmail(cleanEmail);
      if (!vendor) {
        console.warn(`No vendor found for email: ${cleanEmail}`);
        return;
      }

      const rfpId = await this.extractRFPIdFromEmail(emailBody, subject, inReplyTo, references);
      
      if (!rfpId) {
        console.error('='.repeat(80));
        console.error('PROPOSAL REJECTED - RFP ID NOT FOUND');
        console.error(`Could not extract RFP ID from email`);
        console.error(`Email from: ${cleanEmail}`);
        console.error(`Subject: ${subject}`);
        console.error(`Email body snippet: ${emailBody.substring(0, 500)}...`);
        console.error('='.repeat(80));
        throw new Error(`Could not determine RFP ID from email. Please include RFP ID in format: [RFP-{ID}] or RFP ID: {ID}`);
      }

      const rfp = await rfpRepository.findById(rfpId);
      if (!rfp) {
        const errorMsg = `RFP not found: ${rfpId}. Email from: ${cleanEmail}, Subject: ${subject}. The RFP ID in the email does not match any existing RFP.`;
        console.error('='.repeat(80));
        console.error('PROPOSAL REJECTED - RFP NOT FOUND');
        console.error(errorMsg);
        console.error(`Extracted RFP ID from email: ${rfpId}`);
        console.error(`Email body snippet: ${emailBody.substring(0, 200)}...`);
        console.error('='.repeat(80));
        throw new Error(errorMsg);
      }

      const attachmentsData = emailData.attachments || emailData.Attachments || [];
      const attachments = attachmentsData.map((att: any) => ({
        filename: att.filename || att.Filename || att.name || 'attachment',
        contentType: att.content_type || att['content-type'] || att.ContentType || att.type || 'application/octet-stream',
        size: att.size || att.Size || 0,
        content: att.content || att.Content || '',
      }));

      const existingProposal = await proposalRepository.findByRFPAndVendor(
        rfpId,
        vendor._id.toString()
      );

      let proposal;
      if (existingProposal) {
        console.log(`Updating existing proposal ${existingProposal._id} with new email data`);
        proposal = await proposalService.updateProposal(
          existingProposal._id.toString(),
          {
            emailBody: emailBody,
            emailSubject: subject,
            rawResponse: emailData.plain || emailBody,
            attachments: attachments,
            messageId: messageId,
            status: 'received',
            extractedData: undefined,
            aiEvaluation: undefined,
          }
        );
        console.log(`Proposal ${proposal._id} updated with new email data`);
      } else {
        const proposalData = {
          rfpId: rfpId,
          vendorId: vendor._id.toString(),
          emailBody: emailBody,
          emailSubject: subject,
          rawResponse: emailData.plain || emailBody,
          attachments: attachments,
          status: 'received',
          messageId: messageId,
        };
        proposal = await proposalService.createProposal(proposalData);
        console.log(`New proposal ${proposal._id} created`);
      }

      try {
        const parsedProposal = await proposalService.parseProposal(proposal._id.toString());
        console.log(`Proposal ${proposal._id} parsed successfully`);
        console.log(`AI extracted data saved:`, {
          totalPrice: parsedProposal.extractedData?.totalPrice,
          lineItemsCount: parsedProposal.extractedData?.lineItems?.length || 0,
          status: parsedProposal.status
        });
        
        comparisonService.calculateAndStoreComparison(rfpId).catch(err => {
          console.error(`Failed to calculate comparison for RFP ${rfpId}:`, err);
        });
      } catch (parseError: any) {
        console.error(`Error parsing proposal ${proposal._id}:`, parseError);
      }

    } catch (error: any) {
      console.error('Error processing inbound email:', error);
      throw new Error(`Failed to process inbound email: ${error.message}`);
    }
  }

  private async extractRFPIdFromEmail(
    emailBody: string,
    subject: string,
    _inReplyTo?: string,
    _references?: string
  ): Promise<string | null> {
    const subjectMatch = subject.match(/\[RFP[:\s-]?([a-f0-9]{24})\]/i);
    if (subjectMatch) {
      return subjectMatch[1];
    }

    const bracketMatch = emailBody.match(/RFP\s+ID[:\s]+\[([a-f0-9]{24})\]/i);
    if (bracketMatch) {
      return bracketMatch[1];
    }

    const bodyBracketMatch = emailBody.match(/\[RFP[:\s-]?([a-f0-9]{24})\]/i);
    if (bodyBracketMatch) {
      return bodyBracketMatch[1];
    }

    const bodyMatch = emailBody.match(/RFP[:\s-]?([a-f0-9]{24})/i);
    if (bodyMatch) {
      return bodyMatch[1];
    }

    const plainMatch = emailBody.match(/RFP\s+ID[:\s]+([a-f0-9]{24})/i);
    if (plainMatch) {
      return plainMatch[1];
    }

    const bracketMatch2 = emailBody.match(/\[RFP[:\s-]?([a-f0-9]{24})\]/i);
    if (bracketMatch2) {
      return bracketMatch2[1];
    }

    return null;
  }
}

export default new InboundEmailService();

