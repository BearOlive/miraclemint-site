// MiracleMint lead pipeline: every form on the site and every GHL booking lands here.
// 1) Slack alert to the team channel  2) contact upserted in GHL (the CRM)  3) copy to the legacy Google Sheet.
// Secrets live in Vercel environment variables, never in this public repo:
//   SLACK_WEBHOOK_PAID     Slack incoming webhook for #leads-paid (Google, Meta, LinkedIn ads)
//   SLACK_WEBHOOK_ORGANIC  Slack incoming webhook for #leads-organic (everything else)
//   SLACK_WEBHOOK_URL      fallback: one channel for all leads, if the two above aren't set
//   GHL_TOKEN              GHL private integration token (contacts.write)
//   GHL_LOCATION_ID        GHL sub-account id
//   GHL_WEBHOOK_SECRET     shared secret GHL workflows send as ?key=... for booking events
//   LEGACY_SHEET_WEBHOOK   (optional) old Google Apps Script URL, to keep the Sheet filling during the switch

const LABELS = {
  check: 'R&D eligibility check completed',
  call: 'Call requested',
  contact: 'Contact form',
  quote: 'Quote request',
  'ad-form': 'Google Ads landing page',
  'opt-in': 'Guide download',
  booking: 'Call booked in GHL',
  chat: 'Chat: call-back request',
  partner: 'Partner application',
  newsletter: 'Newsletter signup',
  reminder: 'Key-dates reminder signup',
  test: 'Test lead',
};

// Work out where the lead came from: click ids first (set by the ad platforms), then UTM tags.
function channelOf(L) {
  const src = (L.utm_source || '').toLowerCase(), med = (L.utm_medium || '').toLowerCase();
  const paidMedium = /cpc|ppc|paid|ads?$|display|social-paid|paidsocial/.test(med);
  if (L.gclid || L.gbraid || L.wbraid || (/google|adwords/.test(src) && paidMedium)) return { paid: true, platform: 'Google Ads', tag: ':large_blue_circle: GOOGLE ADS' };
  if (L.fbclid && paidMedium || /facebook|instagram|meta|^fb$|^ig$/.test(src) && paidMedium) return { paid: true, platform: 'Meta Ads', tag: ':large_purple_circle: META ADS' };
  if (L.li_fat_id || (/linkedin/.test(src) && paidMedium)) return { paid: true, platform: 'LinkedIn Ads', tag: ':large_blue_square: LINKEDIN ADS' };
  if (L.type === 'test' && L.paid) return { paid: true, platform: 'Google Ads', tag: ':large_blue_circle: GOOGLE ADS (test)' };
  const why = src ? src : L.fbclid ? 'facebook (organic)' : 'direct / search';
  return { paid: false, platform: 'Organic: ' + why, tag: ':seedling: ORGANIC · ' + why };
}

const clip = (v, n = 300) => (v == null ? '' : String(v).trim().slice(0, n));

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = typeof req.body === 'string' ? req.body : '';
  if (!raw) { for await (const c of req) raw += c; }
  try { return JSON.parse(raw || '{}'); } catch { return Object.fromEntries(new URLSearchParams(raw)); }
}

// Map a GHL workflow webhook (appointment booked / form submitted) onto our lead shape.
function fromGhl(b) {
  const appt = b.calendar || b.appointment || {};
  return {
    type: 'booking',
    name: b.full_name || [b.first_name, b.last_name].filter(Boolean).join(' ') || b.name,
    email: b.email, phone: b.phone, company: b.company_name,
    when: appt.startTime || appt.appointmentStartTime || appt.start_time,
    calendar: appt.calendarName || appt.title || b.calendar_name,
    page: b.contact_source || 'GHL', ghlContactId: b.contact_id,
  };
}

const quizDone = L => L.type === 'check' || /:\s*[^|\s]/.test((L.answers || '').split('| team')[0]);

