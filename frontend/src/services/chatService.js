import api from './api';

const getChatHistory = async (userId) => {
  return api.get(`/chats/${userId}`);
};

const chatService = {
  getChatHistory,
};

export default chatService;