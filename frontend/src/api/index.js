const API_URL = 'http://localhost:8000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

export const api = {
  // Auth endpoints
  register: async (name, email, password) => {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Registration failed');
    return data;
  },

  login: async (email, password) => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Login failed');
    return data;
  },

  logout: async () => {
    const response = await fetch(`${API_URL}/logout`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return response.json();
  },

  getUser: async () => {
    const response = await fetch(`${API_URL}/user`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return response.json();
  },

  // Chat endpoints
  getChats: async () => {
    const response = await fetch(`${API_URL}/chats`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return response.json();
  },

  createChat: async () => {
    const response = await fetch(`${API_URL}/chats`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return response.json();
  },

  getMessages: async (chatId) => {
    const response = await fetch(`${API_URL}/chats/${chatId}/messages`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return response.json();
  },

  sendMessage: async (chatId, message) => {
    const response = await fetch(`${API_URL}/chats/${chatId}/messages`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ message }),
    });
    return response.json();
  },

  deleteChat: async (chatId) => {
    const response = await fetch(`${API_URL}/chats/${chatId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return response.json();
  },
};

export default api;
