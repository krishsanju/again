import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import profileService from '../services/profileService';
import ProfileCard from '../components/ProfileCard';
import './EmployeeDirectory.css';

function EmployeeDirectory() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInterest, setSelectedInterest] = useState('All');

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await profileService.getAllProfiles();
        setProfiles(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Failed to load employee directory.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, []);

  const topInterests = useMemo(() => {
    const counts = new Map();
    profiles.forEach((profile) => {
      if (!Array.isArray(profile.interests)) return;
      profile.interests.forEach((item) => {
        const clean = item?.trim();
        if (!clean) return;
        counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name]) => name);
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return profiles.filter((profile) => {
      const matchesInterest =
        selectedInterest === 'All' ||
        (Array.isArray(profile.interests) &&
          profile.interests.some((i) => i.toLowerCase() === selectedInterest.toLowerCase()));

      if (!matchesInterest) return false;
      if (!q) return true;

      const haystack = [
        profile.display_name,
        profile.work,
        profile.bio,
        ...(Array.isArray(profile.interests) ? profile.interests : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [profiles, searchQuery, selectedInterest]);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading directory...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="directory-error-wrap">
        <div className="alert alert-error">{error}</div>
        <Link to="/dashboard" className="btn btn-secondary">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="directory-page">
      <div className="directory-header">
        <div>
          <div className="directory-title-row">
            <h1 className="directory-title">Employee Directory</h1>
            <span className="directory-count">{filteredProfiles.length} people</span>
          </div>
          <p className="directory-subtitle">
            Browse colleagues&apos; profiles, discover shared interests, and start a private conversation.
          </p>
        </div>

        <div className="directory-search-wrap">
          <svg
            className="directory-search-icon"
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
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            className="directory-search-input"
            placeholder="Search by name, role, or interest..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search directory"
          />
        </div>
      </div>

      {topInterests.length > 0 && (
        <div className="directory-filters" role="group" aria-label="Filter by interest">
          <button
            type="button"
            className={`filter-chip ${selectedInterest === 'All' ? 'is-active' : ''}`}
            onClick={() => setSelectedInterest('All')}
          >
            All
          </button>
          {topInterests.map((interest) => (
            <button
              key={interest}
              type="button"
              className={`filter-chip ${selectedInterest === interest ? 'is-active' : ''}`}
              onClick={() => setSelectedInterest(interest)}
            >
              {interest}
            </button>
          ))}
        </div>
      )}

      {filteredProfiles.length > 0 ? (
        <div className="profile-grid">
          {filteredProfiles.map((profile) => (
            <ProfileCard key={profile.user_id} profile={profile} />
          ))}
        </div>
      ) : (
        <div className="directory-empty">
          <h3>{profiles.length === 0 ? 'No profiles yet' : 'No matching profiles'}</h3>
          <p>
            {profiles.length === 0
              ? 'Be the first to set up your profile and introduce yourself.'
              : 'Try clearing your search query or selecting a different interest.'}
          </p>
          {profiles.length === 0 ? (
            <Link to="/profile" className="btn btn-primary">
              Create my profile
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearchQuery('');
                setSelectedInterest('All');
              }}
            >
              Reset filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmployeeDirectory;
