import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { exerciseService } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/ToastContainer';

const ExerciseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isStarted, setIsStarted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    loadExercise();
  }, [id]);

  const loadExercise = async () => {
    try {
      const response = await exerciseService.getExercises();
      const exercises = response.data || [];
      const found = exercises.find((e) => e.id === id);
      if (found) {
        setExercise(found);
      } else {
        showToast('Exercise not found', 'error');
        navigate('/exercises');
      }
    } catch (error) {
      showToast('Failed to load exercise', 'error');
      navigate('/exercises');
    } finally {
      setLoading(false);
    }
  };

  const handleStart = () => {
    setIsStarted(true);
    setCurrentStep(0);
  };

  const handleNext = () => {
    if (currentStep < exercise.instructions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    showToast('Exercise completed! Great job!', 'success');
    setTimeout(() => {
      navigate('/exercises');
    }, 1500);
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

  if (!exercise) {
    return null;
  }

  return (
    <>
      <Navbar />
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="d-flex">
        <Sidebar />
        <div className="main-content flex-grow-1">
          {!isStarted ? (
            <>
              <button className="btn btn-link mb-3" onClick={() => navigate('/exercises')}>
                ← Back to Exercises
              </button>
              <div className="card">
                <div className="card-body">
                  <h1 className="page-title">{exercise.title}</h1>
                  <div className="mb-3">
                    <span className={`difficulty-badge difficulty-${exercise.difficulty.toLowerCase()} me-2`}>
                      {exercise.difficulty}
                    </span>
                    <span className="text-muted">⏱️ {exercise.duration} minutes</span>
                  </div>
                  <p className="lead">{exercise.description}</p>
                  <h4 className="mt-4">Instructions</h4>
                  <ol>
                    {exercise.instructions.map((instruction, index) => (
                      <li key={index} className="mb-2">{instruction}</li>
                    ))}
                  </ol>
                  <div className="mt-4">
                    <button className="btn btn-primary btn-lg" onClick={handleStart}>
                      Start Exercise
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="card">
              <div className="card-body text-center py-5">
                <div className="mb-4" style={{ fontSize: '4rem' }}>
                  {currentStep === 0 ? '🧘' : currentStep === exercise.instructions.length - 1 ? '✨' : '🌿'}
                </div>
                <h2 className="mb-4">{exercise.instructions[currentStep]}</h2>
                <div className="progress mb-4" style={{ height: '10px' }}>
                  <div
                    className="progress-bar"
                    role="progressbar"
                    style={{
                      width: `${((currentStep + 1) / exercise.instructions.length) * 100}%`,
                      backgroundColor: '#6FCF97',
                    }}
                  ></div>
                </div>
                <p className="text-muted mb-4">
                  Step {currentStep + 1} of {exercise.instructions.length}
                </p>
                <div className="d-flex justify-content-center gap-3">
                  {currentStep > 0 && (
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => setCurrentStep(currentStep - 1)}
                    >
                      Previous
                    </button>
                  )}
                  <button className="btn btn-primary" onClick={handleNext}>
                    {currentStep === exercise.instructions.length - 1 ? 'Complete' : 'Next'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ExerciseDetail;

