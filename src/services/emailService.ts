import { db } from '../db/index.ts';
import { notifications } from '../db/schema.ts';
import { isDatabaseConfigured } from '../utils/previewFallback.ts';
import {
  type BookingConfirmationEmailData,
  type BookingUpdateEmailData,
  buildBookingConfirmationEmailTemplate,
  buildBookingUpdateEmailTemplate,
  buildCustomerEnquiryReceivedTemplate,
  buildNewEnquiryEmailTemplate,
  buildQuotationResponseEmailTemplate,
  type NewEnquiryEmailData,
  type QuotationResponseEmailData,
} from './emailTemplates.ts';

export type NotificationEventType =
  | 'new_enquiry'
  | 'enquiry_confirmation'
  | 'quotation_response'
  | 'booking_confirmation'
  | 'booking_update'
  | 'reminder';

export interface SendTransactionalEmailArgs {
  recipientType: 'customer' | 'admin';
  to: string;
  eventType: NotificationEventType;
  subject: string;
  html: string;
  text?: string;
  bodyPreview: string;
  relatedEnquiryId?: string;
}

export interface EmailDispatchResult {
  sent: boolean;
  status: 'sent' | 'not_configured' | 'failed';
  fallbackLogged?: boolean;
  messageId?: string;
  errorReason?: string;
}

export interface NotificationAuditEntry {
  recipientType: 'customer' | 'admin';
  channel: 'email';
  recipientAddress: string;
  eventType: NotificationEventType;
  subject: string;
  bodyPreview: string;
  deliveryStatus: 'sent' | 'not_configured' | 'failed';
  errorReason: string;
  relatedEnquiryId: string | null;
}

export interface EmailServiceDependencies {
  env?: Record<string, string | undefined>;
  fetchFn?: typeof fetch;
  persistLog?: (entry: NotificationAuditEntry) => Promise<void>;
  logger?: Pick<Console, 'info' | 'warn' | 'error'>;
}

async function defaultPersistNotificationLog(entry: NotificationAuditEntry): Promise<void> {
  if (!isDatabaseConfigured(process.env)) return;
  try {
    await db.insert(notifications).values(entry);
  } catch (err) {
    console.warn('Unable to persist email notification log:', err);
  }
}

export async function sendTransactionalEmail(
  args: SendTransactionalEmailArgs,
  deps: EmailServiceDependencies = {}
): Promise<EmailDispatchResult> {
  const env = deps.env || process.env;
  const fetchFn = deps.fetchFn || fetch;
  const persistLog = deps.persistLog || defaultPersistNotificationLog;
  const logger = deps.logger || console;

  const apiKey = (env.RESEND_API_KEY || '').trim();
  const fromEmail = (env.TRANSACTIONAL_EMAIL_FROM || '').trim();
  const recipient = (args.to || '').trim();

  if (!apiKey || !fromEmail || !recipient) {
    const missingReason = !recipient
      ? 'Recipient email address not configured'
      : !apiKey
        ? 'RESEND_API_KEY not set in server environment (console fallback used)'
        : 'TRANSACTIONAL_EMAIL_FROM not set in server environment (console fallback used)';

    logger.info('[TransactionalEmail:ConsoleFallback]', {
      eventType: args.eventType,
      recipientType: args.recipientType,
      to: recipient || '(unconfigured)',
      subject: args.subject,
      bodyPreview: args.bodyPreview,
      text: args.text || args.bodyPreview,
      reason: missingReason,
    });

    await persistLog({
      recipientType: args.recipientType,
      channel: 'email',
      recipientAddress: recipient || '(unconfigured)',
      eventType: args.eventType,
      subject: args.subject,
      bodyPreview: args.bodyPreview,
      deliveryStatus: 'not_configured',
      errorReason: missingReason,
      relatedEnquiryId: args.relatedEnquiryId || null,
    });

    return {
      sent: false,
      status: 'not_configured',
      fallbackLogged: true,
      errorReason: missingReason,
    };
  }

  try {
    const response = await fetchFn('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipient],
        subject: args.subject,
        html: args.html,
        ...(args.text ? { text: args.text } : {}),
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      const reason = `Provider HTTP ${response.status}: ${errText.slice(0, 180)}`;
      logger.warn('[TransactionalEmail:Failed]', {
        eventType: args.eventType,
        to: recipient,
        status: response.status,
      });
      await persistLog({
        recipientType: args.recipientType,
        channel: 'email',
        recipientAddress: recipient,
        eventType: args.eventType,
        subject: args.subject,
        bodyPreview: args.bodyPreview,
        deliveryStatus: 'failed',
        errorReason: reason,
        relatedEnquiryId: args.relatedEnquiryId || null,
      });
      return { sent: false, status: 'failed', errorReason: reason };
    }

    const payload = (await response.json().catch(() => ({}))) as { id?: string };

    await persistLog({
      recipientType: args.recipientType,
      channel: 'email',
      recipientAddress: recipient,
      eventType: args.eventType,
      subject: args.subject,
      bodyPreview: args.bodyPreview,
      deliveryStatus: 'sent',
      errorReason: '',
      relatedEnquiryId: args.relatedEnquiryId || null,
    });

    return {
      sent: true,
      status: 'sent',
      messageId: payload?.id,
    };
  } catch (error) {
    logger.error('Transactional email request failed:', error);
    const reason = 'Network error contacting email provider';
    await persistLog({
      recipientType: args.recipientType,
      channel: 'email',
      recipientAddress: recipient,
      eventType: args.eventType,
      subject: args.subject,
      bodyPreview: args.bodyPreview,
      deliveryStatus: 'failed',
      errorReason: reason,
      relatedEnquiryId: args.relatedEnquiryId || null,
    });
    return { sent: false, status: 'failed', errorReason: reason };
  }
}

