import nodemailer, { Transporter, SendMailOptions } from 'nodemailer';

class EmailService {
  private transporter: Transporter | null = null;

  private getTransporter(): Transporter {
    if (!this.transporter) {
      const smtpUser = (process.env.SMTP_USER || process.env.SMTP_MAIL)?.trim();
      let smtpPassword = process.env.SMTP_PASSWORD?.trim() || '';
      smtpPassword = smtpPassword.replace(/\s+/g, '');
      
      const smtpConfig = {
        host: process.env.SMTP_HOST?.trim(),
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
        auth: {
          user: smtpUser,
          pass: smtpPassword,
        },
        tls: {
          rejectUnauthorized: process.env.SMTP_TLS_REJECT_UNAUTHORIZED !== 'false',
        },
      };

      const missingVars: string[] = [];
      if (!smtpConfig.host) missingVars.push('SMTP_HOST');
      if (!smtpConfig.auth.user) missingVars.push('SMTP_USER or SMTP_MAIL');
      if (!smtpConfig.auth.pass) missingVars.push('SMTP_PASSWORD');
      
      if (missingVars.length > 0) {
        console.error('Missing SMTP environment variables:', missingVars);
        console.error('Current SMTP config:', {
          host: smtpConfig.host ? '***' : 'MISSING',
          user: smtpConfig.auth.user ? '***' : 'MISSING',
          pass: smtpConfig.auth.pass ? '***' : 'MISSING',
          port: smtpConfig.port,
        });
        throw new Error(`SMTP configuration is incomplete. Missing: ${missingVars.join(', ')}. Please check your .env file.`);
      }

      if (smtpConfig.auth.pass && smtpConfig.host?.includes('gmail')) {
        console.log(`Gmail SMTP config: user=${smtpConfig.auth.user}, password length=${smtpConfig.auth.pass.length} (should be 16 for app password)`);
      }

      this.transporter = nodemailer.createTransport(smtpConfig);
    }
    return this.transporter;
  }

  async verifyConnection(): Promise<boolean> {
    try {
      const transporter = this.getTransporter();
      await transporter.verify();
      console.log('SMTP connection verified successfully');
      return true;
    } catch (error: any) {
      console.error('SMTP connection verification failed:', error);
      return false;
    }
  }

  async sendRFPEmail(
    to: string,
    subject: string,
    htmlContent: string,
    options?: {
      from?: string;
      fromName?: string;
      replyTo?: string;
    }
  ): Promise<void> {
    try {
      const transporter = this.getTransporter();
      
      const fromEmail = options?.from || process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || process.env.SMTP_MAIL;
      const fromName = options?.fromName || process.env.SMTP_FROM_NAME || 'RFP Management System';
      const from = fromName ? `${fromName} <${fromEmail}>` : fromEmail;

      const mailOptions: SendMailOptions = {
        from,
        to,
        subject,
        html: htmlContent,
        replyTo: options?.replyTo || fromEmail,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('RFP email sent successfully:', info.messageId);
    } catch (error: any) {
      console.error('Error sending RFP email:', error);
      throw new Error(`Failed to send RFP email: ${error.message}`);
    }
  }

  async sendRFPUpdateEmail(
    to: string,
    subject: string,
    htmlContent: string,
    options?: {
      from?: string;
      fromName?: string;
      replyTo?: string;
    }
  ): Promise<void> {
    try {
      const transporter = this.getTransporter();
      
      const fromEmail = options?.from || process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || process.env.SMTP_MAIL;
      const fromName = options?.fromName || process.env.SMTP_FROM_NAME || 'RFP Management System';
      const from = fromName ? `${fromName} <${fromEmail}>` : fromEmail;

      const mailOptions: SendMailOptions = {
        from,
        to,
        subject,
        html: htmlContent,
        replyTo: options?.replyTo || fromEmail,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('RFP update email sent successfully:', info.messageId);
    } catch (error: any) {
      console.error('Error sending RFP update email:', error);
      throw new Error(`Failed to send RFP update email: ${error.message}`);
    }
  }

  async sendEmail(
    to: string | string[],
    subject: string,
    htmlContent: string,
    options?: {
      from?: string;
      fromName?: string;
      replyTo?: string;
      cc?: string | string[];
      bcc?: string | string[];
      attachments?: Array<{
        filename: string;
        path?: string;
        content?: string | Buffer;
        contentType?: string;
      }>;
    }
  ): Promise<void> {
    try {
      const transporter = this.getTransporter();
      
      const fromEmail = options?.from || process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || process.env.SMTP_MAIL;
      const fromName = options?.fromName || process.env.SMTP_FROM_NAME || 'RFP Management System';
      const from = fromName ? `${fromName} <${fromEmail}>` : fromEmail;

      const mailOptions: SendMailOptions = {
        from,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject,
        html: htmlContent,
        replyTo: options?.replyTo || fromEmail,
        cc: options?.cc ? (Array.isArray(options.cc) ? options.cc.join(', ') : options.cc) : undefined,
        bcc: options?.bcc ? (Array.isArray(options.bcc) ? options.bcc.join(', ') : options.bcc) : undefined,
        attachments: options?.attachments,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', info.messageId);
    } catch (error: any) {
      console.error('Error sending email:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
}

export default new EmailService();

