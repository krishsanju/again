import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import ConversationList from '../components/ConversationList';
import MessageWindow from '../components/MessageWindow';
import MessageInput from '../components/MessageInput';
import { useAuth } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import chatService from '../services/chatService';
import './ChatPage.css';

// Helper to create a deterministic room name
const getRoomName = (userId1, userId2) => {
  return [userId1, userId2].sort().join('--');
};

function ChatPage() {
  const { userId: otherUserId } = useParams();
  const { user } = useAuth();
  const { socket } = useContext(SocketContext);

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [room, setRoom] = useState(null);

  useEffect(() => {
    if (otherUserId && user?.sub) {
      const currentRoom = getRoomName(user.sub, otherUserId);
      setRoom(currentRoom);

      if (socket) {
        socket.emit('joinRoom', { room: currentRoom });
      }

      const fetchHistory = async () => {
        setLoading(true);
        setError('');
        try {
          const response = await chatService.getChatHistory(otherUserId);
          setMessages(response.data);
        } catch (err) {
          setError('Failed to load chat history.');
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchHistory();
    } else {
      setMessages([]);
      setRoom(null);
    }
  }, [otherUserId, user, socket]);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (newMessage) => {
      // Only add message if it's from the person we're currently chatting with
      if (newMessage.senderId === otherUserId) {
        setMessages((prevMessages) => [
          ...prevMessages,
          {
            senderId: newMessage.senderId,
            content: newMessage.message,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    };

    socket.on('receiveMessage', handleReceiveMessage);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
    };
  }, [socket, otherUserId]);

  const handleMessageSent = (messageContent) => {
    const newMessage = {
      senderId: user.sub,
      receiverId: otherUserId,
      content: messageContent,
      createdAt: new Date().toISOString(),
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);
  };

  return (
    <div className="chat-page-container">
      <div className="conversations-container">
        <ConversationList />
      </div>
      <div className="chat-window-container">
        {otherUserId ? (
          <>
            <MessageWindow messages={messages} loading={loading} error={error} />
            <MessageInput
              receiverId={otherUserId}
              room={room}
              onMessageSent={handleMessageSent}
            />
          </>
        ) : (
          <div className="no-chat-selected">
            Select a conversation to start chatting.
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatPage;