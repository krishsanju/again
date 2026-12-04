import React, { useState, useEffect, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import profileService from '../services/profileService';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import './ConversationList.css';

function ConversationList() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await profileService.getAllProfiles();
        setProfiles(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError('Failed to load contacts.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, []);

  const contacts = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return profiles
      .filter((p) => p.user_id !== user?.sub)
      .filter((p) => {
        if (!q) return true;
        return (
          (p.display_name || '').toLowerCase().includes(q) ||
          (p.work || '').toLowerCase().includes(q)
        );
      });
  }, [profiles, user?.sub, filter]);

  return (
    <div className="conversation-sidebar">
      <div className="conversation-list-header">
        <h2>Messages</h2>
        <span className="conversation-count">{contacts.length}</span>
      </div>

      <div className="conversation-search">
        <input
          type="search"
          className="conversation-search-input"
          placeholder="Search people..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Search conversations"
        />
      </div>

      {error ? (
        <div className="conversation-error">{error}</div>
      ) : loading ? (
        <div className="conversation-loading">Loading contacts...</div>
      ) : contacts.length === 0 ? (
        <div className="conversation-empty">
          {filter ? 'No matching contacts.' : 'No colleagues available yet.'}
        </div>
      ) : (
        <ul className="conversation-list">
          {contacts.map((profile) => {
            const name = profile.display_name || 'Unnamed User';
            return (
              <li key={profile.user_id} className="conversation-item">
                <NavLink
                  to={`/chat/${profile.user_id}`}
                  className={({ isActive }) =>
                    `conversation-link ${isActive ? 'is-active' : ''}`
                  }
                >
                  <Avatar name={name} seed={profile.user_id} size="sm" />
                  <div className="conversation-meta">
                    <span className="conversation-name">{name}</span>
                    <span className="conversation-work">
                      {profile.work || 'Colleague'}
                    </span>
                  </div>
                </NavLink>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default ConversationList;
