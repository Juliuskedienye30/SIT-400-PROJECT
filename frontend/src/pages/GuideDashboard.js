import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import GuideVerificationUpload from "../components/GuideVerificationUpload";
import "../styles/Dashboard.css";

const GuideDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateListing, setShowCreateListing] = useState(false);
  const [editingListingId, setEditingListingId] = useState(null);
  const [newListing, setNewListing] = useState({
    title: "",
    destination: "",
    description: "",
    category: "Tour",
    price: "",
    duration: "",
    max_guests: "10",
    image_url: "",
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("/api/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Failed to load dashboard");
        const data = await response.json();
        setDashboardData(data);
        setListings(data.listings_summary || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newListing),
      });

      if (!response.ok) throw new Error("Failed to create listing");

      setShowCreateListing(false);
      setNewListing({
        title: "",
        destination: "",
        description: "",
        category: "Tour",
        price: "",
        duration: "",
        max_guests: "10",
        image_url: "",
      });

      // Refresh listings
      const dashResponse = await fetch("/api/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updatedData = await dashResponse.json();
      setDashboardData(updatedData);
      setListings(updatedData.listings_summary || []);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error("Failed to delete listing");

      setListings(listings.filter((l) => l.id !== listingId));
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleEditListing = (listing) => {
    setEditingListingId(listing.id);
    setNewListing({
      title: listing.title,
      destination: listing.destination,
      description: listing.description,
      category: listing.category,
      price: listing.price,
      duration: listing.duration,
      max_guests: listing.max_guests,
      image_url: listing.image_url,
    });
    setShowCreateListing(true);
  };

  const handleSaveListing = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const method = editingListingId ? "PUT" : "POST";
      const url = editingListingId ? `/api/listings/${editingListingId}` : "/api/listings";

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newListing),
      });

      if (!response.ok) throw new Error("Failed to save listing");

      setShowCreateListing(false);
      setEditingListingId(null);
      setNewListing({
        title: "",
        destination: "",
        description: "",
        category: "Tour",
        price: "",
        duration: "",
        max_guests: "10",
        image_url: "",
      });

      // Refresh listings
      const dashResponse = await fetch("/api/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updatedData = await dashResponse.json();
      setDashboardData(updatedData);
      setListings(updatedData.listings_summary || []);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  if (loading) return <div className="dashboard-container"><p>Loading...</p></div>;
  if (error) return <div className="dashboard-container"><p className="error">Error: {error}</p></div>;

  const stats = dashboardData?.stats || {};
  const verificationStatus = dashboardData?.verification_status || "not_submitted";
  const isVerified = dashboardData?.is_verified;

  return (
    <div className="dashboard-container">
      <h1>Welcome, {user?.name}! 🎯</h1>

      {/* Verification Status */}
      <div className={`verification-banner ${isVerified ? "verified" : "pending"}`}>
        <h3>Verification Status</h3>
        <p>
          {isVerified
            ? "✅ You are verified! Your listings are visible to all users."
            : `⏳ Status: ${verificationStatus.toUpperCase()}`}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.active_listings || 0}</h3>
          <p>Active Listings</p>
        </div>
        <div className="stat-card">
          <h3>{stats.total_bookings || 0}</h3>
          <p>Total Bookings</p>
        </div>
        <div className="stat-card">
          <h3>Ksh {(stats.total_earnings || 0).toLocaleString()}</h3>
          <p>Total Earnings</p>
        </div>
      </div>

      {/* Verification Section */}
      <GuideVerificationUpload />

      {/* My Listings */}
      <div className="section">
        <div className="section-header">
          <h2>My Listings</h2>
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditingListingId(null);
              setShowCreateListing(!showCreateListing);
              if (!showCreateListing) {
                setNewListing({
                  title: "",
                  destination: "",
                  description: "",
                  category: "Tour",
                  price: "",
                  duration: "",
                  max_guests: "10",
                  image_url: "",
                });
              }
            }}
          >
            {showCreateListing ? "Cancel" : "+ New Listing"}
          </button>
        </div>

        {showCreateListing && (
          <form className="create-listing-form" onSubmit={handleSaveListing}>
            <input
              type="text"
              placeholder="Title"
              required
              value={newListing.title}
              onChange={(e) =>
                setNewListing({ ...newListing, title: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Destination"
              required
              value={newListing.destination}
              onChange={(e) =>
                setNewListing({ ...newListing, destination: e.target.value })
              }
            />
            <textarea
              placeholder="Description"
              value={newListing.description}
              onChange={(e) =>
                setNewListing({ ...newListing, description: e.target.value })
              }
            />
            <select
              value={newListing.category}
              onChange={(e) =>
                setNewListing({ ...newListing, category: e.target.value })
              }
            >
              <option value="Tour">Tour</option>
              <option value="Adventure">Adventure</option>
              <option value="Beach">Beach</option>
              <option value="Cultural">Cultural</option>
            </select>
            <input
              type="number"
              placeholder="Price (Ksh)"
              required
              value={newListing.price}
              onChange={(e) =>
                setNewListing({ ...newListing, price: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Duration (e.g., 2 days)"
              value={newListing.duration}
              onChange={(e) =>
                setNewListing({ ...newListing, duration: e.target.value })
              }
            />
            <input
              type="number"
              placeholder="Max Guests"
              value={newListing.max_guests}
              onChange={(e) =>
                setNewListing({ ...newListing, max_guests: e.target.value })
              }
            />
            <input
              type="url"
              placeholder="Image URL"
              value={newListing.image_url}
              onChange={(e) =>
                setNewListing({ ...newListing, image_url: e.target.value })
              }
            />
            <button type="submit" className="btn btn-success">
              {editingListingId ? "Update Listing" : "Create Listing"}
            </button>
          </form>
        )}

        <div className="listings-grid">
          {listings.map((listing) => (
            <div key={listing.id} className="listing-card">
              <img src={listing.image_url || "/placeholder.jpg"} alt={listing.title} />
              <h3>{listing.title}</h3>
              <p className="destination">📍 {listing.destination}</p>
              <p className="category">{listing.category}</p>
              <div className="listing-footer">
                <span className="price">Ksh {listing.price.toLocaleString()}</span>
                <div className="rating">
                  <span>⭐ {listing.avg_rating}</span>
                  <span>({listing.review_count} reviews)</span>
                </div>
              </div>
              <div className="listing-actions">
                <button 
                  className="btn btn-small"
                  onClick={() => handleEditListing(listing)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-small btn-danger"
                  onClick={() => handleDeleteListing(listing.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
        {listings.length === 0 && (
          <p className="empty-message">No listings yet. Create your first listing!</p>
        )}
      </div>

      {/* Recent Bookings */}
      {dashboardData?.recent_bookings?.length > 0 && (
        <div className="section">
          <h2>Recent Bookings</h2>
          <div className="bookings-list">
            {dashboardData.recent_bookings.map((booking) => (
              <div key={booking.id} className="booking-item">
                <h4>{booking.tour_title}</h4>
                <p>Traveler: {booking.listing?.guide_name}</p>
                <p>Date: {new Date(booking.date).toLocaleDateString()}</p>
                <p>Guests: {booking.guests}</p>
                <span className={`status ${booking.status}`}>{booking.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GuideDashboard;
