require('dotenv').config();
const mongoose = require('mongoose');
const Portfolio = require('./models/Portfolio');

const seedData = {
  name: 'Anshul singh',
  currentJob: 'Java Developer',
  contact: {
    email: 'singhanshul2807@gmail.com',
    mobile: '6387339319',
    address: 'India'
  },
  socials: {
    github: 'https://github.com/anshul2807',
    linkedIn: 'https://www.linkedin.com/in/anshul-singh-070836196/',
    leetcode: '',
    codeforces: ''
  },
  resumeUrl: 'https://drive.google.com/drive/u/0/folders/1n85R9t4owoBKUfr8Gc4Re0K6Yk4DVQLm',
  skills: [
    'Java', 'JavaScript', 'Python', 'SQL',
    'Spring Boot', 'React.js', 'Node.js', 'Maven', 'Spring Security JWT', 'Spring Microservices', 'Kafka', 'RabbitMQ',
    'Oracle SQL', 'MongoDB NOSQL', 'Firebase', 'JPA', 'Hibernate',
    'Git', 'GitHub', 'Docker', 'DockerHub', 'SLF4J', 'GCP Cloud Run', 'AWS Lambda', 'EC2', 'LLM',
    'Data Structures and Algorithms', 'OOPs', 'RESTful APIs', 'Authentication', 'Database creation and migration'
  ],
  experience: [
    {
      company: 'Tata Consultancy Services Ghaziabad, India',
      role: 'Java Developer',
      duration: 'December 2023 - Present',
      description: [
        'Database Activity Monitoring Tool: Engineered and deployed a Spring Boot-based monitoring dashboard for the DBA team, enabling real-time surveillance of legacy database activities (e.g., long-running queries and job scheduling). This automation reduced database monitoring time by approximately 30-40% and improved proactive system maintenance.',
        'Automated JavaScript Deployment System: Developed a Spring Boot UI-based solution to automate the deployment of JavaScript files across multiple Oracle DB servers, eliminating manual intervention. This system successfully reduced application downtime during deployments by over 50%, ensuring faster time-to-market for application updates.',
        'Production Database Migration & Performance: Led and executed the migration of production Oracle databases through multiple upgrade cycles (11g →12c, 11g →19c, and 12c →19c). These upgrades significantly enhanced system stability and increased overall application performance by an estimated 20%.',
        'Mentored and trained 3 junior associates: leading technical on-boarding and knowledge sharing sessions to enhance team efficiency and knowledge retention.'
      ]
    }
  ],
  projects: [
    {
      title: 'Employee Management System',
      description: 'Designed and Developed a full-stack Employee Management System (EMS) to securely manage and optimize workflows for over 500+ employee records. Engineered a robust backend using Java Spring Boot and Spring Security, implementing 15+ secure RESTful APIs. Implemented JWT for stateless authentication. Managed scalable employee records using MongoDB Atlas.',
      link: 'https://anshul2807.github.io/Employee-Management-System-Frontend/#/login'
    },
    {
      title: 'Active Chat Monitoring Application',
      description: 'Developed a real-time monitoring application that identified and flagged suspicious activities in chat rooms using React.js, Node.js, and Socket.io. Implemented admin controls to monitor over 100+ active chat rooms, enhancing moderation and boosting user interaction by 40%.',
      link: 'https://anshul2807.github.io/activeChatMonitor/'
    },
    {
      title: 'WebDev Editor Platform',
      description: 'Developed a real-time online code editor supporting React js, allowing 100+ users to write, preview, and share code seamlessly using React + Vite, Node.js, MongoDB. Integrated advanced features including live preview, dark mode, adjustable font size, and unique shareable links.',
      link: 'https://anshul2807.github.io/webdeveditorV2/'
    }
  ],
  achievements: [
    'Achieved an Expert rating with a score of 1815+ on Codeforces, demonstrating advanced proficiency in algorithms, data structures, and optimized problem-solving.',
    'Secured Rank 22 in GeeksforGeeks’ Weekly Interview Series.',
    'Bachelor of Technology in Computer Science and Engineering, Graphic Era Hill University, Dehradun CGPA: 8.0/10.0'
  ]
};

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Portfolio.deleteMany({});
    console.log('🗑️  Cleared existing portfolio data');

    // Insert seed data
    const portfolio = await Portfolio.create(seedData);
    console.log('🌱 Seeded portfolio data:', portfolio.name);

    await mongoose.disconnect();
    console.log('✅ Done! Database seeded successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
