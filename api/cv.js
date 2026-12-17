const { notify } = require('./_notify');
// Share yourdomain.com/cv with recruiters: you get an email, they get the PDF.
module.exports = async (req, res) => {
  try {
    await Promise.race([notify(req, 'cv', req.headers.referer || ''), new Promise((r) => setTimeout(r, 2500))]);
  } catch (e) { console.error(e); }
  res.redirect(302, '/Deyaa_ElSabbagh_CV.pdf');
};
