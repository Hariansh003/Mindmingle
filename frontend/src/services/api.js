import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 responses (unauthorized) - token expired or invalid
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Optionally redirect to login
      if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// Mock data services (replace with actual API calls later)

export const authService = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response;
    } catch (error) {
      throw error;
    }
  },
  signup: async (name, email, password) => {
    try {
      const response = await api.post('/auth/register', { name, email, password });
      return response;
    } catch (error) {
      throw error;
    }
  },
  googleAuth: async (email, name, googleId, picture) => {
    try {
      const response = await api.post('/auth/google', {
        email,
        name,
        googleId,
        picture
      });
      return response;
    } catch (error) {
      throw error;
    }
  },
  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response;
    } catch (error) {
      throw error;
    }
  },
  deleteAccount: async () => {
    try {
      const response = await api.delete('/auth/account');
      return response;
    } catch (error) {
      throw error;
    }
  },
};

// Helper to normalize MongoDB _id to id
const normalizeId = (item) => {
  if (!item) return item;
  if (Array.isArray(item)) {
    return item.map(normalizeId);
  }
  // If item already has id, just remove _id if it exists
  if (item.id && item._id) {
    const { _id, ...rest } = item;
    return rest;
  }
  // If only _id exists, convert it to id
  if (item._id && !item.id) {
    const { _id, ...rest } = item;
    return { id: _id.toString(), ...rest };
  }
  return item;
};

export const moodService = {
  getMoods: async () => {
    try {
      const response = await api.get('/moods');
      return {
        data: normalizeId(response.data.data || [])
      };
    } catch (error) {
      throw error;
    }
  },
  
  createMood: async (mood, note, date) => {
    try {
      const response = await api.post('/moods', {
        mood,
        note,
        date
      });
      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('moodsUpdated'));
      return {
        data: normalizeId(response.data.data)
      };
    } catch (error) {
      throw error;
    }
  },
  
  deleteMood: async (id) => {
    try {
      await api.delete(`/moods/${id}`);
      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('moodsUpdated'));
      return { data: { success: true } };
    } catch (error) {
      throw error;
    }
  },
};

export const exerciseService = {
  getExercises: async (filters = {}) => {
    // Mock data
    const exercises = [
      {
        id: '1',
        title: 'Mindful Breathing',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 5,
        description: 'A simple breathing exercise to help you relax and focus.',
        instructions: ['Sit comfortably', 'Close your eyes', 'Breathe in for 4 counts', 'Hold for 4 counts', 'Exhale for 4 counts', 'Repeat for 5 minutes'],
      },
      {
        id: '2',
        title: 'Deep Diaphragmatic Breath',
        type: 'Breathing',
        difficulty: 'Beginner',
        duration: 10,
        description: 'Learn to breathe deeply using your diaphragm.',
        instructions: ['Lie down comfortably', 'Place one hand on chest, one on belly', 'Breathe in through nose', 'Feel belly rise', 'Exhale slowly through mouth'],
      },
      {
        id: '3',
        title: 'Body Scan Meditation',
        type: 'Meditation',
        difficulty: 'Intermediate',
        duration: 15,
        description: 'A guided meditation to scan and relax your entire body.',
        instructions: ['Lie down comfortably', 'Start from toes', 'Move attention slowly up body', 'Notice sensations without judgment', 'Relax each area'],
      },
      {
        id: '4',
        title: 'Progressive Muscle Relaxation',
        type: 'Relaxation',
        difficulty: 'Intermediate',
        duration: 20,
        description: 'Tense and release muscle groups to achieve deep relaxation.',
        instructions: ['Get comfortable', 'Start with feet', 'Tense muscles for 5 seconds', 'Release and feel relaxation', 'Move to next muscle group'],
      },
      {
        id: '5',
        title: 'Box Breathing Technique',
        type: 'Breathing',
        difficulty: 'Beginner',
        duration: 5,
        description: 'A powerful breathing technique used by Navy SEALs to stay calm and focused under pressure.',
        instructions: ['Sit in a comfortable position', 'Inhale through your nose for 4 counts', 'Hold your breath for 4 counts', 'Exhale through your mouth for 4 counts', 'Hold empty for 4 counts', 'Repeat the cycle for 5 minutes'],
      },
      {
        id: '6',
        title: 'Loving-Kindness Meditation',
        type: 'Meditation',
        difficulty: 'Intermediate',
        duration: 15,
        description: 'Cultivate compassion and positive feelings toward yourself and others.',
        instructions: ['Sit comfortably and close your eyes', 'Begin by directing loving-kindness toward yourself', 'Repeat positive phrases: "May I be happy, may I be well"', 'Extend these wishes to a loved one', 'Then to a neutral person', 'Finally to all beings everywhere'],
      },
      {
        id: '7',
        title: 'Gentle Yoga Flow',
        type: 'Yoga',
        difficulty: 'Beginner',
        duration: 15,
        description: 'A gentle sequence of yoga poses to stretch and strengthen your body.',
        instructions: ['Start in mountain pose', 'Flow into forward fold', 'Step back to downward dog', 'Move through child\'s pose', 'Return to standing', 'Repeat the flow 3-5 times'],
      },
      {
        id: '8',
        title: 'Gratitude Journaling',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 10,
        description: 'Write down things you are grateful for to shift your mindset positively.',
        instructions: ['Find a quiet space', 'Write down 3 things you\'re grateful for today', 'Reflect on why each one matters to you', 'Notice how gratitude makes you feel', 'Make this a daily practice'],
      },
      {
        id: '9',
        title: 'Guided Visualization',
        type: 'Meditation',
        difficulty: 'Intermediate',
        duration: 20,
        description: 'Use your imagination to create a peaceful mental space.',
        instructions: ['Close your eyes and relax', 'Imagine a peaceful place you love', 'Notice all the details: sights, sounds, smells', 'Feel the peace and calm wash over you', 'Take this feeling with you as you return'],
      },
      {
        id: '10',
        title: '5-4-3-2-1 Grounding Technique',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 5,
        description: 'A quick grounding exercise to help you stay present during anxiety or stress.',
        instructions: ['Name 5 things you can see', 'Name 4 things you can touch', 'Name 3 things you can hear', 'Name 2 things you can smell', 'Name 1 thing you can taste'],
      },
      {
        id: '11',
        title: 'Sun Salutation (Surya Namaskar)',
        type: 'Yoga',
        difficulty: 'Intermediate',
        duration: 10,
        description: 'A classic yoga sequence that energizes the body and calms the mind.',
        instructions: ['Start in mountain pose', 'Raise arms overhead (hands together)', 'Fold forward (Uttanasana)', 'Half lift (Ardha Uttanasana)', 'Step back to plank pose', 'Lower to low plank', 'Upward dog', 'Downward dog', 'Step forward and repeat'],
      },
      {
        id: '12',
        title: 'Alternate Nostril Breathing',
        type: 'Breathing',
        difficulty: 'Intermediate',
        duration: 10,
        description: 'Balance your nervous system and calm your mind with this ancient technique.',
        instructions: ['Sit comfortably with spine straight', 'Use right thumb to close right nostril', 'Inhale through left nostril', 'Close left nostril with ring finger', 'Exhale through right nostril', 'Inhale through right nostril', 'Repeat the cycle for 5-10 minutes'],
      },
      {
        id: '13',
        title: 'Walking Meditation',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 15,
        description: 'Practice mindfulness while walking, bringing awareness to each step.',
        instructions: ['Walk slowly and deliberately', 'Focus on the sensation of your feet touching the ground', 'Notice your breath as you walk', 'If your mind wanders, gently return to your steps', 'Walk for 10-15 minutes'],
      },
      {
        id: '14',
        title: 'Sleep Meditation',
        type: 'Meditation',
        difficulty: 'Beginner',
        duration: 20,
        description: 'A guided meditation designed to help you fall asleep peacefully.',
        instructions: ['Lie in bed comfortably', 'Close your eyes and relax', 'Focus on your breathing', 'Release tension from each part of your body', 'Imagine descending into deeper relaxation', 'Allow sleep to come naturally'],
      },
      {
        id: '15',
        title: 'Morning Intention Setting',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 5,
        description: 'Start your day with purpose by setting a positive intention.',
        instructions: ['Sit quietly in the morning', 'Reflect on how you want to feel today', 'Set one clear intention for the day', 'Visualize yourself achieving it', 'Carry this intention with you throughout the day'],
      },
      {
        id: '16',
        title: 'Kundalini Breathing',
        type: 'Breathing',
        difficulty: 'Advanced',
        duration: 15,
        description: 'An energizing breathing technique that awakens your inner energy.',
        instructions: ['Sit with spine straight', 'Take rapid, forceful breaths through the nose', 'Breathe from the diaphragm', 'Continue for 2-3 minutes', 'Then take a deep breath and hold', 'Release and relax'],
      },
      {
        id: '17',
        title: 'Self-Compassion Break',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 10,
        description: 'Practice self-compassion when you\'re experiencing difficulty.',
        instructions: ['Acknowledge your suffering: "This is a moment of suffering"', 'Remember common humanity: "Suffering is part of life"', 'Offer yourself kindness: "May I be kind to myself"', 'Place hands over heart and feel the warmth', 'Take deep breaths and continue'],
      },
      {
        id: '18',
        title: 'Tai Chi Flow',
        type: 'Movement',
        difficulty: 'Intermediate',
        duration: 20,
        description: 'Gentle flowing movements to balance energy and calm the mind.',
        instructions: ['Stand with feet shoulder-width apart', 'Begin with slow, circular arm movements', 'Shift weight from one leg to the other', 'Keep movements smooth and continuous', 'Focus on your breath and flow', 'Continue for 15-20 minutes'],
      },
      {
        id: '19',
        title: 'Breath of Fire',
        type: 'Breathing',
        difficulty: 'Advanced',
        duration: 5,
        description: 'A powerful breathing technique to increase energy and mental clarity.',
        instructions: ['Sit with spine straight', 'Breathe rapidly through the nose', 'Keep breaths equal in length', 'Focus on the navel pumping', 'Continue for 30 seconds to 2 minutes', 'Follow with deep, slow breaths'],
      },
      {
        id: '20',
        title: 'Mindful Eating',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 15,
        description: 'Eat with full awareness, savoring each bite and nourishing your body.',
        instructions: ['Before eating, take 3 deep breaths', 'Observe your food: colors, textures, smells', 'Take small bites', 'Chew slowly and thoroughly', 'Notice flavors and sensations', 'Express gratitude for your meal'],
      },
      {
        id: '21',
        title: 'Metta Meditation',
        type: 'Meditation',
        difficulty: 'Intermediate',
        duration: 20,
        description: 'Practice loving-kindness meditation to develop compassion.',
        instructions: ['Sit comfortably and close your eyes', 'Direct loving-kindness to yourself', 'Repeat: "May I be happy, peaceful, and free from suffering"', 'Extend to a loved one', 'Then to a neutral person', 'Finally to all beings'],
      },
      {
        id: '22',
        title: 'Chair Yoga',
        type: 'Yoga',
        difficulty: 'Beginner',
        duration: 15,
        description: 'Yoga poses modified for a chair, perfect for office or limited mobility.',
        instructions: ['Sit tall in your chair', 'Perform seated twists', 'Reach arms overhead and side stretches', 'Seated forward fold', 'Ankle circles and leg lifts', 'Finish with deep breathing'],
      },
      {
        id: '23',
        title: 'Nature Connection',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 20,
        description: 'Connect with nature to reduce stress and improve well-being.',
        instructions: ['Go outside or sit near a window', 'Notice the natural world around you', 'Observe plants, trees, sky, or water', 'Take deep breaths of fresh air', 'Feel connected to the natural world', 'Express gratitude for nature'],
      },
      {
        id: '24',
        title: 'Chakra Balancing',
        type: 'Meditation',
        difficulty: 'Advanced',
        duration: 25,
        description: 'Meditation to balance and align your energy centers.',
        instructions: ['Sit or lie comfortably', 'Visualize each chakra from root to crown', 'Focus on each energy center', 'Imagine each chakra glowing with its color', 'Feel energy flowing freely', 'Finish with all chakras balanced'],
      },
      {
        id: '25',
        title: 'Stretching Routine',
        type: 'Relaxation',
        difficulty: 'Beginner',
        duration: 10,
        description: 'Gentle stretching to release tension and improve flexibility.',
        instructions: ['Start with neck rolls (slow circles)', 'Shoulder shrugs and rolls', 'Arm stretches (cross-body, overhead)', 'Gentle spinal twists', 'Forward fold (standing or seated)', 'Hip circles and leg stretches'],
      },
      {
        id: '26',
        title: 'Ice Bath Preparation',
        type: 'Breathing',
        difficulty: 'Advanced',
        duration: 5,
        description: 'Breathing techniques to prepare for and endure cold exposure.',
        instructions: ['Take 30 deep, rapid breaths', 'Exhale completely on the last breath', 'Hold breath for as long as comfortable', 'Take a deep breath in and hold for 15 seconds', 'Release and breathe normally', 'This builds mental resilience'],
      },
      {
        id: '27',
        title: 'Evening Reflection',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 10,
        description: 'Reflect on your day with gratitude and self-compassion.',
        instructions: ['Find a quiet space in the evening', 'Review three things that went well today', 'Acknowledge one challenge and what you learned', 'Express gratitude for the day', 'Set a positive intention for tomorrow', 'End with deep, calming breaths'],
      },
      {
        id: '28',
        title: 'Vinyasa Flow',
        type: 'Yoga',
        difficulty: 'Advanced',
        duration: 30,
        description: 'A dynamic yoga flow that builds strength and flexibility.',
        instructions: ['Start in mountain pose', 'Flow through sun salutation A', 'Add warrior poses I, II, and III', 'Include triangle pose and extended side angle', 'Flow through chaturanga and upward dog', 'Return to downward dog and repeat flow'],
      },
      {
        id: '29',
        title: 'Square Breathing',
        type: 'Breathing',
        difficulty: 'Beginner',
        duration: 5,
        description: 'A simple square pattern breathing exercise for stress relief.',
        instructions: ['Inhale for 4 counts', 'Hold for 4 counts', 'Exhale for 4 counts', 'Hold empty for 4 counts', 'Visualize tracing a square with each cycle', 'Repeat for 5 minutes'],
      },
      {
        id: '30',
        title: 'Mindful Listening',
        type: 'Mindfulness',
        difficulty: 'Beginner',
        duration: 10,
        description: 'Practice deep listening to sounds around you for presence.',
        instructions: ['Sit comfortably and close your eyes', 'Focus on sounds you can hear', 'Notice sounds near and far', 'Don\'t label or judge the sounds', 'Simply observe with curiosity', 'Return to breathing if distracted'],
      },
    ];
    
    return new Promise((resolve) => {
      setTimeout(() => {
        let filtered = exercises;
        if (filters.type) {
          filtered = filtered.filter(e => e.type === filters.type);
        }
        if (filters.difficulty) {
          filtered = filtered.filter(e => e.difficulty === filters.difficulty);
        }
        resolve({ data: filtered });
      }, 300);
    });
  },
};

