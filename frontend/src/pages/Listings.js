import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { listingService } from '../services/bookingService';
//import './index.css';

const CATEGORIES = ['All', 'Safari', 'Mountain', 'Beach', 'Cultural', 'City Tour', 'Adventure'];

const StarRating = ({ rating }) => {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} style={{ color: s <= rating ? 'var(--accent)' : 'var(--border)' }}>★</span>
      ))}
    </span>
  );
};

const ListingCard = ({ listing }) => (
  <Link to={`/listings/${listing.id}`} className="listing-card">
    <div className="listing-img">
      <div className="listing-img-placeholder">
        {listing.category === 'Safari' ? '🦁' :
         listing.category === 'Beach' ? '🏖️' :
         listing.category === 'Mountain' ? '🏔️' :
         listing.category === 'Cultural' ? '🏛️' : '🗺️'}
      </div>
      <div className="listing-category-badge">{listing.category || 'Tour'}</div>
      {listing.guide_verified && (
        <div className="listing-verified-badge">✦ Verified</div>
      )}
    </div>
    <div className="listing-body">
      <div className="listing-location">📍 {listing.destination}</div>
      <h3 className="listing-title">{listing.title}</h3>
      <p className="listing-desc">{listing.description?.slice(0, 90)}...</p>
      <div className="listing-meta">
        <div className="listing-guide">
          <div className="guide-avatar">{listing.guide_name?.[0] || 'G'}</div>
          <span>{listing.guide_name || 'Guide'}</span>
        </div>
        {listing.avg_rating > 0 && (
          <div className="listing-rating">
            <StarRating rating={Math.round(listing.avg_rating)} />
            <span>({listing.review_count || 0})</span>
          </div>
        )}
      </div>
      <div className="listing-footer">
        <div className="listing-price">
          <span className="price-label">From</span>
          <span className="price-value">KES {Number(listing.price).toLocaleString()}</span>
        </div>
        <div className="listing-duration">⏱ {listing.duration} days</div>
      </div>
    </div>
  </Link>
);

const Listings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (verifiedOnly) params.verified = true;
      const data = await listingService.getAll(params);
      setListings(data.listings || data || []);
    } catch {
      setError('Failed to load listings. Make sure the backend is running.');
      // Show demo data when backend is unavailable
      setListings(DEMO_LISTINGS);
    } finally {
      setLoading(false);
    }
  }, [search, category, verifiedOnly]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(search ? { search } : {});
    fetchListings();
  };

  return (
    <div className="page listings-page">
      <div className="listings-header">
        <div className="container">
          <h1>Explore Tours</h1>
          <p>Discover verified guides across Africa</p>

          <form className="listings-search" onSubmit={handleSearch}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search destinations or tours..."
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>

          <div className="filters-bar">
            <div className="category-filters">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`filter-chip ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <label className="verified-toggle">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={e => setVerifiedOnly(e.target.checked)}
              />
              <span>Verified Guides Only ✦</span>
            </label>
          </div>
        </div>
      </div>

      <div className="container section">
        {error && <div className="alert alert-info">{error}</div>}

        {loading ? (
          <div className="loading"><div className="spinner" />Loading tours...</div>
        ) : listings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No tours found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="results-count">{listings.length} tour{listings.length !== 1 ? 's' : ''} found</div>
            <div className="listings-grid">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Demo data when backend unavailable
const DEMO_LISTINGS = [
  { id: 1, title: 'Masai Mara Safari Experience', destination: 'Masai Mara', description: 'Witness the great migration and spot the Big Five on this unforgettable 3-day safari adventure.', price: 45000, duration: 3, category: 'Safari', guide_name: 'James Omondi', guide_verified: true, avg_rating: 4.8, review_count: 42 },
  { id: 2, title: 'Kilimanjaro Summit Trek', destination: 'Kilimanjaro', description: 'Conquer Africa\'s highest peak on the scenic Machame Route with our expert mountain guides.', price: 120000, duration: 7, category: 'Mountain', guide_name: 'Peter Mwangi', guide_verified: true, avg_rating: 4.9, review_count: 28 },
  { id: 3, title: 'Mombasa Beach & Culture Tour', destination: 'Mombasa', description: 'Explore the historic Old Town, pristine beaches, and vibrant Swahili culture of coastal Kenya.', price: 25000, duration: 4, category: 'Beach', guide_name: 'Fatuma Hassan', guide_verified: true, avg_rating: 4.6, review_count: 61 },
  { id: 4, title: 'Nairobi City Highlights', destination: 'Nairobi', description: 'Discover Nairobi\'s best: the National Park, Giraffe Centre, Karen Blixen Museum, and vibrant markets.', price: 8500, duration: 1, category: 'City Tour', guide_name: 'Samuel Kariuki', guide_verified: false, avg_rating: 4.3, review_count: 15 },
  { id: 5, title: 'Amboseli Elephant Safari', destination: 'Amboseli', description: 'Observe huge elephant herds with Mount Kilimanjaro as your backdrop in this iconic Kenyan park.', price: 38000, duration: 2, category: 'Safari', guide_name: 'Grace Wanjiku', guide_verified: true, avg_rating: 4.7, review_count: 33 },
  { id: 6, title: 'Zanzibar Spice & Beach Tour', destination: 'Zanzibar', description: 'Explore spice farms, Stone Town heritage sites, and relax on the white-sand beaches of Zanzibar.', price: 55000, duration: 5, category: 'Cultural', guide_name: 'Ali Hamad', guide_verified: true, avg_rating: 4.9, review_count: 57 },
];

export default Listings;