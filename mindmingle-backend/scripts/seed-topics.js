const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mindmingle';

const Topic = require('../models/Topic');

const defaultTopics = [
  {
    title: 'Stress Management',
    description: 'Share your experiences and strategies for managing stress in daily life.',
    participantCount: 0,
    messageCount: 0
  },
  {
    title: 'Anxiety Support',
    description: 'A safe space to discuss anxiety and find support from others who understand.',
    participantCount: 0,
    messageCount: 0
  },
  {
    title: 'Motivation & Goals',
    description: 'Share your goals and get motivated by the community. We\'re here to support your journey!',
    participantCount: 0,
    messageCount: 0
  },
  {
    title: 'Self-Care Tips',
    description: 'Exchange ideas about self-care practices that work for you.',
    participantCount: 0,
    messageCount: 0
  },
  {
    title: 'Work-Life Balance',
    description: 'Discuss challenges and solutions for maintaining a healthy work-life balance.',
    participantCount: 0,
    messageCount: 0
  },
  {
    title: 'Sleep & Rest',
    description: 'Share tips and struggles about getting better sleep and rest.',
    participantCount: 0,
    messageCount: 0
  }
];

async function seedTopics() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if topics already exist
    const existingTopics = await Topic.countDocuments();
    if (existingTopics > 0) {
      console.log(`⚠️  Found ${existingTopics} existing topics. Skipping seed to avoid duplicates.`);
      console.log('   If you want to add default topics, delete existing topics first.');
      process.exit(0);
    }

    console.log('🌱 Seeding default topics...');
    const topics = await Topic.insertMany(defaultTopics);
    console.log(`✅ Successfully created ${topics.length} default topics:`);
    
    topics.forEach((topic, index) => {
      console.log(`   ${index + 1}. ${topic.title}`);
    });

    console.log('\n✨ Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding topics:', error.message);
    process.exit(1);
  }
}

seedTopics();
