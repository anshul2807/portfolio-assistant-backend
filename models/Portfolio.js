const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  name: String,
  currentJob: String,
  contact: {
    email: String,
    mobile: String,
    address: String
  },
  socials: {
    github: String,
    linkedIn: String,
    leetcode: String,
    codeforces: String
  },
  resumeUrl: String,
  skills: [String],
  experience: [{ company: String, role: String, duration: String, description: [String] }],
  projects: [{ title: String, description: String, link: String }],
  achievements: [String]
}, { timestamps: true });

module.exports = mongoose.model('Portfolio', portfolioSchema);
