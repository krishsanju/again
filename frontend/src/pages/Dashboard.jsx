import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import profileService from '../services/profileService';
import ProfileCard from '../components/ProfileCard';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();
  const [myProfile, setMyProfile] = useState(null);
  const [featuredProfiles, setFeaturedProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadDashboardData = async () => {
      try {
        const [meRes, allRes] = await Promise.allSettled([
          profileService.getProfile(),
          profileService.getAllProfiles(),
        ]);

        if (!active) return;

        if (meRes.status === 'fulfilled') {
          setMyProfile(meRes.value.data);
        }

        if (allRes.status === 'fulfilled' && Array.isArray(allRes.value.data)) {
          const others = allRes.value.data.filter((p) => p.user_id !== user?.sub);
          setFeaturedProfiles(others.slice(0, 4));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboardData();
    return () => {
      active = false;
    };
  }, [user?.sub]);

  const greetingName = myProfile?.display_name || (user?.email ? user.email.split('@')[0] : 'there');
  const needsProfileDetails =
    !loading && (!myProfile?.display_name || !myProfile?.bio || !myProfile?.interests?.length);

  return (
    <div className="dashboard">
      <section className="dashboard-hero">
        <div className="dashboard-hero-content">
          <span className="dashboard-eyebrow">End-to-end encrypted connections</span>
          <h1 className="dashboard-hero-title">Welcome back, {greetingName}</h1>
          <p className="dashboard-hero-subtitle">
            {needsProfileDetails
              ? 'Complete your profile with your bio, role, and interests so colleagues can get to know you.'
              : 'Discover people across your organization, share interests, and start private conversations.'}
          </p>
          <div className="dashboard-hero-actions">
            <Link to="/directory" className="btn btn-primary">
              Browse Directory
            </Link>
            <Link to="/chat" className="btn btn-secondary">
              Open Messages
            </Link>
            {needsProfileDetails && (
              <Link to="/profile" className="btn btn-ghost">
                Complete Profile →
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="dashboard-grid" aria-label="Quick actions">
        <Link to="/directory" className="dashboard-card">
          <span className="dashboard-card-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          <h2 className="dashboard-card-title">Employee Directory</h2>
          <p className="dashboard-card-desc">
            Explore profiles, discover shared hobbies, and find people you click with.
          </p>
          <span className="dashboard-card-cta">Explore people →</span>
        </Link>

        <Link to="/chat" className="dashboard-card">
          <span className="dashboard-card-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </span>
          <h2 className="dashboard-card-title">Encrypted Messages</h2>
          <p className="dashboard-card-desc">
            Chat in real time with client-side key exchange so your conversations stay private.
          </p>
          <span className="dashboard-card-cta">Go to messages →</span>
        </Link>

        <Link to="/profile" className="dashboard-card">
          <span className="dashboard-card-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <h2 className="dashboard-card-title">My Profile</h2>
          <p className="dashboard-card-desc">
            Update your display name, role, bio, and interest tags anytime.
          </p>
          <span className="dashboard-card-cta">Edit profile →</span>
        </Link>
      </section>

      {featuredProfiles.length > 0 && (
        <section>
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">People in your directory</h2>
            <Link to="/directory" className="btn btn-ghost btn-sm">
              View all →
            </Link>
          </div>
          <div className="dashboard-people-grid">
            {featuredProfiles.map((profile) => (
              <ProfileCard key={profile.user_id} profile={profile} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Dashboard;
