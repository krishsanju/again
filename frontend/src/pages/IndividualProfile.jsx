import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import profileService from '../services/profileService';
import './IndividualProfile.css';

function IndividualProfile() {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await profileService.getProfileByUserId(userId);
        setProfile(response.data);
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Failed to load profile.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  const handleStartChat = () => {
    navigate(`/chat/${userId}`);
  };

  if (loading) {
    return <div>Loading profile...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>Error: {error}</div>;
  }

  if (!profile) {
    return <div>Profile not found.</div>;
  }

  return (
    <div className="profile-view-container">
      <div className="profile-header">
        <div className="profile-picture-large"></div>
        <div className="profile-header-info">
          <h2>{profile.display_name || 'Unnamed User'}</h2>
          <button className="chat-button" onClick={handleStartChat}>Start Chat</button>
        </div>
      </div>

      {profile.bio && (
        <div className="profile-section">
          <h3>Bio</h3>
          <p>{profile.bio}</p>
        </div>
      )}

      {profile.work && (
        <div className="profile-section">
          <h3>Work</h3>
          <p>{profile.work}</p>
        </div>
      )}

      {profile.interests && profile.interests.length > 0 && (
        <div className="profile-section">
          <h3>Interests</h3>
          <ul className="interests-list">
            {profile.interests.map((interest, index) => (
              <li key={index} className="interest-tag">
                {interest}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="profile-navigation">
        <Link to="/directory">Back to Directory</Link>
      </div>
    </div>
  );
}

export default IndividualProfile;