export async function sendNewEnquiryNotification(
  to: string,
  data: NewEnquiryEmailData,
  opts?: { relatedEnquiryId?: string; deps?: EmailServiceDependencies }
): Promise<EmailDispatchResult> {
  const rendered = buildNewEnquiryEmailTemplate(data);
  return sendTransactionalEmail(
    {
      recipientType: 'admin',
      to,
      eventType: 'new_enquiry',
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      bodyPreview: rendered.bodyPreview,
      relatedEnquiryId: opts?.relatedEnquiryId,
    },
    opts?.deps
  );
}

export async function sendCustomerEnquiryConfirmation(
  to: string,
  data: NewEnquiryEmailData,
  opts?: { relatedEnquiryId?: string; deps?: EmailServiceDependencies }
): Promise<EmailDispatchResult> {
  const rendered = buildCustomerEnquiryReceivedTemplate(data);
  return sendTransactionalEmail(
    {
      recipientType: 'customer',
      to,
      eventType: 'enquiry_confirmation',
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      bodyPreview: rendered.bodyPreview,
      relatedEnquiryId: opts?.relatedEnquiryId,
    },
    opts?.deps
  );
}

export async function sendBookingConfirmationEmail(
  to: string,
  data: BookingConfirmationEmailData,
  opts?: { relatedEnquiryId?: string; deps?: EmailServiceDependencies }
): Promise<EmailDispatchResult> {
  const rendered = buildBookingConfirmationEmailTemplate(data);
  return sendTransactionalEmail(
    {
      recipientType: 'customer',
      to,
      eventType: 'booking_confirmation',
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      bodyPreview: rendered.bodyPreview,
      relatedEnquiryId: opts?.relatedEnquiryId,
    },
    opts?.deps
  );
}

export async function sendQuotationResponseEmail(
  to: string,
  data: QuotationResponseEmailData,
  opts?: { relatedEnquiryId?: string; deps?: EmailServiceDependencies }
): Promise<EmailDispatchResult> {
  const rendered = buildQuotationResponseEmailTemplate(data);
  return sendTransactionalEmail(
    {
      recipientType: 'customer',
      to,
      eventType: 'quotation_response',
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      bodyPreview: rendered.bodyPreview,
      relatedEnquiryId: opts?.relatedEnquiryId,
    },
    opts?.deps
  );
}

export async function sendBookingUpdateEmail(
  to: string,
  data: BookingUpdateEmailData,
  opts?: { relatedEnquiryId?: string; deps?: EmailServiceDependencies }
): Promise<EmailDispatchResult> {
  const rendered = buildBookingUpdateEmailTemplate(data);
  return sendTransactionalEmail(
    {
      recipientType: 'customer',
      to,
      eventType: data.isReminder ? 'reminder' : 'booking_update',
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      bodyPreview: rendered.bodyPreview,
      relatedEnquiryId: opts?.relatedEnquiryId,
    },
    opts?.deps
  );
}
