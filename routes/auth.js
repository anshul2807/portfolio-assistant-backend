const express = require('express');
const router = express.Router();

// Simple password-based admin auth
// In production, use JWT tokens and proper auth
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

router.post('/login', (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: 'Password is required' });
  }

  if (password === ADMIN_PASSWORD) {
    return res.json({ success: true, message: 'AUTH_SUCCESS' });
  }

  return res.status(401).json({ success: false, error: 'Invalid password' });
});

module.exports = router;
