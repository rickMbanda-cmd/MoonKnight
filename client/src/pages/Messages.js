
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import './Messages.css';

const Messages = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);

  // Mock data - replace with actual API calls
  const [chats] = useState([
    {
      id: 1,
      candidateName: 'Sarah Johnson',
      avatar: 'SJ',
      lastMessage: 'Thank you for considering my application!',
      timestamp: '2 min ago',
      unread: 2,
      position: 'Senior React Developer',
      online: true
    },
    {
      id: 2,
      candidateName: 'Michael Chen',
      avatar: 'MC',
      lastMessage: 'I\'d love to discuss the position further',
      timestamp: '1 hour ago',
      unread: 0,
      position: 'Full Stack Engineer',
      online: false
    },
    {
      id: 3,
      candidateName: 'Emily Davis',
      avatar: 'ED',
      lastMessage: 'When would be a good time for an interview?',
      timestamp: '3 hours ago',
      unread: 1,
      position: 'UI/UX Designer',
      online: true
    }
  ]);

  const [messages, setMessages] = useState({
    1: [
      {
        id: 1,
        senderId: 1,
        senderName: 'Sarah Johnson',
        message: 'Hello! Thank you for reaching out about the React Developer position.',
        timestamp: '10:30 AM',
        isOwn: false
      },
      {
        id: 2,
        senderId: 'recruiter',
        senderName: 'Recruiter',
        message: 'Hi Sarah! I was impressed by your portfolio. Would you be available for a quick call this week?',
        timestamp: '10:45 AM',
        isOwn: true
      },
      {
        id: 3,
        senderId: 1,
        senderName: 'Sarah Johnson',
        message: 'Thank you for considering my application! I\'m available Tuesday or Wednesday afternoon.',
        timestamp: '11:15 AM',
        isOwn: false
      }
    ],
    2: [
      {
        id: 1,
        senderId: 2,
        senderName: 'Michael Chen',
        message: 'Hi! I saw your job posting and I\'d love to discuss the position further.',
        timestamp: 'Yesterday 2:30 PM',
        isOwn: false
      }
    ],
    3: [
      {
        id: 1,
        senderId: 3,
        senderName: 'Emily Davis',
        message: 'When would be a good time for an interview?',
        timestamp: '8:30 AM',
        isOwn: false
      }
    ]
  });

  useEffect(() => {
    const userData = authService.getUser();
    setUser(userData);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [selectedChat, messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedChat) return;

    const newMessage = {
      id: Date.now(),
      senderId: 'recruiter',
      senderName: 'Recruiter',
      message: message.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwn: true
    };

    setMessages(prev => ({
      ...prev,
      [selectedChat.id]: [...(prev[selectedChat.id] || []), newMessage]
    }));

    setMessage('');
  };

  const filteredChats = chats.filter(chat =>
    chat.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="messages-page">
      <div className="messages-container">
        {/* Header */}
        <div className="messages-header">
          <button className="back-btn" onClick={() => navigate('/employer-dashboard')}>
            ← Back to Dashboard
          </button>
          <h1>💬 Messaging Center</h1>
          <p>Connect with candidates directly</p>
        </div>

        <div className="messages-layout">
          {/* Sidebar */}
          <div className="messages-sidebar">
            <div className="sidebar-header">
              <h3>Conversations</h3>
              <div className="search-container">
                <input
                  type="text"
                  placeholder="Search candidates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
            </div>

            <div className="chats-list">
              {filteredChats.map(chat => (
                <div
                  key={chat.id}
                  className={`chat-item ${selectedChat?.id === chat.id ? 'active' : ''}`}
                  onClick={() => setSelectedChat(chat)}
                >
                  <div className="chat-avatar">
                    <div className={`avatar-circle ${chat.online ? 'online' : ''}`}>
                      {chat.avatar}
                    </div>
                  </div>
                  <div className="chat-info">
                    <div className="chat-header">
                      <h4>{chat.candidateName}</h4>
                      <span className="timestamp">{chat.timestamp}</span>
                    </div>
                    <p className="position">{chat.position}</p>
                    <p className="last-message">{chat.lastMessage}</p>
                  </div>
                  {chat.unread > 0 && (
                    <div className="unread-badge">{chat.unread}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          <div className="chat-area">
            {selectedChat ? (
              <>
                <div className="chat-header">
                  <div className="chat-user-info">
                    <div className={`avatar-circle ${selectedChat.online ? 'online' : ''}`}>
                      {selectedChat.avatar}
                    </div>
                    <div>
                      <h3>{selectedChat.candidateName}</h3>
                      <p className="position">{selectedChat.position}</p>
                      <span className={`status ${selectedChat.online ? 'online' : 'offline'}`}>
                        {selectedChat.online ? 'Online' : 'Offline'}
                      </span>
                    </div>
                  </div>
                  <div className="chat-actions">
                    <button className="action-btn">📹 Video Call</button>
                    <button className="action-btn">📄 View Profile</button>
                  </div>
                </div>

                <div className="messages-area">
                  {(messages[selectedChat.id] || []).map(msg => (
                    <div
                      key={msg.id}
                      className={`message ${msg.isOwn ? 'own' : 'other'}`}
                    >
                      <div className="message-content">
                        <p>{msg.message}</p>
                        <span className="message-time">{msg.timestamp}</span>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="message-input-area">
                  <div className="input-container">
                    <button type="button" className="emoji-btn">😊</button>
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="message-input"
                    />
                    <button type="button" className="attachment-btn">📎</button>
                    <button type="submit" className="send-btn" disabled={!message.trim()}>
                      ➤
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="no-chat-selected">
                <div className="no-chat-icon">💬</div>
                <h3>Select a conversation</h3>
                <p>Choose a candidate from the sidebar to start messaging</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
