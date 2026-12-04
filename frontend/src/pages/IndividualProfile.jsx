import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import profileService from '../services/profileService';
import Avatar from '../components/Avatar';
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
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading profile...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-view-wrapper">
        <Link to="/directory" className="back-link">
          ← Back to Directory
        </Link>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-view-wrapper">
        <Link to="/directory" className="back-link">
          ← Back to Directory
        </Link>
        <div className="alert alert-error">Profile not found.</div>
      </div>
    );
  }

  const displayName = profile.display_name || 'Unnamed User';

  return (
    <div className="profile-view-wrapper">
      <Link to="/directory" className="back-link">
        ← Back to Directory
      </Link>

      <article className="profile-view-card">
        <div className="profile-cover" aria-hidden="true" />

        <div className="profile-view-body">
          <div className="profile-header">
            <div className="profile-header-left">
              <Avatar name={displayName} seed={profile.user_id || userId} size="xl" />
              <div className="profile-header-info">
                <h1>{displayName}</h1>
                {profile.work && <p className="profile-work-role">{profile.work}</p>}
              </div>
            </div>

            <button type="button" className="btn btn-primary" onClick={handleStartChat}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              Start Encrypted Chat
            </button>
          </div>

          <div className="profile-sections">
            <section className="profile-section">
              <h2>About</h2>
              <p className={!profile.bio ? 'is-muted' : ''}>
                {profile.bio || 'This user has not added a bio yet.'}
              </p>
            </section>

            {profile.interests && profile.interests.length > 0 && (
              <section className="profile-section">
                <h2>Interests</h2>
                <ul className="interests-list">
                  {profile.interests.map((interest, index) => (
                    <li key={index} className="interest-pill">
                      {interest}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}

export default IndividualProfile;
