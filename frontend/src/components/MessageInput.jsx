import React, { useState, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import './MessageInput.css';

function MessageInput({ receiverId, room, onMessageSent }) {
  const [message, setMessage] = useState('');
  const { socket } = useContext(SocketContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || !socket || !receiverId) return;

    const sentMessageData = {
      room,
      receiverId,
      message,
    };

    socket.emit('sendMessage', sentMessageData);
    
    // Optimistically update UI for the sender
    onMessageSent(sentMessageData.message);

    setMessage('');
  };

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
      <input
        type="text"
        className="message-input-field"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        autoComplete="off"
      />
      <button type="submit" className="message-send-button">
        Send
      </button>
    </form>
  );
}

export default MessageInput;