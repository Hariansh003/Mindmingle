import React, { useEffect, useState } from 'react';
import { moodService } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/ToastContainer';

const MoodTracker = () => {
  const [moods, setMoods] = useState([]);
  const [selectedMood, setSelectedMood] = useState(3);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [loading, setLoading] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    loadMoods();
    
    // Listen for mood updates from other components
    const handleMoodsUpdated = () => {
      loadMoods();
    };
    
    window.addEventListener('moodsUpdated', handleMoodsUpdated);
    
    return () => {
      window.removeEventListener('moodsUpdated', handleMoodsUpdated);
    };
  }, []);

  const loadMoods = async () => {
    try {
      const response = await moodService.getMoods();
      setMoods(response.data || []);
    } catch (error) {
      showToast('Failed to load mood history', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dateTime = new Date(`${date}T${time}`).toISOString();
      const response = await moodService.createMood(selectedMood, note, dateTime);
      const newMood = response.data;
      
      // Update local state immediately for better UX
      setMoods(prev => [newMood, ...prev].sort((a, b) => new Date(b.date) - new Date(a.date)));
      
      showToast('Mood logged successfully!', 'success');
      setNote('');
      setSelectedMood(3); // Reset to default
      
      // Also reload to ensure consistency
      setTimeout(() => loadMoods(), 100);
    } catch (error) {
      showToast('Failed to log mood', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMood = async (id) => {
    if (window.confirm('Are you sure you want to delete this mood entry?')) {
      try {
        await moodService.deleteMood(id);
        // Update local state immediately
        setMoods(prev => prev.filter(m => m.id !== id));
        showToast('Mood deleted successfully!', 'success');
        // Also reload to ensure consistency
        setTimeout(() => loadMoods(), 100);
      } catch (error) {
        showToast('Failed to delete mood', 'error');
      }
    }
  };

  const getMoodEmoji = (mood) => {
    const emojis = ['😢', '😔', '😐', '🙂', '😊'];
    return emojis[mood - 1] || '😐';
  };

  const getMoodLabel = (mood) => {
    const labels = ['Very Low', 'Low', 'Neutral', 'Good', 'Excellent'];
    return labels[mood - 1] || 'Neutral';
  };

  const moodEmojis = [1, 2, 3, 4, 5];

  // Prepare data for simple chart - show last 7 moods, sorted by date (oldest to newest for display)
  const recentMoods = [...moods]
    .slice(0, 7)
    .reverse() // Reverse to show oldest to newest left to right
    .filter(mood => mood && mood.mood); // Filter out any invalid moods

  return (
    <>
      <Navbar />
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="d-flex">
        <Sidebar />
        <div className="main-content flex-grow-1">
          <div className="row">
            {/* Log Mood Form */}
            <div className="col-lg-5 mb-4">
              <div className="card">
                <div className="card-header">
                  <h3 className="mb-0">Log Your Mood</h3>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label className="form-label">Select Mood Level (1-5)</label>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        {moodEmojis.map((mood) => (
                          <button
                            key={mood}
                            type="button"
                            className={`btn btn-link mood-emoji ${selectedMood === mood ? 'selected' : ''}`}
                            onClick={() => setSelectedMood(mood)}
                            style={{ fontSize: '3rem', padding: '0.5rem' }}
                            aria-label={`Select mood level ${mood}`}
                          >
                            {getMoodEmoji(mood)}
                          </button>
                        ))}
                      </div>
                      <p className="text-center text-muted">
                        {getMoodLabel(selectedMood)}
                      </p>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="notes" className="form-label">Notes</label>
                      <textarea
                        className="form-control"
                        id="notes"
                        rows="4"
                        placeholder="What's on your mind today?"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      ></textarea>
                    </div>

                    <div className="row mb-3">
                      <div className="col-6">
                        <label htmlFor="date" className="form-label">Date</label>
                        <input
                          type="date"
                          className="form-control"
                          id="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label htmlFor="time" className="form-label">Time</label>
                        <input
                          type="time"
                          className="form-control"
                          id="time"
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary w-100"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Saving...
                        </>
                      ) : (
                        'Save Mood'
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Mood Trends */}
            <div className="col-lg-7">
              <div className="card mb-4" style={{ border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <div style={{ padding: '24px 24px 16px 24px', borderBottom: '1px solid #f0f0f0' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#333' }}>Mood Trends Over Time</h3>
                </div>
                <div style={{ padding: '24px', background: '#fafafa' }}>
                  {moods.length === 0 ? (
                    <div className="text-center" style={{ padding: '60px 20px' }}>
                      <p style={{ color: '#999', fontSize: '14px', margin: 0 }}>No moods tracked yet. Start recording your moods to see trends!</p>
                    </div>
                  ) : (
                    <div style={{ background: '#fff', borderRadius: '8px', padding: '24px', height: '320px', position: 'relative' }}>
                      {recentMoods.length > 0 ? (
                        <>
                          {/* Chart Container */}
                          <div style={{ display: 'flex', height: '100%', gap: '16px' }}>
                            {/* Y-Axis */}
                            <div style={{ 
                              display: 'flex', 
                              flexDirection: 'column', 
                              justifyContent: 'space-between',
                              width: '30px',
                              paddingTop: '8px',
                              paddingBottom: '32px'
                            }}>
                              {[5, 4, 3, 2, 1].map((level) => (
                                <span 
                                  key={level}
                                  style={{ 
                                    fontSize: '12px',
                                    color: '#888',
                                    fontWeight: 500,
                                    lineHeight: '1'
                                  }}
                                >
                                  {level}
                                </span>
                              ))}
                            </div>

                            {/* Chart Area */}
                            <div style={{ flex: 1, position: 'relative', paddingBottom: '32px' }}>
                              <svg 
                                width="100%" 
                                height="100%" 
                                viewBox="0 0 800 240"
                                preserveAspectRatio="none"
                                style={{ overflow: 'visible' }}
                              >
                                <defs>
                                  <linearGradient id="moodGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#6FCF97" stopOpacity="0.3" />
                                    <stop offset="100%" stopColor="#6FCF97" stopOpacity="0.05" />
                                  </linearGradient>
                                </defs>

                                {/* Grid Lines */}
                                {[1, 2, 3, 4, 5].map((level) => {
                                  const yPos = 220 - ((level - 1) / 4) * 200;
                                  return (
                                    <line
                                      key={level}
                                      x1="40"
                                      y1={yPos}
                                      x2="760"
                                      y2={yPos}
                                      stroke="#e5e5e5"
                                      strokeWidth="1"
                                    />
                                  );
                                })}

                                {/* Area under line (gradient fill) */}
                                {recentMoods.length > 0 && (() => {
                                  const points = recentMoods
                                    .map((mood, index) => {
                                      if (!mood || !mood.mood) return null;
                                      const xPos = 40 + (index / Math.max(recentMoods.length - 1, 1)) * 720;
                                      const yPos = 220 - (((mood.mood - 1) / 4) * 200);
                                      return `${xPos},${yPos}`;
                                    })
                                    .filter(Boolean);
                                  
                                  if (points.length > 0) {
                                    const firstX = points[0].split(',')[0];
                                    const lastX = points[points.length - 1].split(',')[0];
                                    return (
                                      <polygon
                                        points={`${firstX},220 ${points.join(' ')} ${lastX},220`}
                                        fill="url(#moodGradient)"
                                        opacity="0.6"
                                      />
                                    );
                                  }
                                  return null;
                                })()}

                                {/* Main Line */}
                                <polyline
                                  fill="none"
                                  stroke="#6FCF97"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  points={recentMoods.map((mood, index) => {
                                    if (!mood || !mood.mood) return null;
                                    const xPos = 40 + (index / Math.max(recentMoods.length - 1, 1)) * 720;
                                    const yPos = 220 - (((mood.mood - 1) / 4) * 200);
                                    return `${xPos},${yPos}`;
                                  }).filter(Boolean).join(' ')}
                                />

                                {/* Data Points */}
                                {recentMoods.map((mood, index) => {
                                  if (!mood || !mood.mood) return null;
                                  const xPos = 40 + (index / Math.max(recentMoods.length - 1, 1)) * 720;
                                  const yPos = 220 - (((mood.mood - 1) / 4) * 200);
                                  
                                  return (
                                    <g key={mood.id || index}>
                                      {/* Glow Effect */}
                                      <circle
                                        cx={xPos}
                                        cy={yPos}
                                        r="12"
                                        fill="rgba(111, 207, 151, 0.2)"
                                      />
                                      <circle
                                        cx={xPos}
                                        cy={yPos}
                                        r="8"
                                        fill="rgba(111, 207, 151, 0.3)"
                                      />
                                      {/* Main Point */}
                                      <circle
                                        cx={xPos}
                                        cy={yPos}
                                        r="5"
                                        fill="#6FCF97"
                                        stroke="#fff"
                                        strokeWidth="2.5"
                                      />
                                      <circle
                                        cx={xPos}
                                        cy={yPos}
                                        r="2"
                                        fill="#fff"
                                      />
                                      <title>{`Mood: ${mood.mood}/5 - ${new Date(mood.date).toLocaleDateString()}`}</title>
                                    </g>
                                  );
                                })}
                              </svg>

                              {/* X-Axis Labels */}
                              <div style={{ 
                                position: 'absolute', 
                                bottom: 0, 
                                left: 0, 
                                right: 0, 
                                height: '32px'
                              }}>
                                {recentMoods.map((mood, index) => {
                                  if (!mood) return null;
                                  const date = new Date(mood.date);
                                  const isValidDate = !isNaN(date.getTime());
                                  const percentPosition = (index / Math.max(recentMoods.length - 1, 1)) * 100;
                                  return (
                                    <div 
                                      key={mood.id || index}
                                      style={{ 
                                        position: 'absolute',
                                        left: `${percentPosition}%`,
                                        transform: 'translateX(-50%)',
                                        fontSize: '11px',
                                        color: '#888',
                                        fontWeight: 500,
                                        whiteSpace: 'nowrap',
                                        bottom: '4px'
                                      }}
                                    >
                                      {isValidDate 
                                        ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                        : 'Today'
                                      }
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-center" style={{ padding: '60px 20px' }}>
                          <p style={{ color: '#999', fontSize: '14px', margin: 0 }}>No mood data available for chart.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Moods List */}
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0">Recent Moods</h5>
                </div>
                <div className="card-body">
                  {moods.length === 0 ? (
                    <p className="text-muted">No moods logged yet.</p>
                  ) : (
                    <div>
                      {moods.slice(0, 5).map((mood) => {
                        const date = new Date(mood.date);
                        return (
                          <div key={mood.id} className="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom">
                            <div className="d-flex align-items-center flex-grow-1">
                              <div style={{ fontSize: '2rem', marginRight: '1rem' }}>
                                {getMoodEmoji(mood.mood)}
                              </div>
                              <div className="flex-grow-1">
                                <strong>{getMoodLabel(mood.mood)}</strong>
                                {mood.note && <p className="text-muted small mb-0">{mood.note}</p>}
                                <small className="text-muted">
                                  {date.toLocaleDateString()} at {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                </small>
                              </div>
                            </div>
                            <button
                              className="btn btn-link text-danger btn-sm"
                              onClick={() => handleDeleteMood(mood.id)}
                              aria-label="Delete mood"
                            >
                              🗑️
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MoodTracker;