function slackMessage(L, ch) {
  const label = `${LABELS[L.type] || L.type || 'Website lead'}`;
  const rows = [
    ['Name', L.name], ['Phone', L.phone], ['Email', L.email], ['Company', L.company],
    ['When', L.when], ['Calendar', L.calendar],
    // quiz results only when the visitor actually answered the eligibility questions
    ...(quizDone(L) ? [['Verdict', L.verdict], ['Est. offset', L.offset ? '$' + Number(L.offset).toLocaleString('en-AU') : ''],
      ['Turnover', L.turnover], ['Industry', L.industry]] : []), ['Building', L.building], ['Best time', L.whenToCall],
    ['Download', L.resource], ['Details', L.details], ['Message', L.message], ['Campaign', [L.utm_campaign, L.utm_term].filter(Boolean).join(' / ')],
    ['Page', L.page],
  ].filter(([, v]) => v);
  const icon = L.type === 'booking' ? ':calendar:' : L.type === 'test' ? ':test_tube:' : ':rotating_light:';
  return {
    text: `${icon} ${ch.platform} · ${label}: ${L.name || L.email || L.phone}`,
    blocks: [
      { type: 'header', text: { type: 'plain_text', text: `${label}`.slice(0, 150) } },
      { type: 'context', elements: [{ type: 'mrkdwn', text: `*${ch.tag}*` }] },
      { type: 'section', fields: rows.slice(0, 10).map(([k, v]) => ({ type: 'mrkdwn', text: `*${k}*\n${clip(v, 200)}` })) },
      ...(rows.length > 10 ? [{ type: 'section', fields: rows.slice(10).map(([k, v]) => ({ type: 'mrkdwn', text: `*${k}*\n${clip(v, 200)}` })) }] : []),
      { type: 'context', elements: [{ type: 'mrkdwn', text: L.phone ? `Call back now: <tel:${L.phone.replace(/[^\d+]/g, '')}|${L.phone}>` : 'No phone given, reply by email' }] },
    ],
  };
}

async function toGhl(L) {
  const { GHL_TOKEN, GHL_LOCATION_ID } = process.env;
  if (!GHL_TOKEN || !GHL_LOCATION_ID || L.type === 'booking') return 'skipped';
  const [firstName, ...rest] = (L.name || '').split(' ');
  const r = await fetch('https://services.leadconnectorhq.com/contacts/upsert', {
    method: 'POST',
    headers: { Authorization: `Bearer ${GHL_TOKEN}`, Version: '2021-07-28', 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      locationId: GHL_LOCATION_ID, firstName, lastName: rest.join(' ') || undefined,
      email: L.email || undefined, phone: L.phone || undefined, companyName: L.company || undefined,
      source: `Website: ${LABELS[L.type] || L.type} (${channelOf(L).platform})`,
      tags: ['website-lead', `web-${L.type || 'form'}`, channelOf(L).paid ? 'paid-' + channelOf(L).platform.split(' ')[0].toLowerCase() : 'organic'],
    }),
  });
  return r.ok ? 'ok' : `error ${r.status}`;
}

const ALLOWED = /^https:\/\/(go\.|www\.)?miraclemint\.com\.au$|^https:\/\/miraclemint-[a-z0-9-]+\.vercel\.app$/;

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  if (ALLOWED.test(origin)) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
  const url = new URL(req.url, 'https://x');
  let b = await readBody(req);
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: bots fill hidden fields

  const fromGhlWorkflow = url.searchParams.get('source') === 'ghl';
  if (fromGhlWorkflow) {
    if (!process.env.GHL_WEBHOOK_SECRET || url.searchParams.get('key') !== process.env.GHL_WEBHOOK_SECRET)
      return res.status(401).json({ ok: false });
    b = fromGhl(b);
  }

  const L = {};
  for (const [k, v] of Object.entries(b)) if (typeof v !== 'object') L[k] = clip(v, k === 'message' || k === 'answers' ? 1500 : 300);
  if (!L.email && !L.phone) return res.status(400).json({ ok: false, error: 'email or phone required' });

  const ch = channelOf(L);
  const hook = (ch.paid ? process.env.SLACK_WEBHOOK_PAID : process.env.SLACK_WEBHOOK_ORGANIC) || process.env.SLACK_WEBHOOK_URL;
  const jobs = {
    slack: hook
      ? fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(slackMessage(L, ch)) }).then(r => (r.ok ? 'ok' : `error ${r.status}`))
      : Promise.resolve('not configured'),
    crm: toGhl(L),
    sheet: process.env.LEGACY_SHEET_WEBHOOK && !fromGhlWorkflow
      ? fetch(process.env.LEGACY_SHEET_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(b) }).then(r => (r.ok ? 'ok' : `error ${r.status}`))
      : Promise.resolve('skipped'),
  };
  const out = {};
  await Promise.all(Object.entries(jobs).map(async ([k, p]) => { try { out[k] = await p; } catch (e) { out[k] = 'error'; } }));
  console.log('lead', L.type, out);
  return res.status(200).json({ ok: true, channel: ch.platform, ...out });
}
