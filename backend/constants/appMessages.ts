// Collection identifiers
export const COLLECTIONS = {
  RFP: 'rfps',
  VENDOR: 'vendors',
  PROPOSAL: 'proposals',
  COMPARISON: 'comparisons'
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  RFP_CREATED: 'RFP created successfully',
  RFP_UPDATED: 'RFP updated successfully',
  RFP_DELETED: 'RFP deleted successfully',
  RFP_FETCHED: 'RFP fetched successfully',
  RFP_SENT: 'RFP sent to vendors successfully',
  
  VENDOR_CREATED: 'Vendor created successfully',
  VENDOR_UPDATED: 'Vendor updated successfully',
  VENDOR_DELETED: 'Vendor deleted successfully',
  VENDOR_FETCHED: 'Vendor fetched successfully',
  
  PROPOSAL_CREATED: 'Proposal created successfully',
  PROPOSAL_UPDATED: 'Proposal updated successfully',
  PROPOSAL_PARSED: 'Proposal parsed successfully',
  PROPOSAL_FETCHED: 'Proposal fetched successfully',
  
  EMAIL_SENT: 'Email sent successfully',
  EMAIL_RECEIVED: 'Email received and processed successfully'
} as const;

// Error messages
export const ERROR_MESSAGES = {
  RFP_NOT_FOUND: 'RFP not found',
  VENDOR_NOT_FOUND: 'Vendor not found',
  PROPOSAL_NOT_FOUND: 'Proposal not found',
  
  INVALID_INPUT: 'Invalid input provided',
  VALIDATION_ERROR: 'Validation error',
  SERVER_ERROR: 'Internal server error',
  
  EMAIL_SEND_FAILED: 'Failed to send email',
  EMAIL_RECEIVE_FAILED: 'Failed to receive email',
  
  AI_PROCESSING_FAILED: 'AI processing failed',
  AI_PARSING_FAILED: 'Failed to parse response with AI'
} as const;

// Status codes
export const STATUS_CODES = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
} as const;

