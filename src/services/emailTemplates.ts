export interface RenderedEmailTemplate {
  subject: string;
  html: string;
  text: string;
  bodyPreview: string;
}

export interface NewEnquiryEmailData {
  referenceCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  selectedServices: string[];
  propertyCategory: string;
  propertyType: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  approxSizeSqm?: number | null;
  suburb: string;
  postcode: string;
  streetAddress?: string | null;
  preferredDate: string;
  preferredTime: string;
  frequency: string;
  additionalRequirements?: string | null;
  instructions?: string | null;
  sourceChannel?: string | null;
}

export interface BookingConfirmationEmailData {
  bookingReference: string;
  enquiryReference?: string | null;
  customerName: string;
  scheduledDate: string;
  scheduledTime: string;
  frequency: string;
  suburb: string;
  postcode: string;
  streetAddress: string;
  selectedServices: string[];
  quotedAmountAud?: string | null;
  assignedNotes?: string | null;
}

export interface QuotationResponseEmailData {
  enquiryReference: string;
  customerName: string;
  quotedAmountAud?: string | null;
  selectedServices: string[];
  quoteNotes?: string | null;
  preferredDate: string;
  preferredTime: string;
}

export interface BookingUpdateEmailData {
  bookingReference: string;
  customerName?: string | null;
  status: string;
  scheduledDate: string;
  scheduledTime: string;
  streetAddress: string;
  isReminder?: boolean;
}

export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;');
}

