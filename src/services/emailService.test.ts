import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingConfirmationEmailTemplate,
  buildNewEnquiryEmailTemplate,
  escapeHtml,
} from './emailTemplates.ts';
import {
  NotificationAuditEntry,
  sendBookingConfirmationEmail,
  sendNewEnquiryNotification,
  sendTransactionalEmail,
} from './emailService.ts';

test('escapeHtml neutralizes HTML injection characters in customer fields', () => {
  const dangerous = `<script>alert("xss")</script> & 'Bob'`;
  const escaped = escapeHtml(dangerous);
  assert.doesNotMatch(escaped, /<script>/);
  assert.match(escaped, /&lt;script&gt;/);
  assert.match(escaped, /&amp;/);
});

test('buildNewEnquiryEmailTemplate renders complete, escaped HTML and plain text', () => {
  const rendered = buildNewEnquiryEmailTemplate({
    referenceCode: 'SC-2026-1001',
    customerName: 'Alex <Taylor>',
    customerEmail: 'alex@example.com.au',
    customerPhone: '0412 345 678',
    selectedServices: ['Carpet Cleaning', 'End of Lease Cleaning'],
    propertyCategory: 'residential',
    propertyType: 'Apartment',
    bedrooms: 2,
    bathrooms: 1,
    approxSizeSqm: 85,
    suburb: 'Southbank',
    postcode: '3006',
    streetAddress: '12 Riverside Quay',
    preferredDate: '2026-12-05',
    preferredTime: 'Morning (8am - 12pm)',
    frequency: 'One-off',
    additionalRequirements: 'Balcony glass wipe',
    instructions: 'Concierge key',
    sourceChannel: 'website',
  });

  assert.match(rendered.subject, /New Enquiry SC-2026-1001/);
  assert.match(rendered.html, /Southbank VIC 3006/);
  assert.match(rendered.html, /Carpet Cleaning/);
  assert.match(rendered.html, /Alex &lt;Taylor&gt;/);
  assert.doesNotMatch(rendered.html, /<Taylor>/);
  assert.match(rendered.text, /SC-2026-1001/);
});

test('buildBookingConfirmationEmailTemplate renders booking details and quoted AUD', () => {
  const rendered = buildBookingConfirmationEmailTemplate({
    bookingReference: 'SC-2026-BK42',
    enquiryReference: 'SC-2026-1001',
    customerName: 'Samira Patel',
    scheduledDate: '2026-12-06',
    scheduledTime: 'Afternoon (12pm - 4pm)',
    frequency: 'Fortnightly',
    suburb: 'Richmond',
    postcode: '3121',
    streetAddress: '44 Bridge Rd',
    selectedServices: ['House Cleaning'],
    quotedAmountAud: '240',
    assignedNotes: 'Bring eco-safe timber cleaner',
  });

  assert.match(rendered.subject, /Booking Confirmed — SC-2026-BK42/);
  assert.match(rendered.html, /\$240 AUD/);
  assert.match(rendered.html, /44 Bridge Rd, Richmond VIC 3121/);
  assert.match(rendered.html, /Bring eco-safe timber cleaner/);
  assert.match(rendered.text, /Fortnightly/);
});

