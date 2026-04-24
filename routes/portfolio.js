const express = require('express');
const router = express.Router();
const Portfolio = require('../models/Portfolio');

// GET - fetch portfolio data (public, used by frontend sidebar)
router.get('/', async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne();
    if (!portfolio) {
      return res.status(404).json({ error: 'No portfolio data found. Run seed first.' });
    }
    // Return a sanitized version (hide private fields for visitors)
    const publicData = {
      name: portfolio.name,
      currentJob: portfolio.currentJob,
      contact: {
        email: portfolio.contact?.email,
        mobile: portfolio.contact?.mobile,
        address: portfolio.contact?.address
      },
      socials: portfolio.socials,
      resumeUrl: portfolio.resumeUrl,
      skills: portfolio.skills,
      experience: portfolio.experience,
      projects: portfolio.projects,
      achievements: portfolio.achievements
    };
    res.json(publicData);
  } catch (err) {
    console.error('Portfolio fetch error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET - fetch full portfolio data (admin)
router.get('/full', async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne();
    if (!portfolio) {
      return res.status(404).json({ error: 'No portfolio data found.' });
    }
    res.json(portfolio);
  } catch (err) {
    console.error('Portfolio fetch error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
