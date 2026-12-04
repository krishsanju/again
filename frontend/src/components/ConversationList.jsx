import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import profileService from '../services/profileService';
import './ConversationList.css';

function ConversationList() {
  const [profiles, setProfiles] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await profileService.getAllProfiles();
        setProfiles(response.data);
      } catch (err) {
        setError('Failed to load contacts.');
        console.error(err);
      }
    };
    fetchProfiles();
  }, []);

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div>
      <div className="conversation-list-header">Conversations</div>
      <ul className="conversation-list">
        {profiles.map((profile) => (
          <li key={profile.user_id} className="conversation-item">
            <NavLink
              to={`/chat/${profile.user_id}`}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {profile.display_name || 'Unnamed User'}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ConversationList;