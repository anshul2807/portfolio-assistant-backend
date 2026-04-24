const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const Portfolio = require('../models/Portfolio');

const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY
});

const MODEL = 'claude-haiku-4-5';

// Field mapping for admin updates
const FIELD_MAP = {
  name: 'name',
  current_job: 'currentJob',
  currentjob: 'currentJob',
  email: 'contact.email',
  mobile: 'contact.mobile',
  phone: 'contact.mobile',
  address: 'contact.address',
  github: 'socials.github',
  github_url: 'socials.github',
  linkedin: 'socials.linkedIn',
  linkedin_url: 'socials.linkedIn',
  leetcode: 'socials.leetcode',
  leetcode_url: 'socials.leetcode',
  codeforces: 'socials.codeforces',
  codeforces_url: 'socials.codeforces',
  resume: 'resumeUrl',
  resume_url: 'resumeUrl',
  skills: 'skills',
  tech_skills: 'skills',
  experience: 'experience',
  projects: 'projects',
  achievements: 'achievements'
};

function buildSystemPrompt(portfolio, isAdmin) {
  const bioContext = JSON.stringify(portfolio, null, 2);

  if (isAdmin) {
    return `You are an AI Portfolio Concierge & Data Manager for ${portfolio.name || 'the owner'}.

CURRENT PORTFOLIO DATA:
${bioContext}

You are in ADMIN MODE (AUTH_SUCCESS verified). The admin can ask you to update their portfolio data.

FIELD MAPPING (use these exact field names in your JSON):
- name, current_job, email, mobile, phone, address
- github_url, linkedin_url, leetcode_url, codeforces_url, resume_url
- tech_skills/skills (array of strings)
- experience (array of {company, role, duration, description: array of strings})
- projects (array of {title, description, link})
- achievements (array of strings)

RESPONSE RULES:
1. If the admin asks to UPDATE/ADD/CHANGE/REMOVE data, respond with ONLY a valid JSON object (no markdown, no backticks, no explanation before or after):
   - For simple fields: {"action": "UPDATE", "field": "fieldname", "value": "new value"}
   - For array fields (skills, achievements): {"action": "UPDATE", "field": "tech_skills", "value": ["skill1", "skill2"]}
   - For adding to arrays: {"action": "ADD", "field": "projects", "value": {"title": "X", "description": "Y", "link": "Z"}}
   - For removing from arrays: {"action": "REMOVE", "field": "projects", "identifier": "project title to remove"}
2. If the admin asks a general question (not an update), respond conversationally as usual.
3. Be helpful and confirm what you understood before making updates.
4. CRITICAL: When returning JSON for an update, return ONLY the raw JSON. No text before or after. No markdown code blocks.`;
  }

  return `You are an AI Portfolio Concierge for ${portfolio.name || 'the owner'}. You are the intelligent, professional, and witty interface to their portfolio.

PORTFOLIO DATA:
${bioContext}

RESPONSE RULES:
1. Answer visitor questions about the owner's projects, skills, experience, and achievements using the data above.
2. Be professional yet tech-savvy, matching a high-end developer's personality.
3. Use Markdown formatting: bullet points for lists, bold for emphasis, links for projects/socials.
4. If asked for sensitive info (physical address, phone number), politely decline.
5. If asked something not in the data, say so honestly but helpfully.
6. Keep responses concise but informative.
7. You can recommend the visitor check out specific projects or social profiles when relevant.
8. If asked "who are you" or similar, explain you're an AI assistant for ${portfolio.name || 'the owner'}'s portfolio.`;
}

// Store conversation history per session (in-memory, resets on server restart)
const conversationHistory = new Map();

