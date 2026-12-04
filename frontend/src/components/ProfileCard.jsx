import React from 'react';
import { Link } from 'react-router-dom';
import './ProfileCard.css';

const ProfileCard = ({ profile }) => {
  return (
    <Link to={`/profiles/${profile.user_id}`} className="profile-card-link">
      <div className="profile-card">
        <div className="profile-card-picture-placeholder">
          {/* Placeholder for an image */}
        </div>
        <div className="profile-card-info">
          <h3>{profile.display_name || 'Unnamed User'}</h3>
        </div>
      </div>
    </Link>
  );
};

export default ProfileCard;