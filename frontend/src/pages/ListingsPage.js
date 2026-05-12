import React, { useState, useEffect } from 'react';

export default function ListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/listings/')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch listings');
        return res.json();
      })
      .then(data => {
        setListings(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div>Loading adventure...</div>;
  if (error) return <div className="container section"><div className="alert alert-error">{error}</div></div>;

  return (
    <div className="container section">
      <div className="section-header">
        <h2>Explore Adventure Tours</h2>
        <p>Discover verified guides across Africa</p>
      </div>
      
      {listings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🗺️</div>
          <h3>No tours found</h3>
          <p>Check back later for new verified guides.</p>
        </div>
      ) : (
      <div className="listings-grid">
        {listings.map(item => (
          <div key={item.id} className="listing-card">
            <div className="listing-img">
              <img src={item.image} alt={item.title} />
              <span className="listing-category-badge">{item.category}</span>
            </div>
            <div className="listing-body">
              <div className="listing-location">📍 {item.location}</div>
              <h3 className="listing-title">{item.title}</h3>
              <p className="listing-desc">{item.description}</p>
              <div className="listing-footer">
                <div className="price-value">${item.price} <span className="price-label">/ person</span></div>
                <div className="listing-rating">⭐ {item.rating}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
