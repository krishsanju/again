import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import profileService from '../services/profileService';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    display_name: '',
    bio: '',
    interests: '',
    work: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await profileService.getProfile();
        const { display_name, bio, interests, work } = response.data;
        setProfile({
          display_name: display_name || '',
          bio: bio || '',
          interests: interests ? interests.join(', ') : '',
          work: work || '',
        });
      } catch (err) {
        if (err.response && err.response.status === 404) {
          // Profile doesn't exist yet; empty form is expected.
        } else {
          setError('Failed to load profile data.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const parsedInterests = useMemo(() => {
    return profile.interests
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }, [profile.interests]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prevProfile) => ({
      ...prevProfile,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const profileData = {
        ...profile,
        interests: parsedInterests,
      };

      await profileService.updateProfile(profileData);
      setSuccess('Profile saved! Your updates are now visible in the directory.');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update profile.';
      const displayError = Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage;
      setError(displayError);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading your profile...</span>
      </div>
    );
  }

  const previewName = profile.display_name.trim() || 'Your Name';

  return (
    <div className="my-profile-page">
      <div className="my-profile-header">
        <div>
          <h1 className="my-profile-title">My Profile</h1>
          <p className="my-profile-subtitle">
            Share who you are and what you love—this is how colleagues find you in the directory.
          </p>
        </div>
        <Link to="/directory" className="btn btn-secondary">
          View Directory
        </Link>
      </div>

      <div className="my-profile-layout">
        <form onSubmit={handleSubmit} className="my-profile-form-card">
          <div className="form-field">
            <label htmlFor="display_name" className="form-label">
              Display Name
            </label>
            <input
              type="text"
              id="display_name"
              name="display_name"
              className="form-input"
              value={profile.display_name}
              onChange={handleChange}
              placeholder="e.g., Alex Morgan"
            />
          </div>

          <div className="form-field">
            <label htmlFor="work" className="form-label">
              Role / Team
            </label>
            <input
              type="text"
              id="work"
              name="work"
              className="form-input"
              value={profile.work}
              onChange={handleChange}
              placeholder="e.g., Product Designer • Design Systems"
            />
          </div>

          <div className="form-field">
            <label htmlFor="bio" className="form-label">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              className="form-textarea"
              value={profile.bio}
              onChange={handleChange}
              rows="4"
              placeholder="Tell people a little about yourself, weekend hobbies, or favorite coffee spot..."
            />
          </div>

          <div className="form-field">
            <label htmlFor="interests" className="form-label">
              Interests
            </label>
            <input
              type="text"
              id="interests"
              name="interests"
              className="form-input"
              value={profile.interests}
              onChange={handleChange}
              placeholder="e.g., hiking, pour-over coffee, indie music, photography"
            />
            <span className="form-hint">Separate interests with commas.</span>
            {parsedInterests.length > 0 && (
              <div className="interests-preview-list">
                {parsedInterests.map((interest, idx) => (
                  <span key={`${interest}-${idx}`} className="interest-pill">
                    {interest}
                  </span>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="alert alert-error my-profile-alert" role="alert">
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="alert alert-success my-profile-alert" role="status">
              <span>{success}</span>
            </div>
          )}

          <div className="my-profile-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving changes...' : 'Save Profile'}
            </button>
          </div>
        </form>

        <aside className="my-profile-preview" aria-label="Directory card preview">
          <span className="preview-label">Live Directory Preview</span>
          <div className="preview-card">
            <div className="preview-card-top">
              <Avatar name={previewName} seed={user?.sub || previewName} size="lg" />
              <div className="preview-card-heading">
                <h3>{previewName}</h3>
                <p>{profile.work.trim() || 'Your role or team'}</p>
              </div>
            </div>

            <p className={`preview-card-bio ${!profile.bio.trim() ? 'is-placeholder' : ''}`}>
              {profile.bio.trim() || 'Your bio will appear here once you add a short introduction.'}
            </p>

            <div className="preview-card-tags">
              {parsedInterests.length > 0 ? (
                parsedInterests.slice(0, 4).map((interest, idx) => (
                  <span key={`${interest}-${idx}`} className="interest-pill">
                    {interest}
                  </span>
                ))
              ) : (
                <span className="preview-empty-tags">Add interests to highlight what you enjoy</span>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Profile;