function renderKeyValueRows(rows: Array<{ label: string; value: string }>): string {
  return rows
    .filter((row) => row.value.trim().length > 0)
    .map(
      (row) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#475569;width:36%;vertical-align:top;">
            ${escapeHtml(row.label)}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#101D32;vertical-align:top;">
            ${escapeHtml(row.value)}
          </td>
        </tr>`
    )
    .join('');
}

function renderServicePills(servicesList: string[]): string {
  if (!servicesList.length) {
    return '<span style="font-size:13px;color:#475569;">General cleaning request</span>';
  }
  return servicesList
    .map(
      (svc) =>
        `<span style="display:inline-block;margin:2px 6px 2px 0;padding:4px 10px;border-radius:6px;background-color:#F1F5F9;border:1px solid #CBD5E1;color:#101D32;font-size:12px;font-weight:600;">${escapeHtml(svc)}</span>`
    )
    .join('');
}

function renderEmailShell(args: {
  preheader: string;
  eyebrow: string;
  heading: string;
  referenceBadge?: string;
  introHtml: string;
  bodyHtml: string;
  footerNote: string;
}): string {
  return `<!doctype html>
<html lang="en-AU">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(args.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F8FA;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#101D32;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    ${escapeHtml(args.preheader)}
  </div>
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#F5F8FA;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#FFFFFF;border-radius:16px;border:1px solid #CBD5E1;overflow:hidden;box-shadow:0 12px 32px rgba(16,29,50,0.08);">
          <tr>
            <td style="background-color:#101D32;padding:26px 28px;color:#F8FAFC;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#94E2E0;margin-bottom:6px;">
                ${escapeHtml(args.eyebrow)}
              </div>
              <h1 style="margin:0;font-size:22px;line-height:1.25;font-weight:700;color:#FFFFFF;">
                ${escapeHtml(args.heading)}
              </h1>
              ${
                args.referenceBadge
                  ? `<div style="margin-top:12px;display:inline-block;padding:5px 12px;border-radius:8px;background-color:#091423;border:1px solid rgba(255,255,255,0.18);font-family:'JetBrains Mono',Consolas,monospace;font-size:12px;font-weight:600;color:#94E2E0;">Ref: ${escapeHtml(args.referenceBadge)}</div>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;">
              <div style="font-size:15px;line-height:1.6;color:#1E293B;margin-bottom:18px;">
                ${args.introHtml}
              </div>
              ${args.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:18px 28px;">
              <p style="margin:0 0 6px 0;font-size:12px;line-height:1.5;color:#475569;">
                ${escapeHtml(args.footerNote)}
              </p>
              <p style="margin:0;font-size:11px;color:#64748B;">
                ShineCraft &middot; Melbourne, Victoria, Australia &middot; Tailored AUD Quotations
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildNewEnquiryEmailTemplate(
  data: NewEnquiryEmailData
): RenderedEmailTemplate {
  const servicesSummary = data.selectedServices.join(', ') || 'General Cleaning';
  const propertySummaryParts = [
    data.propertyCategory,
    data.propertyType,
    data.bedrooms ? `${data.bedrooms} bed` : '',
    data.bathrooms ? `${data.bathrooms} bath` : '',
    data.approxSizeSqm ? `${data.approxSizeSqm} sqm` : '',
  ].filter(Boolean);

  const detailsHtml = renderKeyValueRows([
    { label: 'Reference Code', value: data.referenceCode },
    { label: 'Customer Name', value: data.customerName },
    { label: 'Customer Email', value: data.customerEmail },
    { label: 'Customer Phone', value: data.customerPhone },
    { label: 'Property Profile', value: propertySummaryParts.join(' · ') },
    {
      label: 'Suburb & Postcode',
      value: `${data.suburb} VIC ${data.postcode}`,
    },
    { label: 'Street Address', value: data.streetAddress || 'Not specified' },
    {
      label: 'Preferred Schedule',
      value: `${data.preferredDate} (${data.preferredTime}) · ${data.frequency}`,
    },
    {
      label: 'Additional Requirements',
      value: data.additionalRequirements || 'None specified',
    },
    { label: 'Access / Notes', value: data.instructions || 'None specified' },
    { label: 'Source Channel', value: data.sourceChannel || 'website' },
  ]);

  const bodyHtml = `
    <div style="margin-bottom:16px;">
      <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:8px;">
        Requested Services
      </div>
      <div>${renderServicePills(data.selectedServices)}</div>
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #E2E8F0;border-radius:10px;border-collapse:collapse;">
      ${detailsHtml}
    </table>`;

  const subject = `New Enquiry ${data.referenceCode} — ${data.suburb} (${data.postcode}) | ShineCraft`;
  const bodyPreview = `${data.customerName} (${data.customerPhone}) requested ${servicesSummary} in ${data.suburb} ${data.postcode}.`;

  const html = renderEmailShell({
    preheader: bodyPreview,
    eyebrow: 'ShineCraft Operations · New Enquiry',
    heading: 'New Cleaning Quote Enquiry',
    referenceBadge: data.referenceCode,
    introHtml: `A new quote enquiry has been submitted by <strong>${escapeHtml(data.customerName)}</strong> for <strong>${escapeHtml(data.suburb)} VIC ${escapeHtml(data.postcode)}</strong>.`,
    bodyHtml,
    footerNote:
      'Review this enquiry in the ShineCraft Admin Portal to prepare an AUD quotation or confirm scheduling.',
  });

  const text = [
    `New ShineCraft Enquiry (${data.referenceCode})`,
    `Customer: ${data.customerName} (${data.customerEmail}, ${data.customerPhone})`,
    `Services: ${servicesSummary}`,
    `Property: ${propertySummaryParts.join(' · ')}`,
    `Location: ${data.streetAddress ? `${data.streetAddress}, ` : ''}${data.suburb} VIC ${data.postcode}`,
    `Preferred Schedule: ${data.preferredDate} (${data.preferredTime}) · ${data.frequency}`,
    data.additionalRequirements ? `Requirements: ${data.additionalRequirements}` : '',
    data.instructions ? `Notes: ${data.instructions}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return { subject, html, text, bodyPreview };
}

export function buildCustomerEnquiryReceivedTemplate(
  data: NewEnquiryEmailData
): RenderedEmailTemplate {
  const servicesSummary = data.selectedServices.join(', ') || 'General Cleaning';
  const detailsHtml = renderKeyValueRows([
    { label: 'Reference Code', value: data.referenceCode },
    { label: 'Location', value: `${data.suburb} VIC ${data.postcode}` },
    {
      label: 'Preferred Schedule',
      value: `${data.preferredDate} (${data.preferredTime}) · ${data.frequency}`,
    },
    { label: 'Property Type', value: `${data.propertyCategory} · ${data.propertyType}` },
  ]);

  const bodyHtml = `
    <div style="margin-bottom:16px;">
      <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:8px;">
        Selected Services
      </div>
      <div>${renderServicePills(data.selectedServices)}</div>
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #E2E8F0;border-radius:10px;border-collapse:collapse;">
      ${detailsHtml}
    </table>`;

  const subject = `ShineCraft Enquiry Received — Reference ${data.referenceCode}`;
  const bodyPreview = `Enquiry ${data.referenceCode} for ${servicesSummary} in ${data.suburb} ${data.postcode}.`;

  const html = renderEmailShell({
    preheader: `We have received your ShineCraft enquiry ${data.referenceCode}.`,
    eyebrow: 'ShineCraft Melbourne',
    heading: `Thank you, ${data.customerName}`,
    referenceBadge: data.referenceCode,
    introHtml: `We have received your ShineCraft quotation request. All enquiries are reviewed individually by our Melbourne team in AUD before availability is confirmed.`,
    bodyHtml,
    footerNote:
      'Keep your reference code handy if you need to update your property details or preferred schedule.',
  });

  const text = [
    `Thank you, ${data.customerName}!`,
    `We have received your ShineCraft quotation request (${data.referenceCode}).`,
    `Services: ${servicesSummary}`,
    `Location: ${data.suburb} VIC ${data.postcode}`,
    `Preferred Schedule: ${data.preferredDate} (${data.preferredTime}) · ${data.frequency}`,
    `Our Melbourne team reviews all requests individually before availability is confirmed.`,
  ].join('\n');

  return { subject, html, text, bodyPreview };
}

export function buildBookingConfirmationEmailTemplate(
  data: BookingConfirmationEmailData
): RenderedEmailTemplate {
  const servicesSummary = data.selectedServices.join(', ') || 'Scheduled Cleaning Service';
  const amountDisplay = data.quotedAmountAud ? `$${data.quotedAmountAud} AUD` : 'Tailored Quote';

  const detailsHtml = renderKeyValueRows([
    { label: 'Booking Reference', value: data.bookingReference },
    ...(data.enquiryReference
      ? [{ label: 'Original Enquiry', value: data.enquiryReference }]
      : []),
    { label: 'Scheduled Date', value: data.scheduledDate },
    { label: 'Arrival Window', value: data.scheduledTime },
    { label: 'Frequency', value: data.frequency },
    {
      label: 'Service Address',
      value: `${data.streetAddress}, ${data.suburb} VIC ${data.postcode}`,
    },
    { label: 'Confirmed Quote', value: amountDisplay },
    {
      label: 'Service Notes',
      value: data.assignedNotes || 'Standard ShineCraft service inclusions.',
    },
  ]);

  const bodyHtml = `
    <div style="margin-bottom:16px;">
      <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:8px;">
        Confirmed Cleaning Services
      </div>
      <div>${renderServicePills(data.selectedServices)}</div>
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #E2E8F0;border-radius:10px;border-collapse:collapse;">
      ${detailsHtml}
    </table>`;

  const subject = `Booking Confirmed — ${data.bookingReference} | ShineCraft`;
  const bodyPreview = `Confirmed booking ${data.bookingReference} for ${data.scheduledDate} (${data.scheduledTime}) in ${data.suburb}.`;

  const html = renderEmailShell({
    preheader: `Your ShineCraft cleaning appointment ${data.bookingReference} is confirmed.`,
    eyebrow: 'Booking Confirmation · Melbourne',
    heading: 'Your Cleaning Appointment Is Confirmed',
    referenceBadge: data.bookingReference,
    introHtml: `Hi <strong>${escapeHtml(data.customerName)}</strong>, your ShineCraft cleaning appointment in <strong>${escapeHtml(data.suburb)} VIC ${escapeHtml(data.postcode)}</strong> is confirmed for <strong>${escapeHtml(data.scheduledDate)} (${escapeHtml(data.scheduledTime)})</strong>.`,
    bodyHtml,
    footerNote:
      'Need to adjust access instructions or reschedule? Please contact our Melbourne coordination team with your booking reference.',
  });

  const text = [
    `ShineCraft Booking Confirmed (${data.bookingReference})`,
    `Hi ${data.customerName},`,
    `Date & Window: ${data.scheduledDate} (${data.scheduledTime}) · ${data.frequency}`,
    `Address: ${data.streetAddress}, ${data.suburb} VIC ${data.postcode}`,
    `Services: ${servicesSummary}`,
    `Confirmed Quote: ${amountDisplay}`,
    data.assignedNotes ? `Notes: ${data.assignedNotes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return { subject, html, text, bodyPreview };
}

export function buildQuotationResponseEmailTemplate(
  data: QuotationResponseEmailData
): RenderedEmailTemplate {
  const servicesSummary = data.selectedServices.join(', ') || 'Tailored Cleaning';
  const amountDisplay = data.quotedAmountAud ? `$${data.quotedAmountAud} AUD` : 'Tailored Quote';

  const detailsHtml = renderKeyValueRows([
    { label: 'Enquiry Reference', value: data.enquiryReference },
    { label: 'Quoted Amount', value: amountDisplay },
    { label: 'Preferred Schedule', value: `${data.preferredDate} · ${data.preferredTime}` },
    {
      label: 'Scope Notes',
      value: data.quoteNotes || 'Standard ShineCraft service inclusions.',
    },
  ]);

  const bodyHtml = `
    <div style="margin-bottom:16px;">
      <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:8px;">
        Included Services
      </div>
      <div>${renderServicePills(data.selectedServices)}</div>
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #E2E8F0;border-radius:10px;border-collapse:collapse;">
      ${detailsHtml}
    </table>`;

  const subject = `Your ShineCraft Quotation — ${data.enquiryReference}`;
  const bodyPreview = `Quotation ${amountDisplay} for ${servicesSummary}.`;

  const html = renderEmailShell({
    preheader: `Your tailored AUD quotation for ${data.enquiryReference} is ready.`,
    eyebrow: 'Tailored AUD Quotation',
    heading: `Your ShineCraft Quotation`,
    referenceBadge: data.enquiryReference,
    introHtml: `Hi <strong>${escapeHtml(data.customerName)}</strong>, we have prepared your tailored quotation for the services below. Reply to confirm your preferred date and arrival window.`,
    bodyHtml,
    footerNote:
      'All ShineCraft quotations are reviewed individually in AUD with clear scope inclusions before booking.',
  });

  const text = [
    `Your ShineCraft Quotation (${data.enquiryReference})`,
    `Hi ${data.customerName},`,
    `Quoted Amount: ${amountDisplay}`,
    `Services: ${servicesSummary}`,
    `Scope Notes: ${data.quoteNotes || 'Standard ShineCraft service inclusions.'}`,
    `Preferred Date: ${data.preferredDate} · ${data.preferredTime}`,
  ].join('\n');

  return { subject, html, text, bodyPreview };
}

export function buildBookingUpdateEmailTemplate(
  data: BookingUpdateEmailData
): RenderedEmailTemplate {
  const detailsHtml = renderKeyValueRows([
    { label: 'Booking Reference', value: data.bookingReference },
    { label: 'Booking Status', value: data.status },
    { label: 'Scheduled Date', value: data.scheduledDate },
    { label: 'Arrival Window', value: data.scheduledTime },
    { label: 'Service Address', value: data.streetAddress },
  ]);

  const subject = data.isReminder
    ? `Appointment Reminder — ${data.bookingReference} | ShineCraft`
    : `Booking Status Update (${data.status}) — ${data.bookingReference}`;

  const bodyPreview = `Booking ${data.bookingReference} status: ${data.status} (${data.scheduledDate} ${data.scheduledTime}).`;

  const html = renderEmailShell({
    preheader: bodyPreview,
    eyebrow: data.isReminder ? 'Appointment Reminder' : 'Booking Update',
    heading: data.isReminder
      ? 'Upcoming ShineCraft Cleaning Reminder'
      : 'ShineCraft Booking Update',
    referenceBadge: data.bookingReference,
    introHtml: data.customerName
      ? `Hi <strong>${escapeHtml(data.customerName)}</strong>, here are the latest details for your ShineCraft appointment.`
      : 'Here are the latest details for your ShineCraft appointment.',
    bodyHtml: `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #E2E8F0;border-radius:10px;border-collapse:collapse;">${detailsHtml}</table>`,
    footerNote:
      'Please reply or contact ShineCraft Melbourne if you need to adjust access instructions.',
  });

  const text = [
    `ShineCraft Booking ${data.isReminder ? 'Reminder' : 'Update'} (${data.bookingReference})`,
    `Status: ${data.status}`,
    `Scheduled: ${data.scheduledDate} (${data.scheduledTime}) at ${data.streetAddress}`,
  ].join('\n');

  return { subject, html, text, bodyPreview };
}
