import { db } from '../db/index.ts';
import { notifications } from '../db/schema.ts';
import {
  type NotificationEventType,
  sendTransactionalEmail,
  type SendTransactionalEmailArgs,
} from './emailService.ts';

export type { NotificationEventType };

export async function dispatchTransactionalEmail(args: SendTransactionalEmailArgs) {
  return sendTransactionalEmail(args);
}

export async function dispatchWhatsAppAdminNotification(args: {
  eventType: NotificationEventType;
  summaryText: string;
  templateParams?: string[];
  relatedEnquiryId?: string;
}) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const adminPhone = process.env.WHATSAPP_ADMIN_PHONE;
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME;

  if (!token || !phoneNumberId || !adminPhone) {
    await db.insert(notifications).values({
      recipientType: 'admin',
      channel: 'whatsapp',
      recipientAddress: adminPhone || '(unconfigured)',
      eventType: args.eventType,
      subject: `WhatsApp ${args.eventType}`,
      bodyPreview: args.summaryText,
      deliveryStatus: 'not_configured',
      errorReason:
        'WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, or WHATSAPP_ADMIN_PHONE not configured',
      relatedEnquiryId: args.relatedEnquiryId || null,
    });
    return { sent: false, status: 'not_configured' as const };
  }

  try {
    const payload = templateName
      ? {
          messaging_product: 'whatsapp',
          to: adminPhone,
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'en_AU' },
            components: args.templateParams?.length
              ? [
                  {
                    type: 'body',
                    parameters: args.templateParams.map((text) => ({ type: 'text', text })),
                  },
                ]
              : [],
          },
        }
      : {
          messaging_product: 'whatsapp',
          to: adminPhone,
          type: 'text',
          text: { body: args.summaryText },
        };

    const response = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      await db.insert(notifications).values({
        recipientType: 'admin',
        channel: 'whatsapp',
        recipientAddress: adminPhone,
        eventType: args.eventType,
        subject: `WhatsApp ${args.eventType}`,
        bodyPreview: args.summaryText,
        deliveryStatus: 'failed',
        errorReason: `WhatsApp API HTTP ${response.status}: ${errText.slice(0, 180)}`,
        relatedEnquiryId: args.relatedEnquiryId || null,
      });
      return { sent: false, status: 'failed' as const };
    }

    await db.insert(notifications).values({
      recipientType: 'admin',
      channel: 'whatsapp',
      recipientAddress: adminPhone,
      eventType: args.eventType,
      subject: `WhatsApp ${args.eventType}`,
      bodyPreview: args.summaryText,
      deliveryStatus: 'sent',
      errorReason: '',
      relatedEnquiryId: args.relatedEnquiryId || null,
    });
    return { sent: true, status: 'sent' as const };
  } catch (error) {
    console.error('WhatsApp Cloud API call failed:', error);
    await db.insert(notifications).values({
      recipientType: 'admin',
      channel: 'whatsapp',
      recipientAddress: adminPhone,
      eventType: args.eventType,
      subject: `WhatsApp ${args.eventType}`,
      bodyPreview: args.summaryText,
      deliveryStatus: 'failed',
      errorReason: 'Network error contacting WhatsApp Cloud API',
      relatedEnquiryId: args.relatedEnquiryId || null,
    });
    return { sent: false, status: 'failed' as const };
  }
}