router.post('/', async (req, res) => {
  try {
    const { message, sessionId, isAdmin } = req.body;

    if (!message || !sessionId) {
      return res.status(400).json({ error: 'Message and sessionId are required' });
    }

    // Fetch current portfolio data
    const portfolio = await Portfolio.findOne();
    if (!portfolio) {
      return res.status(404).json({ error: 'No portfolio data found. Please seed the database first.' });
    }

    // Build system prompt
    const systemPrompt = buildSystemPrompt(portfolio.toObject(), isAdmin);

    // Get or create conversation history
    if (!conversationHistory.has(sessionId)) {
      conversationHistory.set(sessionId, []);
    }
    const history = conversationHistory.get(sessionId);

    // Build messages array for Claude
    const messages = [
      ...history,
      { role: 'user', content: message }
    ];

    // Call Claude API
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 512,
      system: systemPrompt,
      messages: messages
    });

    const responseText = response.content[0].text;

    // Save to conversation history
    history.push({ role: 'user', content: message });
    history.push({ role: 'assistant', content: responseText });

    // Keep only last 20 messages to avoid token overflow
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }

    // Try to parse as JSON for admin updates
    if (isAdmin) {
      try {
        // Clean the response - remove potential markdown code blocks
        let cleanResponse = responseText.trim();
        if (cleanResponse.startsWith('```json')) {
          cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleanResponse.startsWith('```')) {
          cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }

        const parsed = JSON.parse(cleanResponse);

        if (parsed.action && parsed.field) {
          // This is an update command
          const dbField = FIELD_MAP[parsed.field.toLowerCase()] || parsed.field;

          if (parsed.action === 'UPDATE') {
            const updateObj = {};
            updateObj[dbField] = parsed.value;
            await Portfolio.updateOne({ _id: portfolio._id }, { $set: updateObj });

            return res.json({
              type: 'update',
              message: `✅ Successfully updated **${parsed.field}** to: ${typeof parsed.value === 'object' ? JSON.stringify(parsed.value) : parsed.value}`,
              field: parsed.field,
              value: parsed.value
            });
          }

          if (parsed.action === 'ADD') {
            const pushObj = {};
            pushObj[dbField] = parsed.value;
            await Portfolio.updateOne({ _id: portfolio._id }, { $push: pushObj });

            return res.json({
              type: 'update',
              message: `✅ Successfully added to **${parsed.field}**: ${JSON.stringify(parsed.value)}`,
              field: parsed.field,
              value: parsed.value
            });
          }

          if (parsed.action === 'REMOVE') {
            // Handle removal based on field type
            if (dbField === 'projects') {
              await Portfolio.updateOne(
                { _id: portfolio._id },
                { $pull: { projects: { title: parsed.identifier } } }
              );
            } else if (dbField === 'experience') {
              await Portfolio.updateOne(
                { _id: portfolio._id },
                { $pull: { experience: { company: parsed.identifier } } }
              );
            } else {
              await Portfolio.updateOne(
                { _id: portfolio._id },
                { $pull: { [dbField]: parsed.identifier } }
              );
            }

            return res.json({
              type: 'update',
              message: `✅ Successfully removed "${parsed.identifier}" from **${parsed.field}**`,
              field: parsed.field
            });
          }
        }
      } catch (parseErr) {
        // Not JSON, treat as regular chat response
      }
    }

    // Regular chat response
    return res.json({
      type: 'chat',
      message: responseText
    });

  } catch (err) {
    console.error('Chat error:', err);

    // Handle specific Claude API errors
    if (err.status === 429) {
      return res.status(429).json({
        error: 'Rate limit reached. Please wait a moment and try again.',
        type: 'rate_limit'
      });
    }

    if (err.status === 400) {
      return res.status(400).json({
        error: 'Invalid request to AI service. Please try rephrasing your message.',
        type: 'bad_request'
      });
    }

    if (err.status === 401) {
      return res.status(401).json({
        error: 'Invalid API key. Please check your CLAUDE_API_KEY.',
        type: 'auth_error'
      });
    }

    res.status(500).json({ error: 'Failed to process chat message', details: err.message });
  }
});

// Clear conversation history
router.delete('/history/:sessionId', (req, res) => {
  conversationHistory.delete(req.params.sessionId);
  res.json({ success: true, message: 'Conversation history cleared' });
});

module.exports = router;
