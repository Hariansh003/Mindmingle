# Mindmingle Frontend

A modern, responsive React frontend for the Mindmingle mental wellness platform.

## Features

- **Authentication**: Signup, Login, Logout with JWT token management
- **Dashboard**: Overview of user wellness data and quick actions
- **Mindfulness Exercises**: Browse and start guided exercises
- **Mood Tracker**: Log moods and view trends over time
- **Community**: Anonymous peer support with topic-based chat
- **Reminders**: Create and manage wellness reminders
- **Settings**: Profile management and preferences

## Technologies

- React 18
- React Router DOM 6
- Bootstrap 5
- Axios for API calls
- Custom CSS for branding

## Getting Started

### Installation

```bash
npm install
```

### Running the Application

```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
npm run build
```

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── hooks/          # Custom React hooks
│   ├── services/       # API service functions
│   ├── context/        # React Context providers
│   ├── styles/         # CSS files
│   ├── App.js          # Main app component
│   ├── index.js        # Entry point
│   └── routes.js       # Route configuration
├── package.json
└── README.md
```

## Environment Variables

Create a `.env` file in the root directory:

```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=Mindmingle
```

## Features Overview

### Authentication
- Secure login and registration
- JWT token storage in localStorage
- Protected routes

### Dashboard
- Quick stats overview
- Recent activities
- Quick action buttons

### Exercises
- Browse exercises by type, difficulty, duration
- Start exercise functionality
- Mark favorites and completed

### Mood Tracker
- Log daily moods (1-5 scale)
- Add notes
- View mood trends

### Community
- Browse support topics
- Anonymous chat interface
- Create new topics

### Reminders
- Create, edit, delete reminders
- Toggle active/inactive
- Set frequency and time

### Settings
- Update profile information
- Theme preferences
- Account management

