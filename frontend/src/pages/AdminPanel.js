import React, { useState, useEffect } from 'react';
import { adminService, verificationService } from '../services/bookingService';
//import './AdminPanel.css';

const TABS = ['Overview', 'Verifications', 'Users', 'Bookings'];

const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card card">
    <div className="stat-card-icon" style={{ background: `${color}15`, color }}>{icon}</div>
    <div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
    </div>
  </div>
);

const AdminPanel = () => {
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [verifications, setVerifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewNotes, setReviewNotes] = useState({});

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      const [s, v, u, b] = await Promise.all([
        adminService.getStats().catch(() => ({})),
        verificationService.getAllPending().catch(() => []),
        adminService.getAllUsers().catch(() => []),
        adminService.getAllBookings().catch(() => []),
      ]);
      setStats(s.stats || s || DEMO_STATS);
      setVerifications(v.verifications || v || DEMO_VERIFICATIONS);
      setUsers(u.users || u || DEMO_USERS);
      setBookings(b.bookings || b || DEMO_BOOKINGS);
      setLoading(false);
    };
    loadAll();
  }, []);

  const handleReview = async (id, action) => {
    try {
      await verificationService.review(id, action, reviewNotes[id] || '');
      setVerifications(prev => prev.filter(v => v.id !== id));
    } catch { alert('Review action failed.'); }
  };

  if (loading) return (
    <div className="page loading" style={{ minHeight: '100vh' }}>
      <div className="spinner" /> Loading admin data...
    </div>
  );

  return (
    <div className="page admin-page">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1>⚙️ Admin Panel</h1>
            <p>Manage the TravelHub platform</p>
          </div>
          <div className="admin-badge badge badge-verified">Super Admin</div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {TABS.map(t => (
            <button
              key={t}
              className={`admin-tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
              {t === 'Verifications' && verifications.length > 0 && (
                <span className="tab-badge">{verifications.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'Overview' && (
          <div className="tab-content">
            <div className="stats-cards">
              <StatCard icon="👥" label="Total Users" value={stats?.total_users || 0} color="#f5a623" />
              <StatCard icon="✅" label="Verified Guides" value={stats?.verified_guides || 0} color="#22c55e" />
              <StatCard icon="📅" label="Total Bookings" value={stats?.total_bookings || 0} color="#2dd4bf" />
              <StatCard icon="⏳" label="Pending Verifications" value={verifications.length} color="#ef4444" />
            </div>
            <div className="admin-quick card">
              <h3>Quick Actions</h3>
              <div className="quick-actions">
                <button className="quick-btn" onClick={() => setTab('Verifications')}>
                  <span>📄</span> Review Verifications ({verifications.length} pending)
                </button>
                <button className="quick-btn" onClick={() => setTab('Users')}>
                  <span>👥</span> Manage Users ({users.length} total)
                </button>
                <button className="quick-btn" onClick={() => setTab('Bookings')}>
                  <span>📅</span> View All Bookings ({bookings.length} total)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Verifications */}
        {tab === 'Verifications' && (
          <div className="tab-content">
            <h2>Pending Verifications</h2>
            {verifications.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✅</div>
                <h3>All caught up!</h3>
                <p>No pending verifications to review</p>
              </div>
            ) : (
              <div className="verification-list">
                {verifications.map(v => (
                  <div className="verification-card card" key={v.id}>
                    <div className="vc-header">
                      <div className="vc-guide">
                        <div className="guide-avatar">{v.guide_name?.[0] || 'G'}</div>
                        <div>
                          <strong>{v.guide_name}</strong>
                          <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{v.guide_email}</div>
                        </div>
                      </div>
                      <div>
                        <span className="badge badge-pending">Pending</span>
                        <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:4 }}>{v.submitted_at}</div>
                      </div>
                    </div>
                    <div className="vc-doc">
                      📄 Document: <strong>{v.document_name || 'ID & Certificate'}</strong>
                    </div>
                    <div className="form-group" style={{ marginTop: 14 }}>
                      <label>Review Notes (optional)</label>
                      <input
                        value={reviewNotes[v.id] || ''}
                        onChange={e => setReviewNotes({ ...reviewNotes, [v.id]: e.target.value })}
                        placeholder="Reason for rejection or approval notes..."
                      />
                    </div>
                    <div className="vc-actions">
                      <button className="btn btn-success" onClick={() => handleReview(v.id, 'approve')}>
                        ✅ Approve
                      </button>
                      <button className="btn btn-danger" onClick={() => handleReview(v.id, 'reject')}>
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users */}
        {tab === 'Users' && (
          <div className="tab-content">
            <h2>All Users</h2>
            <div className="table-card card">
              <table>
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th></tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                          <div className="guide-avatar">{u.name?.[0]}</div>
                          <strong>{u.name}</strong>
                        </div>
                      </td>
                      <td style={{ color:'var(--text-muted)' }}>{u.email}</td>
                      <td>
                        <span className="role-pill" data-role={u.role}>{u.role}</span>
                      </td>
                      <td>
                        {u.is_verified
                          ? <span className="badge badge-verified">✦ Verified</span>
                          : <span className="badge badge-pending">Unverified</span>}
                      </td>
                      <td style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>{u.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Bookings */}
        {tab === 'Bookings' && (
          <div className="tab-content">
            <h2>All Bookings</h2>
            <div className="table-card card">
              <table>
                <thead>
                  <tr><th>Tour</th><th>Traveler</th><th>Date</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id}>
                      <td><strong>{b.tour_title || 'Tour'}</strong></td>
                      <td style={{ color:'var(--text-muted)' }}>{b.traveler_name}</td>
                      <td style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>{b.start_date}</td>
                      <td style={{ color:'var(--accent)', fontWeight:700 }}>KES {Number(b.total_amount || 0).toLocaleString()}</td>
                      <td>
                        <span className={`badge ${
                          b.status === 'confirmed' ? 'badge-approved' :
                          b.status === 'cancelled' ? 'badge-rejected' : 'badge-pending'}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* Demo data */
const DEMO_STATS = { total_users: 142, verified_guides: 38, total_bookings: 217 };
const DEMO_VERIFICATIONS = [
  { id: 1, guide_name: 'Moses Kipchoge', guide_email: 'moses@email.com', submitted_at: '2025-01-10', document_name: 'Kenya Tourism Authority License' },
  { id: 2, guide_name: 'Amina Wanjiku', guide_email: 'amina@email.com', submitted_at: '2025-01-11', document_name: 'National ID + Guide Certificate' },
];
const DEMO_USERS = [
  { id:1, name:'James Omondi', email:'james@email.com', role:'guide', is_verified:true, created_at:'2024-11-01' },
  { id:2, name:'Sarah Mutua', email:'sarah@email.com', role:'traveler', is_verified:false, created_at:'2024-12-15' },
  { id:3, name:'Ali Hassan', email:'ali@email.com', role:'guide', is_verified:true, created_at:'2024-10-20' },
];
const DEMO_BOOKINGS = [
  { id:1, tour_title:'Masai Mara Safari', traveler_name:'Sarah Mutua', start_date:'2025-02-14', total_amount:45000, status:'confirmed' },
  { id:2, tour_title:'Kilimanjaro Trek', traveler_name:'Tom Njoroge', start_date:'2025-03-01', total_amount:120000, status:'pending' },
];

export default AdminPanel;