# CloudMailin Inbound Email Setup Guide

This guide will help you set up CloudMailin for receiving inbound emails with ngrok for local development.

## Prerequisites

1. **ngrok** installed on your machine
   - macOS: `brew install ngrok`
   - Or download from: https://ngrok.com/download
   - Sign up for a free account at https://ngrok.com

2. **CloudMailin account**
   - Sign up at: https://www.cloudmailin.com
   - Free tier available for testing

## Step 1: Start Your Backend Server

```bash
cd backend
npm run dev
```

Your server should be running on `http://localhost:3000` (or the port specified in your `.env`).

## Step 2: Start ngrok

In a **new terminal window**, run:

```bash
ngrok http 3000
```

You'll see output like:
```
Session Status                online
Account                       your-email@example.com
Version                       3.x.x
Region                        United States (us)
Latency                       -
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123.ngrok-free.app -> http://localhost:3000
```

**Copy the HTTPS URL** (e.g., `https://abc123.ngrok-free.app`)

> **Note:** The free ngrok URL changes every time you restart ngrok. For production, use a paid ngrok plan with a static domain, or deploy your backend with a real HTTPS domain.

## Step 3: Configure CloudMailin

1. **Log in to CloudMailin Dashboard**
   - Go to: https://www.cloudmailin.com
   - Navigate to your account dashboard

2. **Add a Domain or Email Address**
   - Click "Add Address" or "Add Domain"
   - Enter the email address you want to receive emails at
   - Example: `rfp@yourdomain.com` or use CloudMailin's test domain

3. **Configure Webhook**
   - Set the webhook URL to: `https://abc123.ngrok-free.app/api/email/inbound`
   - Replace `abc123.ngrok-free.app` with your actual ngrok URL
   - Choose format: **JSON** (default)

4. **Optional: Add Authentication**
   - CloudMailin can send a secret token for webhook authentication
   - Add it to your `.env` as `CLOUDMAILIN_WEBHOOK_SECRET`

## Step 4: Update Environment Variables

Add to your `.env` file:

```env
# CloudMailin Configuration
CLOUDMAILIN_WEBHOOK_SECRET=your-webhook-secret-here
CLOUDMAILIN_WEBHOOK_URL=https://abc123.ngrok-free.app/api/email/inbound

# For production, use your actual domain
# CLOUDMAILIN_WEBHOOK_URL=https://yourdomain.com/api/email/inbound
```

## Step 5: Test the Setup

1. **Test Webhook Health**
   ```bash
   curl https://abc123.ngrok-free.app/api/email/webhook/health
   ```
   Should return: `{"status":"ok","service":"email-webhook"}`

2. **Send a Test Email**
   - Send an email to your CloudMailin address
   - Check your backend logs for processing messages
   - Verify a proposal is created in your database

## How It Works

1. **Email Flow:**
   - Vendor sends email → CloudMailin receives it
   - CloudMailin sends POST request to your webhook URL
   - ngrok forwards HTTPS request to your local server
   - Your backend processes the email and creates a proposal

2. **RFP ID Extraction:**
   - When you send an RFP email, it includes `[RFP-{id}]` in the subject and body
   - When vendors reply, the system extracts the RFP ID from:
     - Email subject line
     - Email body content
     - Email thread references

3. **Automatic Processing:**
   - System finds vendor by email address
   - Extracts RFP ID from email
   - Creates proposal automatically
   - Parses proposal with AI

## Troubleshooting

### ngrok URL Changes
- **Problem:** ngrok URL changes every restart
- **Solution:** Update CloudMailin webhook URL each time, or use ngrok paid plan for static domain

### Emails Not Being Received
- Check ngrok is running: `curl http://127.0.0.1:4040` (ngrok web interface)
- Check backend logs for incoming requests
- Verify CloudMailin webhook URL is correct
- Check CloudMailin dashboard for delivery status

### RFP ID Not Found
- Ensure RFP emails include `[RFP-{id}]` in subject
- Check vendor email matches exactly (case-insensitive)
- Verify RFP was sent to that vendor

### Proposal Already Exists Error
- System prevents duplicate proposals for same RFP+Vendor
- If vendor sends multiple emails, only first one creates proposal
- Update logic can be added to handle updates

## Production Setup

For production, you'll need:

1. **Real HTTPS Domain**
   - Deploy backend to Heroku, AWS, Railway, etc.
   - Use your actual domain with SSL certificate
   - Update CloudMailin webhook to production URL

2. **Static Webhook URL**
   - No need for ngrok in production
   - Use your production domain: `https://api.yourdomain.com/api/email/inbound`

3. **Environment Variables**
   ```env
   CLOUDMAILIN_WEBHOOK_URL=https://api.yourdomain.com/api/email/inbound
   CLOUDMAILIN_WEBHOOK_SECRET=your-production-secret
   ```

## API Endpoints

- `POST /api/email/inbound` - CloudMailin webhook endpoint
- `GET /api/email/webhook/health` - Health check for webhook

## Security Considerations

1. **Webhook Authentication**
   - Implement secret token verification
   - Check CloudMailin documentation for auth headers

2. **Rate Limiting**
   - Consider adding rate limiting for webhook endpoint
   - Prevent abuse

3. **Input Validation**
   - Validate email data from CloudMailin
   - Sanitize email content before processing

