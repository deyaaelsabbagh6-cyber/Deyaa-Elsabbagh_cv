const { notify } = require('./_notify');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) return res.status(403).end();
  } catch { return res.status(400).end(); }
  const body = typeof req.body === 'object' && req.body ? req.body : {};
  const kind = body.kind === 'decision' ? 'decision' : 'visit';
  try {
    const r = await notify(req, kind, String(body.ref || '').slice(0, 200), body);
    // A decision must really reach the owner; tell the page if it did not.
    if (kind === 'decision' && r !== 'sent') return res.status(r === 'invalid' ? 400 : 502).end();
  } catch (e) { console.error(e); if (kind === 'decision') return res.status(502).end(); }
  res.status(204).end();
};
