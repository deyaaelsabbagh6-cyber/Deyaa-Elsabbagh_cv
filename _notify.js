const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hits = new Map();
const limited = () => { const h = Math.floor(Date.now() / 36e5); const c = (hits.get(h) || 0) + 1; hits.clear(); hits.set(h, c); return c > 200; };

// Sends one alert email through Resend. Never stores IP addresses.
const DEC = { accepted: '✅ Accepted', interview: '📅 Interview', review: '⏳ Under review', declined: '❌ Not a fit right now' };
const clip = (v, n) => String(v || '').trim().slice(0, n);

async function notify(req, kind, ref, extra = {}) {
  const ua = String(req.headers['user-agent'] || '');
  if (/bot|crawl|spider|preview|slurp|facebookexternalhit|headless|lighthouse/i.test(ua)) return 'bot';
  if (limited()) return 'limited';
  const key = process.env.RESEND_API_KEY;
  if (!key) return 'no-key';
  const to = process.env.NOTIFY_EMAIL || 'deyaaelsabbagh6@gmail.com';
  const country = req.headers['x-vercel-ip-country'] || 'unknown';
  let city = '';
  try { city = decodeURIComponent(req.headers['x-vercel-ip-city'] || ''); } catch {}
  const device = /mobile|android|iphone/i.test(ua) ? 'Mobile' : 'Desktop';
  const time = new Date().toLocaleString('en-GB', { timeZone: 'Africa/Cairo' });
  let subject = kind === 'cv' ? '📄 Someone opened your CV' : '👀 New visitor on your portfolio';
  let extraHtml = '';
  if (kind === 'decision') {
    const label = DEC[extra.decision];
    if (!label) return 'invalid';
    subject = `${label}: hiring decision from ${clip(extra.company, 80) || 'a company'}`;
    extraHtml = `<p style="font-size:16px"><b>Decision:</b> ${esc(label)}<br><b>Company:</b> ${esc(clip(extra.company, 80))}<br><b>From:</b> ${esc(clip(extra.name, 80))}<br><b>Details:</b> ${esc(clip(extra.message, 500)) || '-'}</p><p style="color:#b45309;font-size:12px">Self-reported through your site form. Verify with the sender before relying on it.</p>`;
  }
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px"><h2 style="color:#2563eb">${esc(subject)}</h2>
${extraHtml}<p><b>Time (Cairo):</b> ${esc(time)}<br><b>Location:</b> ${esc(city)} ${esc(country)}<br><b>Device:</b> ${esc(device)}<br><b>Came from:</b> ${esc(ref || 'direct')}</p>
<p style="color:#64748b;font-size:12px">Anonymous alert from your portfolio. No IP address is stored.</p></div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: 'Portfolio Alerts <onboarding@resend.dev>', to: [to], subject, html }),
  });
  return r.ok ? 'sent' : 'failed ' + r.status;
}
module.exports = { notify };
                                                                                                                          
