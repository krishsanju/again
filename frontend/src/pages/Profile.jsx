import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import profileService from '../services/profileService';

function Profile() {
  const [profile, setProfile] = useState({
    display_name: '',
    bio: '',
    interests: '', // Stored as a comma-separated string for the input
    work: '',
  });
  const [loading, setLoading] = useState(true);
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
          // Profile doesn't exist yet, which is fine. The form will be empty.
        } else {
          setError('Failed to load profile data.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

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
    setLoading(true);

    try {
      // Convert interests string to array, trimming whitespace and removing empty strings
      const interestsArray = profile.interests.split(',').map(item => item.trim()).filter(item => item);
      
      const profileData = {
        ...profile,
        interests: interestsArray,
      };

      await profileService.updateProfile(profileData);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update profile.';
      const displayError = Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage;
      setError(displayError);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !success && !error) { // Show loading only on initial fetch
    return <div>Loading profile...</div>;
  }

  return (
    <div>
      <h2>My Profile</h2>
      <p>Create or update your profile information.</p>
      <form onSubmit={handleSubmit} style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'left' }}>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="display_name" style={{ display: 'block', marginBottom: '0.5rem' }}>Display Name</label>
          <input
            type="text"
            id="display_name"
            name="display_name"
            value={profile.display_name}
            onChange={handleChange}
            style={{ width: '100%', padding: '0.5rem' }}
          />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="bio" style={{ display: 'block', marginBottom: '0.5rem' }}>Bio</label>
          <textarea
            id="bio"
            name="bio"
            value={profile.bio}
            onChange={handleChange}
            rows="4"
            style={{ width: '100%', padding: '0.5rem' }}
          />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="work" style={{ display: 'block', marginBottom: '0.5rem' }}>Work</label>
          <input
            type="text"
            id="work"
            name="work"
            value={profile.work}
            onChange={handleChange}
            style={{ width: '100%', padding: '0.5rem' }}
          />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="interests" style={{ display: 'block', marginBottom: '0.5rem' }}>Interests (comma-separated)</label>
          <input
            type="text"
            id="interests"
            name="interests"
            value={profile.interests}
            onChange={handleChange}
            placeholder="e.g., coding, hiking, music"
            style={{ width: '100%', padding: '0.5rem' }}
          />
        </div>
        <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.75rem' }}>
          {loading ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
      {error && <p style={{ color: 'red', marginTop: '1rem', textAlign: 'center' }}>{error}</p>}
      {success && <p style={{ color: 'green', marginTop: '1rem', textAlign: 'center' }}>{success}</p>}
      <p style={{ marginTop: '2rem', textAlign: 'center' }}>
        <Link to="/dashboard">Back to Dashboard</Link>
      </p>
    </div>
  );
}

export default Profile;