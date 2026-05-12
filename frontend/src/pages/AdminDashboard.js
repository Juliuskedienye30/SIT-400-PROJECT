import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/Dashboard.css";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [notifications, setNotifications] = useState([]);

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

        // Fetch notifications
        const notifResponse = await fetch("/api/admin/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (notifResponse.ok) {
          const notifData = await notifResponse.json();
          setNotifications(notifData);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleVerifyGuide = async (guideId, action, note = "") => {
    try {
      const token = localStorage.getItem("token");
      const url = `/api/admin/guides/${guideId}/${action === "approve" ? "approve" : "reject"}`;
      const response = await fetch(url, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ admin_note: note }),
      });

      if (!response.ok) throw new Error(`Failed to ${action} guide`);

      alert(`Guide ${action}d successfully!`);
      // Refresh dashboard
      window.location.reload();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleMarkNotificationRead = async (notificationId) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`/api/admin/notifications/${notificationId}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(
        notifications.map((n) =>
          n.id === notificationId ? { ...n, is_read: true } : n
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="dashboard-container"><p>Loading...</p></div>;
  if (error) return <div className="dashboard-container"><p className="error">Error: {error}</p></div>;

  const stats = dashboardData?.stats || {};
  const pendingVerifications = dashboardData?.pending_verifications || [];
  const recentActivities = dashboardData?.recent_activities || {};

  return (
    <div className="dashboard-container admin-dashboard">
      <h1>Admin Dashboard 🛡️</h1>

      {/* Notifications Alert */}
      {notifications.filter((n) => !n.is_read).length > 0 && (
        <div className="alert alert-info">
          You have {notifications.filter((n) => !n.is_read).length} unread notifications
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === "verifications" ? "active" : ""}`}
          onClick={() => setActiveTab("verifications")}
        >
          Guide Verifications ({stats.pending_verifications || 0})
        </button>
        <button
          className={`tab-btn ${activeTab === "notifications" ? "active" : ""}`}
          onClick={() => setActiveTab("notifications")}
        >
          Notifications
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div>
          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{stats.users?.total || 0}</h3>
              <p>Total Users</p>
              <small>👤 Travelers: {stats.users?.travelers}</small>
              <small>🎯 Guides: {stats.users?.guides}</small>
            </div>
            <div className="stat-card">
              <h3>{stats.bookings?.total || 0}</h3>
              <p>Total Bookings</p>
              <small>✅ Confirmed: {stats.bookings?.confirmed}</small>
              <small>⏳ Pending: {stats.bookings?.pending}</small>
            </div>
            <div className="stat-card">
              <h3>Ksh {(stats.revenue || 0).toLocaleString()}</h3>
              <p>Total Revenue</p>
              <small>Avg Booking: Ksh {Math.round((stats.revenue || 0) / Math.max(stats.bookings?.total || 1, 1))}</small>
            </div>
            <div className="stat-card">
              <h3>{stats.listings || 0}</h3>
              <p>Active Listings</p>
              <small>Verified Guides: {stats.users?.verified_guides}</small>
            </div>
          </div>

          {/* Revenue & Activities */}
          <div className="admin-sections">
            <div className="section">
              <h2>Recent Activities</h2>
              <div className="activities-list">
                <h3>Latest Bookings</h3>
                {recentActivities.bookings?.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="activity-item">
                    <p>
                      <strong>Booking #{booking.id}</strong>: {booking.tour_title}
                    </p>
                    <p>Amount: Ksh {booking.amount.toLocaleString()}</p>
                    <span className={`status ${booking.status}`}>{booking.status}</span>
                  </div>
                ))}

                <h3 style={{ marginTop: "20px" }}>Recent Verifications</h3>
                {recentActivities.verifications?.slice(0, 5).map((verification) => (
                  <div key={verification.id} className="activity-item">
                    <p>
                      <strong>Verification for {verification.guide_name}</strong>
                    </p>
                    <p>Email: {verification.email}</p>
                    <span className={`status ${verification.status}`}>
                      {verification.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Verifications Tab */}
      {activeTab === "verifications" && (
        <div className="section">
          <h2>Pending Guide Verifications</h2>
          {pendingVerifications.length > 0 ? (
            <div className="verifications-list">
              {pendingVerifications.map((verification) => (
                <div key={verification.id} className="verification-card">
                  <h3>{verification.guide_name}</h3>
                  <p>Email: {verification.email}</p>
                  <p>Document Type: {verification.doc_type}</p>
                  <p>Submitted: {new Date(verification.submitted_at).toLocaleDateString()}</p>
                  
                  {verification.doc_path && (
                    <div className="document-preview">
                      <img
                        src={verification.doc_path}
                        alt="Verification document"
                        style={{ maxWidth: "200px", marginTop: "10px" }}
                      />
                    </div>
                  )}

                  <div className="verification-actions">
                    <button
                      className="btn btn-success"
                      onClick={() =>
                        handleVerifyGuide(
                          verification.guide_id,
                          "approve"
                        )
                      }
                    >
                      Approve
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => {
                        const reason = prompt("Reason for rejection:");
                        if (reason) {
                          handleVerifyGuide(
                            verification.guide_id,
                            "reject",
                            reason
                          );
                        }
                      }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">No pending verifications</p>
          )}
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === "notifications" && (
        <div className="section">
          <h2>Admin Notifications</h2>
          {notifications.length > 0 ? (
            <div className="notifications-list">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-item ${
                    notification.is_read ? "read" : "unread"
                  }`}
                >
                  <div className="notification-content">
                    <h4>{notification.title}</h4>
                    <p>{notification.message}</p>
                    <small>{new Date(notification.created_at).toLocaleString()}</small>
                  </div>
                  {!notification.is_read && (
                    <button
                      className="btn btn-small"
                      onClick={() => handleMarkNotificationRead(notification.id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">No notifications</p>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
