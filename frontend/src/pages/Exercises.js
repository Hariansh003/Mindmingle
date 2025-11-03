import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { exerciseService } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/ToastContainer';

const Exercises = () => {
  const [exercises, setExercises] = useState([]);
  const [filteredExercises, setFilteredExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    type: 'All Types',
    difficulty: 'All Difficulties',
    duration: 'All Durations',
  });
  const { toasts, showToast, removeToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    filterExercises();
  }, [exercises, filters]);

  const loadExercises = async () => {
    try {
      const response = await exerciseService.getExercises();
      setExercises(response.data || []);
    } catch (error) {
      showToast('Failed to load exercises', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterExercises = () => {
    let filtered = [...exercises];

    if (filters.search) {
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(filters.search.toLowerCase()) ||
          e.description.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.type !== 'All Types') {
      filtered = filtered.filter((e) => e.type === filters.type);
    }

    if (filters.difficulty !== 'All Difficulties') {
      filtered = filtered.filter((e) => e.difficulty === filters.difficulty);
    }

    if (filters.duration !== 'All Durations') {
      const durationMap = {
        '0-10': (d) => d <= 10,
        '10-20': (d) => d > 10 && d <= 20,
        '20+': (d) => d > 20,
      };
      const durationFilter = Object.keys(durationMap).find((key) =>
        filters.duration.includes(key)
      );
      if (durationFilter) {
        filtered = filtered.filter((e) => durationMap[durationFilter](e.duration));
      }
    }

    setFilteredExercises(filtered);
  };

  const handleStartExercise = (exerciseId) => {
    navigate(`/exercises/${exerciseId}`);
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
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="d-flex">
        <Sidebar />
        <div className="main-content flex-grow-1">
          <div className="row">
            {/* Filters Sidebar */}
            <div className="col-md-3 mb-4">
              <div className="card">
                <div className="card-header">
                  <h5 className="mb-0">🔍 Filters</h5>
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search exercises..."
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Exercise Type</label>
                    <select
                      className="form-select"
                      value={filters.type}
                      onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    >
                      <option>All Types</option>
                      <option>Mindfulness</option>
                      <option>Breathing</option>
                      <option>Meditation</option>
                      <option>Relaxation</option>
                      <option>Yoga</option>
                      <option>Movement</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Difficulty</label>
                    <select
                      className="form-select"
                      value={filters.difficulty}
                      onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                    >
                      <option>All Difficulties</option>
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Duration (minutes)</label>
                    <input
                      type="range"
                      className="form-range"
                      min="0"
                      max="60"
                      value={filters.duration === 'All Durations' ? 30 : filters.duration}
                      onChange={(e) => setFilters({ ...filters, duration: e.target.value })}
                    />
                    <div className="d-flex justify-content-between">
                      <small>0 min</small>
                      <small>60 min</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Exercises Grid */}
            <div className="col-md-9">
              <h1 className="page-title mb-4">Discover Exercises</h1>
              <div className="row">
                {filteredExercises.length === 0 ? (
                  <div className="col-12">
                    <div className="card">
                      <div className="card-body text-center py-5">
                        <p className="text-muted">No exercises found. Try adjusting your filters.</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  filteredExercises.map((exercise) => (
                    <div key={exercise.id} className="col-md-6 mb-4">
                      <div className="card exercise-card h-100">
                        <div className="card-body">
                          <h5 className="card-title">{exercise.title}</h5>
                          <p className="text-muted small mb-2">
                            ⏱️ {exercise.duration} min
                          </p>
                          <span className={`difficulty-badge difficulty-${exercise.difficulty.toLowerCase()} mb-2`}>
                            {exercise.difficulty}
                          </span>
                          <p className="card-text mt-2">{exercise.description}</p>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleStartExercise(exercise.id)}
                            style={{ float: 'right' }}
                          >
                            ▶️ Start
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Exercises;

