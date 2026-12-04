import React from 'react';
import { useParams, Link } from 'react-router-dom';

function IndividualProfile() {
  const { userId } = useParams();

  return (
    <div>
      <h2>Individual Profile</h2>
      <p>This is the profile page for user: {userId}</p>
      <p>Full implementation is part of a future ticket (DATE-16).</p>
      <div style={{ marginTop: '2rem' }}>
        <Link to="/directory">Back to Directory</Link>
      </div>
    </div>
  );
}

export default IndividualProfile;