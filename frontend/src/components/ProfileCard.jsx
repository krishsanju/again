import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import './ProfileCard.css';

const ProfileCard = ({ profile }) => {
  const displayName = profile.display_name || 'Unnamed User';
  const interests = Array.isArray(profile.interests) ? profile.interests.filter(Boolean) : [];
  const visibleInterests = interests.slice(0, 3);
  const extraCount = interests.length - visibleInterests.length;

  return (
    <Link to={`/profiles/${profile.user_id}`} className="profile-card-link">
      <article className="profile-card">
        <div className="profile-card-top">
          <Avatar name={displayName} seed={profile.user_id} size="lg" />
          <div className="profile-card-heading">
            <h3 className="profile-card-name">{displayName}</h3>
            {profile.work && <p className="profile-card-work">{profile.work}</p>}
          </div>
        </div>

        <p className={`profile-card-bio ${!profile.bio ? 'is-placeholder' : ''}`}>
          {profile.bio || 'No bio added yet.'}
        </p>

        <div className="profile-card-footer">
          {visibleInterests.length > 0 ? (
            <div className="profile-card-tags">
              {visibleInterests.map((interest, idx) => (
                <span key={`${interest}-${idx}`} className="interest-pill">
                  {interest}
                </span>
              ))}
              {extraCount > 0 && <span className="profile-card-more">+{extraCount}</span>}
            </div>
          ) : (
            <span className="profile-card-empty-tags">Open to connect</span>
          )}
          <span className="profile-card-cta">View profile →</span>
        </div>
      </article>
    </Link>
  );
};

export default ProfileCard;
