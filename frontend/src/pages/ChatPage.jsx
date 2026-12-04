import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import ConversationList from '../components/ConversationList';
import MessageWindow from '../components/MessageWindow';
import MessageInput from '../components/MessageInput';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { useCrypto } from '../hooks/useCrypto';
import chatService from '../services/chatService';
import cryptoService from '../services/cryptoService';
import profileService from '../services/profileService';
import './ChatPage.css';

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
  const [activeProfile, setActiveProfile] = useState(null);

  useEffect(() => {
    let mounted = true;
    if (!otherUserId) {
      setActiveProfile(null);
      return;
    }

    profileService
      .getProfileByUserId(otherUserId)
      .then((res) => {
        if (mounted) setActiveProfile(res.data);
      })
      .catch(() => {
        if (mounted) setActiveProfile(null);
      });

    return () => {
      mounted = false;
    };
  }, [otherUserId]);

  const decryptMessageContent = useCallback(
    async (message) => {
      if (!keyPair || !otherUserId || message.senderId === user?.sub) {
        return { ...message, decryptedContent: message.content, isEncrypted: false };
      }

      const sharedKey = await chatService.getSharedKey(keyPair.privateKey, otherUserId);
      if (!sharedKey) {
        return {
          ...message,
          decryptedContent: 'Error: Cannot establish secure session.',
          isEncrypted: true,
        };
      }

      const decryptedContent = await cryptoService.decryptMessage(sharedKey, message.content);
      return { ...message, decryptedContent, isEncrypted: true };
    },
    [keyPair, otherUserId, user?.sub]
  );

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
      } else {
        setLoading(false);
      }
    }
  }, [otherUserId, user, socket, cryptoStatus, decryptMessageContent]);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = async (newMessage) => {
      if (newMessage.senderId === otherUserId) {
        const decryptedMessage = await decryptMessageContent({
          senderId: newMessage.senderId,
          content: newMessage.message,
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
      senderId: user?.sub,
      receiverId: otherUserId,
      content: messageContent,
      decryptedContent: messageContent,
      isEncrypted: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prevMessages) => [...prevMessages, newMessage]);
  };

  const partnerName = activeProfile?.display_name || 'Colleague';

  return (
    <div className={`chat-page-container ${otherUserId ? 'has-active-chat' : ''}`}>
      <aside className="conversations-container" aria-label="Conversations">
        <ConversationList />
      </aside>

      <section className="chat-window-container">
        {otherUserId ? (
          <>
            <header className="chat-header">
              <div className="chat-header-user">
                <Link to="/chat" className="chat-mobile-back" aria-label="Back to conversations">
                  ←
                </Link>
                <Avatar name={partnerName} seed={otherUserId} size="sm" />
                <div className="chat-header-info">
                  <h2 className="chat-header-name">{partnerName}</h2>
                  {activeProfile?.work && (
                    <span className="chat-header-work">{activeProfile.work}</span>
                  )}
                </div>
              </div>

              <div className="chat-header-actions">
                <span
                  className={`e2ee-badge ${cryptoStatus === 'ready' ? 'is-ready' : ''}`}
                  title="Messages are encrypted end-to-end on your device"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>{cryptoStatus === 'ready' ? 'Encrypted' : 'Securing...'}</span>
                </span>
                <Link to={`/profiles/${otherUserId}`} className="btn btn-secondary btn-sm">
                  Profile
                </Link>
              </div>
            </header>

            <MessageWindow
              messages={messages}
              loading={loading || cryptoStatus === 'initializing'}
              error={error}
              partnerName={partnerName}
            />
            <MessageInput
              receiverId={otherUserId}
              room={room}
              onMessageSent={handleMessageSent}
            />
          </>
        ) : (
          <div className="no-chat-selected">
            <div className="no-chat-icon" aria-hidden="true">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h2>Select a conversation</h2>
            <p>
              Choose someone from the left sidebar to view your encrypted message history or say hello.
            </p>
            <Link to="/directory" className="btn btn-secondary btn-sm">
              Browse Directory
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default ChatPage;
