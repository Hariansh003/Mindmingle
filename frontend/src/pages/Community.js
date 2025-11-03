import React, { useEffect, useState, useRef } from 'react';
import { communityService } from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/ToastContainer';

const Community = () => {
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [newTopic, setNewTopic] = useState({ title: '', description: '' });
  const { toasts, showToast, removeToast } = useToast();
  const isSendingRef = useRef(false);

  useEffect(() => {
    loadTopics();
  }, []);

  // Track the last loaded topic ID to prevent unnecessary reloads
  const lastLoadedTopicIdRef = useRef(null);
  
  useEffect(() => {
    if (selectedTopic && selectedTopic.id && selectedTopic.id !== lastLoadedTopicIdRef.current) {
      lastLoadedTopicIdRef.current = selectedTopic.id;
      loadMessages(selectedTopic.id);
    }
  }, [selectedTopic?.id]);

  // Separate effect for periodic refresh
  useEffect(() => {
    if (!selectedTopic?.id) return;
    
    const currentTopicId = selectedTopic.id;
    const interval = setInterval(() => {
      // Only refresh participant counts, don't change selection
      communityService.getTopics().then((response) => {
        const loadedTopics = response.data || [];
        setTopics(loadedTopics);
        
        // Update selected topic with fresh data only if still selected (using functional update)
        setSelectedTopic(prev => {
          if (prev?.id === currentTopicId) {
            const updatedTopic = loadedTopics.find(t => t.id === currentTopicId);
            return updatedTopic || prev;
          }
          return prev;
        });
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, [selectedTopic?.id]);

  const loadTopics = async (preserveSelection = false) => {
    try {
      const response = await communityService.getTopics();
      const loadedTopics = response.data || [];
      setTopics(loadedTopics);
      
      // Only set first topic if no topic is selected and not preserving selection
      if (!preserveSelection && !selectedTopic && loadedTopics.length > 0) {
        setSelectedTopic(loadedTopics[0]);
      } else if (preserveSelection && selectedTopic) {
        // Update the selected topic with fresh data while preserving selection
        const updatedTopic = loadedTopics.find(t => t.id === selectedTopic.id);
        if (updatedTopic) {
          setSelectedTopic(updatedTopic);
        }
      } else if (!selectedTopic && loadedTopics.length > 0) {
        setSelectedTopic(loadedTopics[0]);
      }
    } catch (error) {
      showToast('Failed to load topics', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (topicId, skipIfSending = true) => {
    try {
      // Only load messages if not currently sending (to avoid overwriting just-sent messages)
      if (skipIfSending && isSendingRef.current) return;
      
      const response = await communityService.getMessages(topicId);
      setMessages(response.data || []);
      // Just update topics list, don't update selectedTopic to avoid loops
      communityService.getTopics().then((response) => {
        const loadedTopics = response.data || [];
        setTopics(loadedTopics);
      });
    } catch (error) {
      showToast('Failed to load messages', 'error');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedTopic || isSendingRef.current) return;

    const messageText = newMessage.trim();
    setNewMessage(''); // Clear input immediately
    isSendingRef.current = true; // Prevent double submissions

    try {
      const response = await communityService.sendMessage(selectedTopic.id, messageText);
      // Add message to state immediately - this is the only place we add it
      setMessages(prevMessages => {
        // Check if message already exists to prevent duplicates
        const exists = prevMessages.some(msg => msg.id === response.data.id);
        if (exists) {
          return prevMessages;
        }
        return [...prevMessages, response.data];
      });
      
      // Refresh topics list only to update participant count
      // DO NOT update selectedTopic as it would trigger useEffect and reload messages
      communityService.getTopics().then((response) => {
        const loadedTopics = response.data || [];
        setTopics(loadedTopics);
      });
    } catch (error) {
      console.error('Send message error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send message';
      showToast(errorMessage, 'error');
      setNewMessage(messageText); // Restore message on error
    } finally {
      isSendingRef.current = false;
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    if (!newTopic.title.trim()) {
      showToast('Please enter a topic title', 'error');
      return;
    }

    try {
      const response = await communityService.createTopic(newTopic.title, newTopic.description || '');
      showToast('Topic created successfully!', 'success');
      setShowCreateModal(false);
      setNewTopic({ title: '', description: '' });
      loadTopics();
      // Select the new topic
      setTimeout(() => {
        setSelectedTopic(response.data);
      }, 100);
    } catch (error) {
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.error 
        || error.response?.data?.errors?.[0]?.msg 
        || error.message 
        || 'Failed to create topic';
      
      showToast(errorMessage, 'error');
    }
  };

  const handleSelectTopic = (topic) => {
    // Don't do anything if already selected
    if (selectedTopic && selectedTopic.id === topic.id) {
      return;
    }
    
    // Leave previous topic
    if (selectedTopic) {
      communityService.leaveTopic(selectedTopic.id);
    }
    
    // Join new topic first
    communityService.joinTopic(topic.id);
    
    // Reset ref to allow loading messages for the new topic
    lastLoadedTopicIdRef.current = null;
    
    // Set selected topic immediately - this will trigger loadMessages via useEffect
    setSelectedTopic(topic);
    
    // Refresh topics list in background without updating selectedTopic
    setTimeout(() => {
      communityService.getTopics().then((response) => {
        const loadedTopics = response.data || [];
        setTopics(loadedTopics);
      });
    }, 100);
  };

  const filteredTopics = topics.filter((topic) => {
    if (!topic) return false;
    const title = (topic.title || '').toLowerCase();
    const description = (topic.description || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return title.includes(query) || description.includes(query);
  });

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
            {/* Topics List */}
            <div className="col-md-4">
              <h2 className="page-title mb-3">Anonymous Peer Support</h2>
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                {filteredTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className={`card mb-2 ${selectedTopic?.id === topic.id ? 'border-primary' : ''}`}
                    style={{
                      cursor: 'pointer',
                      backgroundColor: selectedTopic?.id === topic.id ? 'rgba(111, 207, 151, 0.1)' : 'white',
                    }}
                    onClick={() => handleSelectTopic(topic)}
                  >
                    <div className="card-body">
                      <h6 className="card-title mb-1">{topic.title || 'Untitled Topic'}</h6>
                      <p className="card-text small text-muted mb-1">{topic.description || 'No description'}</p>
                      <small className="text-muted">{topic.participants || 0} active participants</small>
                    </div>
                  </div>
                ))}
              </div>
              <button 
                className="btn btn-primary w-100 mt-3"
                onClick={() => setShowCreateModal(true)}
              >
                ➕ Create New Topic
              </button>
            </div>

            {/* Chat Area */}
            <div className="col-md-8">
              {selectedTopic ? (
                <>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <h2 className="page-title mb-0">{selectedTopic.title || 'Untitled Topic'}</h2>
                      <small className="text-muted">
                        {topics.find(t => t.id === selectedTopic.id)?.participants || selectedTopic.participants || 0} active participants
                      </small>
                    </div>
                    <div>
                      <button 
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => setShowGuidelines(true)}
                      >
                        Guidelines
                      </button>
                    </div>
                  </div>

                  <div className="alert alert-info d-flex align-items-center" role="alert">
                    <span className="me-2">ℹ️</span>
                    <span>Mindmingle is a safe space. Please be respectful and supportive.</span>
                  </div>

                  <div className="chat-container">
                    {messages.length === 0 ? (
                      <div className="text-center py-5 text-muted">
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <div key={message.id} className="chat-message mb-3">
                          <div className="chat-message-header">
                            <strong>{message.alias}</strong>
                            <span className="text-muted ms-2">Anonymous</span>
                            <span className="text-muted ms-2">•</span>
                            <span className="text-muted ms-2">{message.timestamp}</span>
                          </div>
                          <div className="chat-message-body">{message.message}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={handleSendMessage}>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Type your message here..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                      />
                      <button className="btn btn-primary" type="submit">
                        📤 Send
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="text-center py-5">
                  <p className="text-muted">Select a topic to start chatting</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Topic Modal */}
      {showCreateModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create New Topic</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewTopic({ title: '', description: '' });
                  }}
                  aria-label="Close"
                ></button>
              </div>
              <form onSubmit={handleCreateTopic}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="topicTitle" className="form-label">Topic Title</label>
                    <input
                      type="text"
                      className="form-control"
                      id="topicTitle"
                      placeholder="e.g., Dealing with Work Stress"
                      value={newTopic.title}
                      onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="topicDescription" className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      id="topicDescription"
                      rows="3"
                      placeholder="Describe what this topic is about..."
                      value={newTopic.description}
                      onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })}
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowCreateModal(false);
                      setNewTopic({ title: '', description: '' });
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create Topic
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Guidelines Modal */}
      {showGuidelines && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Community Guidelines</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowGuidelines(false)}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                <h6 className="mb-3">Welcome to Mindmingle Community</h6>
                <p className="mb-3">Our community is a safe, supportive space for everyone. Please follow these guidelines:</p>
                
                <div className="mb-3">
                  <h6 className="mb-2">✨ Be Respectful</h6>
                  <p className="small text-muted mb-3">
                    Treat all members with kindness and respect. Everyone is here for support and understanding.
                  </p>
                  
                  <h6 className="mb-2">🔒 Maintain Anonymity</h6>
                  <p className="small text-muted mb-3">
                    Do not share personal identifying information. Use anonymous aliases and avoid revealing details about your location, workplace, or personal life.
                  </p>
                  
                  <h6 className="mb-2">💬 Be Supportive</h6>
                  <p className="small text-muted mb-3">
                    Offer encouragement and share your experiences constructively. Avoid giving medical advice—support others without diagnosing or prescribing.
                  </p>
                  
                  <h6 className="mb-2">🤝 Practice Empathy</h6>
                  <p className="small text-muted mb-3">
                    Remember that everyone is going through their own journey. Listen actively and respond with compassion.
                  </p>
                  
                  <h6 className="mb-2">🚫 What to Avoid</h6>
                  <ul className="small text-muted mb-3">
                    <li>Negative, hurtful, or discriminatory language</li>
                    <li>Spam, advertisements, or promotional content</li>
                    <li>Sharing triggering content without warnings</li>
                    <li>Personal attacks or harassment</li>
                  </ul>
                  
                  <h6 className="mb-2">✅ If You Need Help</h6>
                  <p className="small text-muted mb-0">
                    If you're in crisis or need immediate help, please contact a mental health professional or crisis hotline. This community provides peer support but is not a substitute for professional care.
                  </p>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowGuidelines(false)}
                >
                  I Understand
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Community;

