import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import ConversationList from '../components/ConversationList';
import MessageWindow from '../components/MessageWindow';
import MessageInput from '../components/MessageInput';
import { useAuth } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { useCrypto } from '../hooks/useCrypto';
import chatService from '../services/chatService';
import cryptoService from '../services/cryptoService';
import './ChatPage.css';

// Helper to create a deterministic room name
const getRoomName = (userId1, userId2) => {
  return [userId1, userId2].sort().join('--');
};

function ChatPage() {
  const { userId: otherUserId } = useParams();
  const { user } = useAuth();
  const { socket } = useContext(SocketContext);
  const { keyPair, status: cryptoStatus } = useCrypto();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [room, setRoom] = useState(null);

  const decryptMessageContent = useCallback(async (message) => {
    if (!keyPair || !otherUserId || message.senderId === user.sub) {
      // Don't decrypt our own sent messages or if crypto isn't ready
      return { ...message, decryptedContent: message.content, isEncrypted: false };
    }
    
    const sharedKey = await chatService.getSharedKey(keyPair.privateKey, otherUserId);
    if (!sharedKey) {
      return { ...message, decryptedContent: 'Error: Cannot establish secure session.', isEncrypted: true };
    }
    
    const decryptedContent = await cryptoService.decryptMessage(sharedKey, message.content);
    return { ...message, decryptedContent, isEncrypted: true };
  }, [keyPair, otherUserId, user?.sub]);

  useEffect(() => {
    if (otherUserId && user?.sub && cryptoStatus === 'ready') {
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
          const decryptedHistory = await Promise.all(response.data.map(decryptMessageContent));
          setMessages(decryptedHistory);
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
      if (cryptoStatus === 'initializing') {
        setLoading(true);
        setError('');
      }
    }
  }, [otherUserId, user, socket, cryptoStatus, decryptMessageContent]);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = async (newMessage) => {
      if (newMessage.senderId === otherUserId) {
        const decryptedMessage = await decryptMessageContent({
          senderId: newMessage.senderId,
          content: newMessage.message, // The raw encrypted content
          createdAt: new Date().toISOString(),
        });
        setMessages((prevMessages) => [...prevMessages, decryptedMessage]);
      }
    };

    socket.on('receiveMessage', handleReceiveMessage);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
    };
  }, [socket, otherUserId, decryptMessageContent]);

  const handleMessageSent = (messageContent) => {
    const newMessage = {
      senderId: user.sub,
      receiverId: otherUserId,
      content: messageContent,
      decryptedContent: messageContent, // For optimistic update
      isEncrypted: false,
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
            <MessageWindow messages={messages} loading={loading || cryptoStatus === 'initializing'} error={error} />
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