export const reminderService = {
  getReminders: async () => {
    try {
      const response = await api.get('/reminders');
      return {
        data: normalizeId(response.data.data || [])
      };
    } catch (error) {
      throw error;
    }
  },
  
  createReminder: async (reminder) => {
    try {
      const response = await api.post('/reminders', reminder);
      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('remindersUpdated'));
      return {
        data: normalizeId(response.data.data)
      };
    } catch (error) {
      throw error;
    }
  },
  
  updateReminder: async (id, updates) => {
    try {
      const response = await api.put(`/reminders/${id}`, updates);
      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('remindersUpdated'));
      return {
        data: normalizeId(response.data.data)
      };
    } catch (error) {
      throw error;
    }
  },
  
  deleteReminder: async (id) => {
    try {
      await api.delete(`/reminders/${id}`);
      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('remindersUpdated'));
      return { data: { success: true } };
    } catch (error) {
      throw error;
    }
  },
};

// Get or create session ID for tracking active participants
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('mindmingle_session_id');
  if (!sessionId) {
    sessionId = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem('mindmingle_session_id', sessionId);
  }
  return sessionId;
};

export const communityService = {
  getTopics: async () => {
    try {
      const response = await api.get('/community/topics');
      return {
        data: normalizeId(response.data.data || [])
      };
    } catch (error) {
      throw error;
    }
  },
  
  createTopic: async (title, description) => {
    try {
      const response = await api.post('/community/topics', {
        title,
        description
      });
      return {
        data: normalizeId(response.data.data)
      };
    } catch (error) {
      throw error;
    }
  },
  
  joinTopic: async (topicId) => {
    try {
      // Send session ID in header
      await api.post(`/community/topics/${topicId}/join`, {}, {
        headers: {
          'X-Session-Id': getSessionId()
        }
      });
    } catch (error) {
      // Silent fail for join/leave operations
      console.error('Join topic error:', error);
    }
  },
  
  leaveTopic: async (topicId) => {
    try {
      await api.post(`/community/topics/${topicId}/leave`, {}, {
        headers: {
          'X-Session-Id': getSessionId()
        }
      });
    } catch (error) {
      // Silent fail for join/leave operations
      console.error('Leave topic error:', error);
    }
  },
  
  getMessages: async (topicId) => {
    try {
      // Mark user as active in this topic
      await communityService.joinTopic(topicId);
      
      const response = await api.get(`/community/topics/${topicId}/messages`, {
        headers: {
          'X-Session-Id': getSessionId()
        }
      });
      return {
        data: normalizeId(response.data.data || [])
      };
    } catch (error) {
      throw error;
    }
  },
  
  sendMessage: async (topicId, message) => {
    try {
      const response = await api.post(`/community/topics/${topicId}/messages`, {
        message
      }, {
        headers: {
          'X-Session-Id': getSessionId()
        }
      });
      return {
        data: normalizeId(response.data.data)
      };
    } catch (error) {
      throw error;
    }
  },
};

export default api;