test('sendTransactionalEmail logs to console and skips HTTP fetch when RESEND_API_KEY is missing', async () => {
  const logs: Array<unknown[]> = [];
  const auditEntries: NotificationAuditEntry[] = [];
  let fetchCalled = false;

  const result = await sendNewEnquiryNotification(
    'ops@shinecraft.example.com',
    {
      referenceCode: 'SC-2026-9999',
      customerName: 'Jordan Lee',
      customerEmail: 'jordan@example.com',
      customerPhone: '0400 111 222',
      selectedServices: ['Deep Cleaning'],
      propertyCategory: 'residential',
      propertyType: 'House',
      suburb: 'Fitzroy',
      postcode: '3065',
      preferredDate: '2026-12-10',
      preferredTime: 'Morning',
      frequency: 'One-off',
    },
    {
      relatedEnquiryId: 'enq-1',
      deps: {
        env: { TRANSACTIONAL_EMAIL_FROM: 'noreply@shinecraft.example.com' },
        fetchFn: (async () => {
          fetchCalled = true;
          throw new Error('Should not be called');
        }) as typeof fetch,
        persistLog: async (entry) => {
          auditEntries.push(entry);
        },
        logger: {
          info: (...args: unknown[]) => logs.push(args),
          warn: (...args: unknown[]) => logs.push(args),
          error: (...args: unknown[]) => logs.push(args),
        },
      },
    }
  );

  assert.equal(fetchCalled, false);
  assert.equal(result.sent, false);
  assert.equal(result.status, 'not_configured');
  assert.equal(result.fallbackLogged, true);
  assert.equal(logs.length, 1);
  assert.equal(logs[0][0], '[TransactionalEmail:ConsoleFallback]');
  assert.equal(auditEntries.length, 1);
  assert.equal(auditEntries[0].deliveryStatus, 'not_configured');
  assert.equal(auditEntries[0].eventType, 'new_enquiry');
});

test('sendBookingConfirmationEmail dispatches via Resend API when configured and logs sent status', async () => {
  const auditEntries: NotificationAuditEntry[] = [];
  let capturedAuth = '';
  let capturedBody = '';

  const result = await sendBookingConfirmationEmail(
    'customer@example.com.au',
    {
      bookingReference: 'SC-2026-BK77',
      customerName: 'Chris Evans',
      scheduledDate: '2026-12-12',
      scheduledTime: '9:00 AM',
      frequency: 'One-off',
      suburb: 'Carlton',
      postcode: '3053',
      streetAddress: '100 Lygon St',
      selectedServices: ['Window Cleaning'],
      quotedAmountAud: '195',
    },
    {
      relatedEnquiryId: 'enq-77',
      deps: {
        env: {
          RESEND_API_KEY: 're_test_dummy_value',
          TRANSACTIONAL_EMAIL_FROM: 'ShineCraft <bookings@shinecraft.example.com>',
        },
        fetchFn: (async (_url: string | URL | Request, init?: RequestInit) => {
          const headers = init?.headers as Record<string, string>;
          capturedAuth = headers.Authorization;
          capturedBody = String(init?.body || '');
          return new Response(JSON.stringify({ id: 'email_msg_123' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }) as typeof fetch,
        persistLog: async (entry) => {
          auditEntries.push(entry);
        },
        logger: { info: () => {}, warn: () => {}, error: () => {} },
      },
    }
  );

  assert.equal(result.sent, true);
  assert.equal(result.status, 'sent');
  assert.equal(result.messageId, 'email_msg_123');
  assert.equal(capturedAuth, 'Bearer re_test_dummy_value');
  assert.match(capturedBody, /SC-2026-BK77/);
  assert.equal(auditEntries.length, 1);
  assert.equal(auditEntries[0].deliveryStatus, 'sent');
  assert.equal(auditEntries[0].eventType, 'booking_confirmation');
});

test('sendTransactionalEmail handles Resend HTTP error without throwing', async () => {
  const auditEntries: NotificationAuditEntry[] = [];
  const result = await sendTransactionalEmail(
    {
      recipientType: 'customer',
      to: 'client@example.com',
      eventType: 'booking_confirmation',
      subject: 'Test Subject',
      html: '<p>Hello</p>',
      bodyPreview: 'Hello',
    },
    {
      env: {
        RESEND_API_KEY: 're_test_key',
        TRANSACTIONAL_EMAIL_FROM: 'noreply@shinecraft.example.com',
      },
      fetchFn: (async () =>
        new Response('Invalid domain', { status: 422 })) as typeof fetch,
      persistLog: async (entry) => {
        auditEntries.push(entry);
      },
      logger: { info: () => {}, warn: () => {}, error: () => {} },
    }
  );

  assert.equal(result.sent, false);
  assert.equal(result.status, 'failed');
  assert.equal(auditEntries[0].deliveryStatus, 'failed');
  assert.match(auditEntries[0].errorReason, /Provider HTTP 422/);
});
