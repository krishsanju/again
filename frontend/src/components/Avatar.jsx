import React from 'react';
import './Avatar.css';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)',
  'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
  'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
  'linear-gradient(135deg, #10b981 0%, #0d9488 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
];

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getGradient = (seed) => {
  const str = String(seed || 'KGHeart');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
};

function Avatar({ name, seed, size = 'md', className = '' }) {
  const initials = getInitials(name);
  const background = getGradient(seed || name);

  return (
    <div
      className={`avatar avatar--${size} ${className}`.trim()}
      style={{ background }}
      aria-label={name || 'User avatar'}
    >
      <span>{initials}</span>
    </div>
  );
}

export default Avatar;

