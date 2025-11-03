import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { moodService, reminderService, exerciseService } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    currentMood: null,
    upcomingReminder: null,
    recentExercises: [],
  });
  const [allExercises, setAllExercises] = useState([]);
  const [filteredExercises, setFilteredExercises] = useState([]);
  const [filters, setFilters] = useState({
    type: 'All Types',
    difficulty: 'All Difficulties',
    duration: 'All Durations',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    
    // Reload data when window regains focus (user comes back to tab)
    const handleFocus = () => {
      loadDashboardData();
    };
    
    window.addEventListener('focus', handleFocus);
    
    // Also listen for storage changes (for cross-tab updates)
    const handleStorageChange = (e) => {
      if (e.key === 'mindmingle_reminders' || e.key === 'mindmingle_moods') {
        loadDashboardData();
      }
    };
    
    // Listen for custom event (same-tab updates)
    const handleRemindersUpdated = () => {
      loadDashboardData();
    };
    
    const handleMoodsUpdated = () => {
      loadDashboardData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('remindersUpdated', handleRemindersUpdated);
    window.addEventListener('moodsUpdated', handleMoodsUpdated);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('remindersUpdated', handleRemindersUpdated);
      window.removeEventListener('moodsUpdated', handleMoodsUpdated);
    };
  }, []);

  const loadDashboardData = async () => {
    try {
      // Fetch recent moods
      const moodsRes = await moodService.getMoods();
      const moods = moodsRes.data || [];
      const currentMood = moods.length > 0 ? moods[0] : null;

      // Fetch reminders and find the nearest upcoming one
      const remindersRes = await reminderService.getReminders();
      const reminders = remindersRes.data || [];
      const activeReminders = reminders.filter(r => r.active);
      
      // Find the nearest upcoming reminder based on time
      let upcomingReminder = null;
      if (activeReminders.length > 0) {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes(); // Current time in minutes
        
        // Sort by time and find the next one
        upcomingReminder = activeReminders
          .map(r => {
            const [hours, minutes] = r.time.split(':').map(Number);
            const reminderTime = hours * 60 + minutes;
            return { ...r, timeMinutes: reminderTime };
          })
          .sort((a, b) => {
            // Prioritize reminders that haven't passed today
            const aToday = a.timeMinutes >= currentTime;
            const bToday = b.timeMinutes >= currentTime;
            if (aToday && !bToday) return -1;
            if (!aToday && bToday) return 1;
            return a.timeMinutes - b.timeMinutes;
          })[0];
        
        // Remove the timeMinutes property we added
        if (upcomingReminder) {
          delete upcomingReminder.timeMinutes;
        }
      }

      // Fetch all exercises
      const exercisesRes = await exerciseService.getExercises();
      const exercises = exercisesRes.data || [];
      const recentExercises = exercises.slice(0, 3);

      setAllExercises(exercises);
      setFilteredExercises(exercises);
      setStats({ currentMood, upcomingReminder, recentExercises });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMoodEmoji = (mood) => {
    const emojis = ['😢', '😔', '😐', '🙂', '😊'];
    return emojis[mood - 1] || '😐';
  };

  const getMoodText = (mood) => {
    const texts = ['Very Low', 'Low', 'Neutral', 'Good', 'Excellent'];
    return texts[mood - 1] || 'Neutral';
  };

  // Filter exercises based on selected filters
  useEffect(() => {
    let filtered = [...allExercises];

    // Filter by type
    if (filters.type !== 'All Types') {
      filtered = filtered.filter(ex => ex.type === filters.type);
    }

    // Filter by difficulty
    if (filters.difficulty !== 'All Difficulties') {
      filtered = filtered.filter(ex => ex.difficulty === filters.difficulty);
    }

    // Filter by duration
    if (filters.duration !== 'All Durations') {
      if (filters.duration === '5 min') {
        filtered = filtered.filter(ex => ex.duration <= 5);
      } else if (filters.duration === '10 min') {
        filtered = filtered.filter(ex => ex.duration > 5 && ex.duration <= 10);
      } else if (filters.duration === '15+ min') {
        filtered = filtered.filter(ex => ex.duration > 10);
      }
    }

    setFilteredExercises(filtered);
  }, [filters, allExercises]);

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="d-flex">
          <Sidebar />
          <div className="main-content flex-grow-1">
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="d-flex">
        <Sidebar />
        <div className="main-content flex-grow-1">
          <h1 className="page-title">
            Good morning, {user?.name || 'User'}!
          </h1>
          <p className="page-subtitle">Here's an overview of your wellness journey today.</p>

          {/* Stats Cards */}
          <div className="row mb-4">
            <div className="col-md-4">
              <div className="stats-card">
                <h3>{stats.currentMood ? getMoodEmoji(stats.currentMood.mood) : '😐'}</h3>
                <p className="mb-2">
                  {stats.currentMood ? `Feeling ${getMoodText(stats.currentMood.mood)}!` : 'No mood logged today'}
                </p>
                <p className="small">Reflect on your emotions and log your feelings.</p>
                <Link to="/mood-tracker" className="btn btn-light btn-sm mt-2">
                  Log Mood
                </Link>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">🔔 Upcoming Reminder</h5>
                  {stats.upcomingReminder ? (
                    <>
                      <p className="card-text">{stats.upcomingReminder.title}</p>
                      <p className="text-muted small">Scheduled for {stats.upcomingReminder.time} today.</p>
                      <Link to="/reminders" className="btn btn-outline-primary btn-sm">
                        View Reminders
                      </Link>
                    </>
                  ) : (
                    <>
                      <p className="card-text text-muted">No upcoming reminders</p>
                      <Link to="/reminders" className="btn btn-outline-primary btn-sm">
                        Create Reminder
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">🌿 Quick Mindfulness Exercise</h5>
                  <p className="card-text">5-Minute Focus Breath</p>
                  <p className="text-muted small">A brief exercise to recenter yourself.</p>
                  <Link to="/exercises" className="btn btn-primary btn-sm">
                    Start
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Explore Exercises */}
          <div className="mb-4">
            <h2 className="page-title">Explore Exercises</h2>
            <div className="row mb-3">
              <div className="col-md-4 mb-2">
                <select 
                  className="form-select"
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                >
                  <option value="All Types">Type: All Types</option>
                  <option value="Mindfulness">Mindfulness</option>
                  <option value="Breathing">Breathing</option>
                  <option value="Meditation">Meditation</option>
                  <option value="Relaxation">Relaxation</option>
                  <option value="Yoga">Yoga</option>
                  <option value="Movement">Movement</option>
                </select>
              </div>
              <div className="col-md-4 mb-2">
                <select 
                  className="form-select"
                  value={filters.difficulty}
                  onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                >
                  <option value="All Difficulties">Difficulty: All Difficulties</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="col-md-4 mb-2">
                <select 
                  className="form-select"
                  value={filters.duration}
                  onChange={(e) => handleFilterChange('duration', e.target.value)}
                >
                  <option value="All Durations">Duration: All Durations</option>
                  <option value="5 min">5 min</option>
                  <option value="10 min">10 min</option>
                  <option value="15+ min">15+ min</option>
                </select>
              </div>
            </div>
            <div className="row">
              {filteredExercises.length === 0 ? (
                <div className="col-12">
                  <div className="card">
                    <div className="card-body text-center py-5">
                      <p className="text-muted">No exercises found matching your filters.</p>
                      <button 
                        className="btn btn-outline-primary btn-sm mt-2"
                        onClick={() => setFilters({ type: 'All Types', difficulty: 'All Difficulties', duration: 'All Durations' })}
                      >
                        Clear Filters
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                filteredExercises.slice(0, 4).map((exercise) => (
                  <div key={exercise.id} className="col-md-3 mb-3">
                    <div className="card exercise-card h-100">
                      <div className="card-body">
                        <h5 className="card-title">{exercise.title}</h5>
                        <p className="card-text text-muted">{exercise.description}</p>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="text-muted small">
                            ⏱️ {exercise.duration} min •{' '}
                            <span className={`difficulty-badge difficulty-${exercise.difficulty.toLowerCase()}`}>
                              {exercise.difficulty}
                            </span>
                          </span>
                          <Link to={`/exercises/${exercise.id}`} className="btn btn-outline-primary btn-sm">
                            View Exercise
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {filteredExercises.length > 0 && (
              <div className="text-center mt-3">
                <Link to="/exercises" className="btn btn-primary">
                  View All Exercises
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;

