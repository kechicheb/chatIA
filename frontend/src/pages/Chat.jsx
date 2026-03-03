import React, { useState, useRef, useEffect } from 'react';
import { FaRobot } from 'react-icons/fa';

function Chat() {
  // Pre-create first chat
  const initialChats = [
    { name: 'Chat 1', messages: [{ role: 'assistant', content: 'Hello! How can I help you today?' }] }
  ];

  const [chats, setChats] = useState(initialChats);
  const [currentChatIndex, setCurrentChatIndex] = useState(0); // select first chat by default
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats, currentChatIndex]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim() || currentChatIndex === null) return;

    const newChats = [...chats];
    const messages = newChats[currentChatIndex].messages;
    messages.push({ role: 'user', content: input });

    // fake assistant response
    setTimeout(() => {
      messages.push({ role: 'assistant', content: `🤖 You said: "${input}"` });
      setChats([...newChats]);
    }, 500);

    setChats(newChats);
    setInput('');
  };

  const newChat = () => {
    const chatName = `Chat ${chats.length + 1}`;
    setChats([...chats, { name: chatName, messages: [] }]);
    setCurrentChatIndex(chats.length);
  };

  const selectChat = (index) => {
    setCurrentChatIndex(index);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      sendMessage(e);
    }
  };

  const currentMessages = currentChatIndex !== null ? chats[currentChatIndex].messages : [];

  return (
    <div className="container-fluid vh-100 bg-dark text-light">
      <div className="row h-100">
        {/* Sidebar */}
        <div className="col-md-3 bg-secondary d-flex flex-column p-3">
          <h5 className="mb-4 text-white">Conversations</h5>
          <button className="btn btn-primary w-100 mb-2" onClick={newChat}>+ New Chat</button>
          <ul className="list-group flex-grow-1 overflow-auto">
            {chats.map((chat, i) => (
              <li
                key={i}
                className={`list-group-item ${i === currentChatIndex ? 'active' : ''}`}
                style={{ cursor: 'pointer' }}
                onClick={() => selectChat(i)}
              >
                {chat.name}
              </li>
            ))}
          </ul>
        </div>

        {/* Chat Area */}
        <div className="col-md-9 d-flex flex-column p-3">
          <div className="flex-grow-1 overflow-auto p-3 mb-3" style={{ backgroundColor: '#1e1e1e', borderRadius: '8px' }}>
            {currentMessages.length === 0 && (
              <div className="text-center text-muted mt-5">Start a conversation...</div>
            )}
            {currentMessages.map((msg, i) => (
              <div key={i} className={`mb-3 d-flex ${msg.role === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                <div
                  className={`p-2 rounded ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-light text-dark'}`}
                  style={{ maxWidth: '70%' }}
                >
                  {msg.role === 'assistant' && <FaRobot className="me-2" />}
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={chatEndRef}></div>
          </div>

          {/* Input */}
          {currentChatIndex !== null && (
            <form onSubmit={sendMessage} className="d-flex">
              <textarea
                className="form-control me-2 bg-dark text-light border-light"
                placeholder="Type your message... Shift+Enter for new line"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                style={{ resize: 'none' }}
              />
              <button type="submit" className="btn btn-primary">Send</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Chat;