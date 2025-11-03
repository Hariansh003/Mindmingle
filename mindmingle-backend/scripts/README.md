# Scripts Directory

This directory contains utility scripts for the Mindmingle backend.

## Available Scripts

### Seed Topics
Seeds the database with default community topics.

**Usage:**
```bash
npm run seed:topics
```

**What it does:**
- Connects to MongoDB
- Checks if topics already exist (prevents duplicates)
- Creates 6 default community topics:
  - Stress Management
  - Anxiety Support
  - Motivation & Goals
  - Self-Care Tips
  - Work-Life Balance
  - Sleep & Rest

**Note:** The script will skip seeding if topics already exist. Delete existing topics first if you want to re-seed.

## Adding New Scripts

To add a new script:
1. Create a new file in this directory (e.g., `my-script.js`)
2. Add a script entry to `package.json`:
   ```json
   "my-script": "node scripts/my-script.js"
   ```
3. Update this README with documentation

## Environment Variables

Scripts use the same environment variables as the main application:
- `MONGODB_URI` - MongoDB connection string (defaults to `mongodb://localhost:27017/mindmingle`)
