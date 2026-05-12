import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingService, listingService, verificationService } from '../services/bookingService';
//import './index.css';

/* ─── TRAVELER DASHBOARD ─── */
const TravelerDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratingModal, setRatingModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');

  useEffect(() => {
    bookingService.getMyBookings()
      .then(d => setBookings(d.bookings || d || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const submitRating = async () => {
    try {
      await bookingService.rateGuide(ratingModal.id, rating, review);
      setRatingModal(null);
      setBookings(prev => prev.map(b => b.id === ratingModal.id ? { ...b, rated: true } : b));
    } catch { alert('Rating failed. Try again.'); }
  };

  const statusColor = { confirmed: 'badge-approved', pending: 'badge-pending', cancelled: 'badge-rejected' };

  if (loading) return <div className="loading"><div className="spinner" />Loading bookings...</div>;

  return (
    <div className="dash-section">
      <div className="dash-section-header">
        <h2>My Bookings</h2>
        <Link to="/listings" className="btn btn-primary btn-sm">+ New Booking</Link>
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🗺️</div>
          <h3>No bookings yet</h3>
          <p>Explore verified tours and book your first adventure</p>
          <Link to="/listings" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Tours</Link>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map(b => (
            <div className="booking-item card" key={b.id}>
              <div className="booking-emoji">
                {b.category === 'Safari' ? '🦁' : b.category === 'Beach' ? '🏖️' : '🗺️'}
              </div>
              <div className="booking-info">
                <h4>{b.tour_title || b.listing?.title || 'Tour'}</h4>
                <div className="booking-meta-row">
                  <span>📍 {b.destination}</span>
                  <span>📅 {b.start_date}</span>
                  <span>👥 {b.num_people} person{b.num_people > 1 ? 's' : ''}</span>
                </div>
              </div>
              <div className="booking-right">
                <span className={`badge ${statusColor[b.status] || 'badge-pending'}`}>{b.status}</span>
                <div className="booking-price">KES {Number(b.total_amount).toLocaleString()}</div>
                {b.status === 'confirmed' && !b.rated && (
                  <button className="btn btn-secondary btn-sm" onClick={() => setRatingModal(b)}>
                    ⭐ Rate Guide
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rating Modal */}
      {ratingModal && (
        <div className="modal-overlay" onClick={() => setRatingModal(null)}>
          <div className="modal-box card" onClick={e => e.stopPropagation()}>
            <h3>Rate Your Experience</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>{ratingModal.tour_title}</p>
            <div className="star-picker">
              {[1,2,3,4,5].map(s => (
                <button key={s} className={`star-btn ${s <= rating ? 'active' : ''}`} onClick={() => setRating(s)}>★</button>
              ))}
            </div>
            <div className="form-group" style={{ marginTop: 16 }}>
              <label>Review (optional)</label>
              <textarea rows={3} value={review} onChange={e => setReview(e.target.value)} placeholder="Share your experience..." />
            </div>
            <div style={{ display:'flex', gap:10, marginTop:8 }}>
              <button className="btn btn-primary" onClick={submitRating}>Submit Rating</button>
              <button className="btn btn-secondary" onClick={() => setRatingModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── GUIDE DASHBOARD ─── */
const GuideDashboard = () => {
  const [listings, setListings] = useState([]);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title:'', destination:'', description:'', price:'', duration:'', category:'Safari' });
  const [submitting, setSubmitting] = useState(false);
  const [docFile, setDocFile] = useState(null);

  useEffect(() => {
    Promise.all([
      listingService.getMyListings().catch(() => []),
      verificationService.getStatus().catch(() => null),
    ]).then(([listData, verData]) => {
      setListings(listData.listings || listData || []);
      setVerification(verData);
    }).finally(() => setLoading(false));
  }, []);

  const handleCreateListing = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await listingService.create(form);
      const data = await listingService.getMyListings();
      setListings(data.listings || data || []);
      setShowForm(false);
      setForm({ title:'', destination:'', description:'', price:'', duration:'', category:'Safari' });
      alert('Tour listing created successfully!');
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to create listing.';
      alert(errorMsg);
      console.error('Listing creation error:', err);
    }
    finally { setSubmitting(false); }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await listingService.delete(id);
      setListings(prev => prev.filter(l => l.id !== id));
      alert('Listing deleted successfully.');
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to delete listing.';
      alert(errorMsg);
      console.error('Delete error:', err);
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!docFile) {
      alert('Please select a document to upload.');
      return;
    }
    const fd = new FormData();
    fd.append('document', docFile);
    try {
      await verificationService.uploadDocuments(fd);
      const v = await verificationService.getStatus();
      setVerification(v);
      setDocFile(null);
      alert('Documents submitted for review!');
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Upload failed. Try again.';
      alert(errorMsg);
      console.error('Upload error:', err);
    }
  };

  if (loading) return <div className="loading"><div className="spinner" />Loading...</div>;

  const vStatus = verification?.status || 'not_submitted';

  return (
    <div className="dash-section">
      {/* Verification Status Banner */}
      <div className={`verification-banner ${vStatus}`}>
        <div className="vb-icon">
          {vStatus === 'approved' ? '✅' : vStatus === 'pending' ? '⏳' : vStatus === 'rejected' ? '❌' : '📄'}
        </div>
        <div className="vb-text">
          <strong>
            {vStatus === 'approved' ? 'You are DQA Verified!' :
             vStatus === 'pending' ? 'Verification Under Review' :
             vStatus === 'rejected' ? 'Verification Rejected' :
             'Complete Your Verification'}
          </strong>
          <p>
            {vStatus === 'approved' ? 'Your verified badge is active. Travelers trust you.' :
             vStatus === 'pending' ? 'Admin is reviewing your documents. You\'ll be notified soon.' :
             vStatus === 'rejected' ? `Reason: ${verification?.notes || 'Documents did not meet requirements.'}` :
             'Upload your ID and certification to get the verified badge.'}
          </p>
        </div>
        {(vStatus === 'not_submitted' || vStatus === 'rejected') && (
          <form onSubmit={handleUploadDoc} className="vb-upload">
            <input type="file" onChange={e => setDocFile(e.target.files[0])} accept=".pdf,.jpg,.png" />
            <button type="submit" className="btn btn-primary btn-sm">Upload Document</button>
          </form>
        )}
      </div>

      {/* Listings */}
      <div className="dash-section-header" style={{ marginTop: 32 }}>
        <h2>My Tour Listings</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Listing'}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <form className="card listing-form" onSubmit={handleCreateListing}>
          <h3>New Tour Listing</h3>
          <div className="grid-2">
            <div className="form-group">
              <label>Tour Title</label>
              <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Amazing Safari Experience" required />
            </div>
            <div className="form-group">
              <label>Destination</label>
              <input value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})} placeholder="Masai Mara" required />
            </div>
            <div className="form-group">
              <label>Price per Person (KES)</label>
              <input type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="45000" required />
            </div>
            <div className="form-group">
              <label>Duration (days)</label>
              <input type="number" value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})} placeholder="3" required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
                {['Safari','Mountain','Beach','Cultural','City Tour','Adventure'].map(c=>(
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe what makes this tour special..." required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Listing'}
          </button>
        </form>
      )}

      {/* Listings Table */}
      {listings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🗺️</div>
          <h3>No listings yet</h3>
          <p>Create your first tour package to attract travelers</p>
        </div>
      ) : (
        <div className="table-card card">
          <table>
            <thead>
              <tr><th>Title</th><th>Destination</th><th>Price</th><th>Duration</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {listings.map(l => (
                <tr key={l.id}>
                  <td><strong>{l.title}</strong></td>
                  <td>{l.destination}</td>
                  <td>KES {Number(l.price).toLocaleString()}</td>
                  <td>{l.duration} days</td>
                  <td>
                    <div style={{ display:'flex', gap:8 }}>
                      <Link to={`/listings/${l.id}`} className="btn btn-secondary btn-sm">View</Link>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteListing(l.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* ─── MAIN DASHBOARD ─── */
const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="page dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Welcome back, <em>{user?.name?.split(' ')[0]}</em> 👋</h1>
            <p>
              {user?.role === 'guide' ? 'Manage your tours, verification, and bookings' :
               user?.role === 'admin' ? 'Admin dashboard — manage the platform' :
               'Track your bookings and explore new adventures'}
            </p>
          </div>
          <div className="user-role-badge">
            <span className="role-icon">
              {user?.role === 'guide' ? '🗺️' : user?.role === 'admin' ? '⚙️' : '🧳'}
            </span>
            <div>
              <div className="role-name">{user?.name}</div>
              <div className="role-tag">{user?.role}</div>
            </div>
          </div>
        </div>

        {user?.role === 'guide' ? <GuideDashboard /> : <TravelerDashboard />}
      </div>
    </div>
  );
};

export default Dashboard;