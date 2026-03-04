import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaRobot, FaTrash, FaPlus } from 'react-icons/fa';
import api from '../api';
import Pusher from 'pusher-js';

function Chat() {
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [currentChatIndex, setCurrentChatIndex] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const chatEndRef = useRef(null);

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    loadChats();
  }, [navigate]);

  // Subscribe to Pusher when chat is selected
  useEffect(() => {
    if (currentChatIndex !== null && chats[currentChatIndex]) {
      const chatId = chats[currentChatIndex].id;
      
      // Initialize Pusher
      const pusher = new Pusher('c81f5dcd9f14680f1c51', {
        cluster: 'eu',
      });

      const channel = pusher.subscribe(`chat.${chatId}`);
      
      channel.bind('new-message', (data) => {
        setMessages((prev) => [...prev, data.user_message, data.assistant_message]);
      });

      return () => {
        pusher.unsubscribe(`chat.${chatId}`);
      };
    }
  }, [currentChatIndex, chats]);

  // Scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChats = async () => {
    try {
      const data = await api.getChats();
      if (data.length > 0) {
        setChats(data);
        setCurrentChatIndex(0);
        loadMessages(data[0].id);
      } else {
        // Create a new chat if none exist
        createNewChat();
      }
    } catch (err) {
      console.error('Error loading chats:', err);
      handleLogout();
    }
  };

  const loadMessages = async (chatId) => {
    try {
      const data = await api.getMessages(chatId);
      setMessages(data);
    } catch (err) {
      console.error('Error loading messages:', err);
    }
  };

  const createNewChat = async () => {
    try {
      const newChat = await api.createChat();
      setChats((prev) => [newChat, ...prev]);
      setCurrentChatIndex(0);
      setMessages([]);
    } catch (err) {
      console.error('Error creating chat:', err);
    }
  };

  const selectChat = async (index) => {
    setCurrentChatIndex(index);
    setMessages([]);
    loadMessages(chats[index].id);
  };

  const deleteChat = async (e, chatId) => {
    e.stopPropagation();
    try {
      await api.deleteChat(chatId);
      const newChats = chats.filter((chat) => chat.id !== chatId);
      setChats(newChats);
      
      if (currentChatIndex >= newChats.length) {
        setCurrentChatIndex(Math.max(0, newChats.length - 1));
      }
      
      if (newChats.length > 0) {
        loadMessages(newChats[Math.min(currentChatIndex, newChats.length - 1)].id);
      } else {
        setMessages([]);
        createNewChat();
      }
    } catch (err) {
      console.error('Error deleting chat:', err);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || currentChatIndex === null || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);
    setError('');

    // Add user message immediately
    const tempUserMessage = { role: 'user', content: userMessage };
    setMessages((prev) => [...prev, tempUserMessage]);

    try {
      const data = await api.sendMessage(chats[currentChatIndex].id, userMessage);
      
      if (data.assistant_message) {
        setMessages((prev) => [...prev, data.assistant_message]);
      }
      
      if (data.message) {
        setError(data.message);
      }

      // Update chat list to get new title
      loadChats();
    } catch (err) {
      console.error('Error sending message:', err);
      setError('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(e);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (err) {
      console.error('Error logging out:', err);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const currentChat = currentChatIndex !== null ? chats[currentChatIndex] : null;

  return (
    <div className="container-fluid vh-100 bg-dark text-light p-0">
      <div className="row h-100 m-0">
        {/* Sidebar */}
        <div className="col-md-3 bg-secondary d-flex flex-column p-3" style={{ minHeight: '100vh' }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-white mb-0">Conversations</h5>
            <button className="btn btn-primary btn-sm" onClick={createNewChat} title="New Chat">
              <FaPlus />
            </button>
          </div>
          
          <div className="flex-grow-1 overflow-auto">
            {chats.length === 0 ? (
              <div className="text-center text-muted py-4">No chats yet</div>
            ) : (
              <ul className="list-group">
                {chats.map((chat, i) => (
                  <li
                    key={chat.id}
                    className={`list-group-item d-flex justify-content-between align-items-center ${i === currentChatIndex ? 'active' : ''}`}
                    style={{ 
                      cursor: 'pointer', 
                      backgroundColor: i === currentChatIndex ? '#0d6efd' : '#6c757d',
                      color: i === currentChatIndex ? 'white' : 'white'
                    }}
                    onClick={() => selectChat(i)}
                  >
                    <span className="text-truncate" style={{ maxWidth: '70%' }}>{chat.title}</span>
                    <button 
                      className="btn btn-sm text-white" 
                      onClick={(e) => deleteChat(e, chat.id)}
                      title="Delete Chat"
                    >
                      <FaTrash size={12} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          {/* User info and logout */}
          <div className="mt-3 pt-3 border-top border-secondary">
            <div className="text-white mb-2">
              <small>
                {localStorage.getItem('user') 
                  ? JSON.parse(localStorage.getItem('user')).name 
                  : 'User'}
              </small>
            </div>
            <button className="btn btn-outline-light btn-sm w-100" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="col-md-9 d-flex flex-column p-3">
          {error && (
            <div className="alert alert-warning alert-dismissible fade show" role="alert">
              {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}
          
          <div 
            className="flex-grow-1 overflow-auto p-3 mb-3" 
            style={{ backgroundColor: '#1e1e1e', borderRadius: '8px' }}
          >
            {messages.length === 0 && currentChat && (
              <div className="text-center text-muted mt-5">
                <FaRobot size={48} className="mb-3" />
                <p>Start a conversation with AI...</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`mb-3 d-flex ${msg.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`}
              >
                <div
                  className={`p-2 rounded ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-light text-dark'}`}
                  style={{ maxWidth: '70%', wordBreak: 'break-word' }}
                >
                  {msg.role === 'assistant' && <FaRobot className="me-2" />}
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="d-flex justify-content-start mb-3">
                <div className="bg-light text-dark p-2 rounded">
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Thinking...
                </div>
              </div>
            )}
            <div ref={chatEndRef}></div>
          </div>

          {/* Input */}
          {currentChat && (
            <form onSubmit={sendMessage} className="d-flex">
              <textarea
                className="form-control me-2 bg-dark text-light border-light"
                placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                style={{ resize: 'none' }}
                disabled={loading}
              />
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading || !input.trim()}
              >
                Send
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Chat;
