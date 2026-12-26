import C from './_cles.js';
export default function handler(req, res) {
  const { email = '', code = '' } = req.body || {};
  const admin = !!C.ADMIN_EMAIL && !!C.ADMIN_PASSWORD &&
    String(email).trim().toLowerCase() === C.ADMIN_EMAIL.trim().toLowerCase() && code === C.ADMIN_PASSWORD;
  const reserve = !!C.ADMIN_EMAIL && String(email).trim().toLowerCase() === C.ADMIN_EMAIL.trim().toLowerCase();
  res.status(200).json({ admin, reserve });
}
