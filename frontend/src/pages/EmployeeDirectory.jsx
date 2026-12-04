import React, { useState, useEffect } from 'react';
import profileService from '../services/profileService';
import ProfileCard from '../components/ProfileCard';
import './EmployeeDirectory.css';
import { Link } from 'react-router-dom';

function EmployeeDirectory() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await profileService.getAllProfiles();
        setProfiles(response.data);
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Failed to load employee directory.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, []);

  if (loading) {
    return <div>Loading employee directory...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>Error: {error}</div>;
  }

  return (
    <div>
      <h2>Employee Directory</h2>
      <p>Browse your colleagues' profiles to connect.</p>
      {profiles.length > 0 ? (
        <div className="profile-grid">
          {profiles.map((profile) => (
            <ProfileCard key={profile.user_id} profile={profile} />
          ))}
        </div>
      ) : (
        <p>No profiles found. Be the first to create one!</p>
      )}
       <p style={{ marginTop: '2rem', textAlign: 'center' }}>
        <Link to="/dashboard">Back to Dashboard</Link>
      </p>
    </div>
  );
}

export default EmployeeDirectory;