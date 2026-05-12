import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/Dashboard.css";

const TravelerDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("upcoming");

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
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleRateBooking = async (bookingId) => {
    const rating = prompt("Rate this tour (1-5 stars):");
    const review = prompt("Add a review (optional):");

    if (!rating) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/bookings/${bookingId}/rate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rating: parseInt(rating),
          review: review || "",
        }),
      });

      if (!response.ok) throw new Error("Failed to submit rating");
      alert("Thank you for your review!");
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  if (loading) return <div className="dashboard-container"><p>Loading...</p></div>;
  if (error) return <div className="dashboard-container"><p className="error">Error: {error}</p></div>;

  const stats = dashboardData?.stats || {};
  const upcomingTrips = dashboardData?.upcomingTrips || [];
  const recentBookings = dashboardData?.recent_bookings || [];

  return (
    <div className="dashboard-container">
      <h1>Welcome, {user?.name}! ✈️</h1>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.total_bookings || 0}</h3>
          <p>Total Bookings</p>
        </div>
        <div className="stat-card">
          <h3>{stats.completed_bookings || 0}</h3>
          <p>Completed Trips</p>
        </div>
        <div className="stat-card">
          <h3>Ksh {(stats.total_spent || 0).toLocaleString()}</h3>
          <p>Amount Spent</p>
        </div>
        <div className="stat-card">
          <h3>{stats.reviews_given || 0}</h3>
          <p>Reviews Given</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "upcoming" ? "active" : ""}`}
          onClick={() => setActiveTab("upcoming")}
        >
          Upcoming Trips
        </button>
        <button
          className={`tab-btn ${activeTab === "past" ? "active" : ""}`}
          onClick={() => setActiveTab("past")}
        >
          Past Trips
        </button>
      </div>

      {/* Upcoming Trips */}
      {activeTab === "upcoming" && (
        <div className="section">
          <h2>🎯 Upcoming Trips</h2>
          {upcomingTrips.length > 0 ? (
            <div className="bookings-grid">
              {upcomingTrips.map((booking) => (
                <div key={booking.id} className="booking-card">
                  <div className="booking-header">
                    <h3>{booking.tour_title}</h3>
                    <span className={`status ${booking.status}`}>{booking.status}</span>
                  </div>
                  <p className="destination">📍 {booking.destination}</p>
                  <p className="category">{booking.category}</p>
                  <p className="date">📅 {new Date(booking.date).toLocaleDateString()}</p>
                  <p className="guests">👥 {booking.guests} guests</p>
                  <p className="amount">Ksh {booking.amount.toLocaleString()}</p>
                  <div className="booking-actions">
                    {booking.status === "pending" && (
                      <button className="btn btn-primary">Pay Now</button>
                    )}
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleRateBooking(booking.id)}
                    >
                      Leave Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">No upcoming trips. Start booking your next adventure!</p>
          )}
        </div>
      )}

      {/* Past Trips */}
      {activeTab === "past" && (
        <div className="section">
          <h2>📚 Past Trips</h2>
          {recentBookings.filter((b) => b.status === "confirmed").length > 0 ? (
            <div className="bookings-grid">
              {recentBookings
                .filter((b) => b.status === "confirmed")
                .map((booking) => (
                  <div key={booking.id} className="booking-card">
                    <div className="booking-header">
                      <h3>{booking.tour_title}</h3>
                      <span className={`status ${booking.status}`}>{booking.status}</span>
                    </div>
                    <p className="destination">📍 {booking.destination}</p>
                    <p className="category">{booking.category}</p>
                    <p className="date">📅 {new Date(booking.date).toLocaleDateString()}</p>
                    <p className="guests">👥 {booking.guests} guests</p>
                    <p className="amount">Ksh {booking.amount.toLocaleString()}</p>
                    <div className="booking-actions">
                      <button
                        className="btn btn-secondary"
                        onClick={() => handleRateBooking(booking.id)}
                      >
                        Leave Review
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="empty-message">No past trips yet.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default TravelerDashboard;
