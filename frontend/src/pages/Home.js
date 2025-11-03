import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Home = () => {
  return (
    <>
      <Navbar />
      <div style={{ minHeight: 'calc(100vh - 80px)' }}>
        {/* Hero Section */}
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-4">Find Your Calm: A Journey to Mental Well-being</h1>
              <p className="lead mb-4">
                Mindmingle offers a holistic approach to managing stress, tracking moods, and connecting with a supportive community. Start your path to a happier, healthier mind today.
              </p>
              <div className="d-flex gap-3">
                <Link to="/signup" className="btn btn-primary btn-lg">
                  Join Now
                </Link>
                <Link to="/features" className="btn btn-outline-primary btn-lg">
                  Explore Features
                </Link>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="text-center">
                <div style={{ 
                  width: '100%', 
                  height: '400px', 
                  background: 'linear-gradient(135deg, #6FCF97 0%, #56CC9D 100%)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '4rem'
                }}>
                  🧘
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="bg-light py-5">
          <div className="container">
            <h2 className="text-center mb-5">Our Core Features for Your Well-being</h2>
            <div className="row g-4">
              <div className="col-md-6 col-lg-3">
                <div className="card h-100">
                  <div className="card-body text-center">
                    <div className="mb-3" style={{ fontSize: '3rem' }}>📊</div>
                    <h5 className="card-title">Personalized Mood Tracking</h5>
                    <p className="card-text text-muted">Track your emotional patterns and gain insights into your mental well-being.</p>
                  </div>
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="card h-100">
                  <div className="card-body text-center">
                    <div className="mb-3" style={{ fontSize: '3rem' }}>❤️</div>
                    <h5 className="card-title">Guided Mindfulness Exercises</h5>
                    <p className="card-text text-muted">Access a library of exercises designed to help you relax and refocus.</p>
                  </div>
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="card h-100">
                  <div className="card-body text-center">
                    <div className="mb-3" style={{ fontSize: '3rem' }}>👥</div>
                    <h5 className="card-title">Anonymous Peer Support</h5>
                    <p className="card-text text-muted">Connect with others in a safe, anonymous community space.</p>
                  </div>
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <div className="card h-100">
                  <div className="card-body text-center">
                    <div className="mb-3" style={{ fontSize: '3rem' }}>🔔</div>
                    <h5 className="card-title">Smart Reminders & Goals</h5>
                    <p className="card-text text-muted">Set reminders for exercises and track your wellness goals.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white py-4 border-top">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <small className="text-muted">© 2025 Mindmingle. All rights reserved.</small>
            </div>
            <div className="col-md-6 text-md-end">
              <Link to="/privacy" className="text-muted text-decoration-none me-3">Privacy Policy</Link>
              <Link to="/terms" className="text-muted text-decoration-none me-3">Terms of Service</Link>
              <Link to="/contact" className="text-muted text-decoration-none">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Home;

