import OpenAI from 'openai';
import { ERROR_MESSAGES } from '../constants/appMessages';

class AIService {
  private client: OpenAI | null = null;

  private getClient(): OpenAI {
    if (!this.client) {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error('OPENAI_API_KEY environment variable is not set. Please add it to your .env file.');
      }
      this.client = new OpenAI({
        apiKey: apiKey
      });
    }
    return this.client;
  }

  async parseRFPInput(naturalLanguageInput: string): Promise<any> {
    try {
      const prompt = `You are an AI assistant that helps convert natural language procurement requests into structured RFP data.

Parse the following procurement request and extract structured information. Return a JSON object with the following fields:
- title: A concise title for the RFP
- description: A detailed description
- requirements: Array of specific requirements mentioned
- budget: Numeric budget amount (if mentioned)
- currency: Currency code (default: USD)
- deadline: ISO date string for submission deadline (if mentioned)
- deliveryDate: ISO date string for required delivery date (if mentioned)
- paymentTerms: Payment terms mentioned (e.g., "net 30", "net 60")
- warranty: Warranty requirements mentioned

Input: "${naturalLanguageInput}"

Return ONLY valid JSON, no additional text.`;

      const response = await this.getClient().chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that extracts structured data from natural language. Always return valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const parsedData = JSON.parse(response.choices[0].message.content || '{}');
      
      // Ensure arrays are properly formatted
      if (parsedData.requirements && typeof parsedData.requirements === 'string') {
        parsedData.requirements = [parsedData.requirements];
      }
      
      return parsedData;
    } catch (error: any) {
      console.error('AI parsing error:', error);
      throw new Error(ERROR_MESSAGES.AI_PARSING_FAILED);
    }
  }

  async parseProposalResponse(emailBody: string, _attachments: any[] = []): Promise<any> {
    try {
      let content = `Parse the following vendor proposal response and extract structured information.

Email Body:
${emailBody}

Extract the following information and return as JSON:
- totalPrice: Total price as a number
- currency: Currency code (default: USD)
- lineItems: Array of objects with {item, quantity, unitPrice, totalPrice}
- deliveryDate: ISO date string if mentioned
- paymentTerms: Payment terms mentioned
- warranty: Warranty information
- terms: General terms
- conditions: Conditions mentioned
- notes: Any additional notes

Return ONLY valid JSON, no additional text.`;

      const response = await this.getClient().chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that extracts structured data from vendor proposals. Always return valid JSON only.'
          },
          {
            role: 'user',
            content: content
          }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const parsedData = JSON.parse(response.choices[0].message.content || '{}');
      
      // Normalize data types to match schema expectations
      // Convert array fields that should be strings to strings
      const stringFields = ['notes', 'terms', 'conditions', 'paymentTerms', 'warranty'];
      stringFields.forEach(field => {
        if (parsedData[field] && Array.isArray(parsedData[field])) {
          // Convert array to comma-separated string
          parsedData[field] = parsedData[field].join(', ');
        } else if (parsedData[field] && typeof parsedData[field] !== 'string') {
          // Convert other non-string types to string
          parsedData[field] = String(parsedData[field]);
        }
      });
      
      // Ensure lineItems is an array
      if (parsedData.lineItems && !Array.isArray(parsedData.lineItems)) {
        parsedData.lineItems = [];
      }
      
      return parsedData;
    } catch (error: any) {
      console.error('AI proposal parsing error:', error);
      throw new Error(ERROR_MESSAGES.AI_PARSING_FAILED);
    }
  }

  async evaluateProposal(proposal: any, rfp: any): Promise<any> {
    try {
      const prompt = `Evaluate a vendor proposal against an RFP.

RFP Requirements:
- Title: ${rfp.title}
- Description: ${rfp.description}
- Budget: ${rfp.budget || 'Not specified'} ${rfp.currency || 'USD'}
- Requirements: ${JSON.stringify(rfp.requirements)}
- Delivery Date Required: ${rfp.deliveryDate || 'Not specified'}
- Payment Terms Required: ${rfp.paymentTerms || 'Not specified'}

Proposal Details:
- Vendor: ${proposal.vendorId?.name || 'Unknown'}
- Total Price: ${proposal.extractedData?.totalPrice || 'Not provided'} ${proposal.extractedData?.currency || 'USD'}
- Delivery Date: ${proposal.extractedData?.deliveryDate || 'Not provided'}
- Payment Terms: ${proposal.extractedData?.paymentTerms || 'Not provided'}
- Line Items: ${JSON.stringify(proposal.extractedData?.lineItems || [])}

Evaluate this proposal and return a JSON object with:
- score: Numeric score from 0-100
- summary: Brief summary of the evaluation
- strengths: Array of strengths
- weaknesses: Array of weaknesses
- recommendation: Brief recommendation text

Return ONLY valid JSON, no additional text.`;

      const response = await this.getClient().chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a procurement evaluation expert. Always return valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const evaluation = JSON.parse(response.choices[0].message.content || '{}');
      return evaluation;
    } catch (error: any) {
      console.error('AI evaluation error:', error);
      throw new Error(ERROR_MESSAGES.AI_PROCESSING_FAILED);
    }
  }

  async compareProposals(proposals: any[], rfp: any): Promise<any> {
    try {
      const proposalsData = proposals.map((p, index) => ({
        vendor: p.vendorId?.name || `Vendor ${index + 1}`,
        vendorId: p.vendorId?._id?.toString() || '',
        price: p.extractedData?.totalPrice || 0,
        currency: p.extractedData?.currency || 'USD',
        deliveryDate: p.extractedData?.deliveryDate || 'Not provided',
        paymentTerms: p.extractedData?.paymentTerms || 'Not provided',
        warranty: p.extractedData?.warranty || 'Not provided',
        lineItems: p.extractedData?.lineItems || [],
        score: p.aiEvaluation?.score || 0,
        summary: p.aiEvaluation?.summary || 'Not evaluated',
        strengths: p.aiEvaluation?.strengths || [],
        weaknesses: p.aiEvaluation?.weaknesses || [],
        recommendation: p.aiEvaluation?.recommendation || 'Not evaluated',
        status: p.status
      }));

      const budget = rfp.budget || 0;
      const budgetCurrency = rfp.currency || 'USD';
      const budgetUtilization = proposalsData.map(p => ({
        vendor: p.vendor,
        utilization: budget > 0 ? ((p.price / budget) * 100).toFixed(2) + '%' : 'N/A',
        underBudget: budget > 0 ? p.price <= budget : null
      }));

      const prompt = `You are an expert procurement analyst. Compare multiple vendor proposals for an RFP and provide comprehensive recommendations.

RFP Requirements:
- Title: ${rfp.title}
- Description: ${rfp.description || 'Not provided'}
- Budget: ${budget > 0 ? `${budget} ${budgetCurrency}` : 'Not specified'}
- Currency: ${budgetCurrency}
- Requirements: ${JSON.stringify(rfp.requirements || [])}
- Delivery Date Required: ${rfp.deliveryDate || 'Not specified'}
- Payment Terms Required: ${rfp.paymentTerms || 'Not specified'}
- Warranty Required: ${rfp.warranty || 'Not specified'}

Proposals to Compare:
${JSON.stringify(proposalsData, null, 2)}

Budget Utilization:
${JSON.stringify(budgetUtilization, null, 2)}

Perform a comprehensive analysis and return a JSON object with:
- summary: A brief overview of all proposals (2-3 sentences)
- detailedComparison: Array of objects, one for each vendor, containing:
  - vendor: Vendor name
  - vendorId: Vendor ID
  - priceAnalysis: Analysis of pricing (competitive, high, low, etc.)
  - valueProposition: Overall value proposition assessment
  - complianceScore: How well it meets RFP requirements (0-100)
  - riskAssessment: Risk factors (low, medium, high) with reasoning
  - keyStrengths: Array of main strengths
  - keyWeaknesses: Array of main weaknesses
  - recommendation: Specific recommendation for this vendor
- rankings: Object containing:
  - bestValue: Vendor name with best overall value (considering price, quality, compliance)
  - lowestPrice: Vendor name with lowest price
  - bestScore: Vendor name with highest evaluation score
  - mostCompliant: Vendor name that best meets all RFP requirements
  - fastestDelivery: Vendor name with fastest delivery (if delivery dates provided)
- overallRecommendation: Object containing:
  - recommendedVendor: Vendor name you recommend
  - reasoning: Detailed reasoning (3-4 sentences) explaining why this vendor is recommended
  - alternativeOptions: Array of alternative vendors if the recommended one isn't available, with brief reasoning
  - keyConsiderations: Array of important factors to consider before making final decision
- comparisonMatrix: Object with key metrics comparing all vendors side-by-side
- nextSteps: Array of recommended next steps (e.g., "Request clarification from Vendor X on delivery timeline")

Return ONLY valid JSON, no additional text.`;

      const response = await this.getClient().chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a procurement comparison expert with deep knowledge of vendor evaluation, cost analysis, and risk assessment. Always return valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const comparison = JSON.parse(response.choices[0].message.content || '{}');
      
      // Add metadata
      comparison.metadata = {
        totalProposals: proposals.length,
        parsedProposals: proposals.filter(p => p.status !== 'received').length,
        evaluatedProposals: proposals.filter(p => p.status === 'evaluated').length,
        comparisonDate: new Date().toISOString(),
        rfpId: rfp._id?.toString() || '',
        rfpTitle: rfp.title
      };
      
      return comparison;
    } catch (error: any) {
      console.error('AI comparison error:', error);
      throw new Error(ERROR_MESSAGES.AI_PROCESSING_FAILED);
    }
  }
}

export default new AIService();

