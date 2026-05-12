import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listingService, bookingService } from '../services/bookingService';
import { useAuth } from '../context/AuthContext';

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, canBook } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentStep, setPaymentStep] = useState(false);
  const [pinStep, setPinStep] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [transactionId, setTransactionId] = useState(null);

  const [form, setForm] = useState({
    start_date: '',
    num_people: 1,
    notes: '',
    phone: '',
    pin: '',
  });

  // Redirect if user cannot book
  useEffect(() => {
    if (!user || !canBook()) {
      navigate('/login', { state: { from: { pathname: `/booking/${id}` } } });
    }
  }, [user, canBook, id, navigate]);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const data = await listingService.getById(id);
        setListing(data.listing || data);
      } catch (err) {
        setErrors({ load: 'Could not load tour details. Please try again.' });
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const total = listing ? listing.price * form.num_people : 0;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  const validateBookingForm = () => {
    const newErrors = {};

    if (!form.start_date) {
      newErrors.start_date = 'Please select a start date';
    } else if (new Date(form.start_date) < new Date(minDate)) {
      newErrors.start_date = 'Please select a future date';
    }

    if (form.num_people < 1) {
      newErrors.num_people = 'At least 1 person required';
    } else if (form.num_people > 20) {
      newErrors.num_people = 'Contact us for groups larger than 20';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePhoneForm = () => {
    const newErrors = {};

    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^(07|01)\d{8}$/.test(form.phone.trim())) {
      newErrors.phone = 'Invalid Kenyan number (format: 07XXXXXXXX)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePin = () => {
    const newErrors = {};

    if (!form.pin.trim()) {
      newErrors.pin = 'Please enter your MPESA PIN';
    } else if (!/^\d{4}$/.test(form.pin.trim())) {
      newErrors.pin = 'PIN must be 4 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateBookingForm()) return;

    setSubmitting(true);
    try {
      const bookingData = {
        listing_id: id,
        start_date: form.start_date,
        num_people: form.num_people,
        notes: form.notes,
        total_amount: total,
      };
      const res = await bookingService.createBooking(bookingData);
      setListing(prev => ({ ...prev, booking_id: res.booking?.id || res.id }));
      setPaymentStep(true);
      setErrors({});
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Booking failed. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!validatePhoneForm()) return;

    setSubmitting(true);
    try {
      const response = await bookingService.initiatePayment(listing.booking_id, form.phone);
      setTransactionId(response.transactionId);
      setPinStep(true);
      setErrors({});
    } catch (err) {
      setErrors({ payment: err.response?.data?.message || 'Payment initiation failed. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();

    if (!validatePin()) return;

    setSubmitting(true);
    try {
      await bookingService.confirmPayment(listing.booking_id, form.pin);
      setSuccess(true);
      setErrors({});
    } catch (err) {
      setErrors({ pin: err.response?.data?.message || 'PIN confirmation failed. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="page loading"><div className="spinner" />Loading tour details...</div>;
  }

  if (!listing) {
    return (
      <div className="page booking-page">
        <div className="container">
          <div className="booking-success card">
            <div className="success-icon">❌</div>
            <h2>Tour Not Found</h2>
            <p>The tour you're trying to book is no longer available.</p>
            <button className="btn btn-primary" onClick={() => navigate('/listings')}>
              Browse Other Tours
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="page booking-page">
        <div className="container">
          <div className="booking-success card">
            <div className="success-icon">✅</div>
            <h2>Booking Confirmed!</h2>
            <p>Your payment has been processed successfully.<br />
              You'll receive a booking confirmation via SMS and email.</p>
            
            <div className="success-details">
              <div className="detail-row">
                <span>Tour</span>
                <strong>{listing?.title}</strong>
              </div>
              <div className="detail-row">
                <span>📍 Location</span>
                <strong>{listing?.destination}</strong>
              </div>
              <div className="detail-row">
                <span>📅 Date</span>
                <strong>{new Date(form.start_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
              </div>
              <div className="detail-row">
                <span>👥 Guests</span>
                <strong>{form.num_people} {form.num_people === 1 ? 'person' : 'people'}</strong>
              </div>
              <div className="detail-row accent">
                <span>💰 Total Amount</span>
                <strong>KES {total.toLocaleString()}</strong>
              </div>
              <div className="detail-row">
                <span>🔔 Transaction ID</span>
                <strong className="mono">{transactionId}</strong>
              </div>
            </div>

            <div className="booking-next-steps">
              <h3>What happens next?</h3>
              <ol>
                <li>Check your email for booking confirmation and tour details</li>
                <li>You'll receive SMS reminders before the tour date</li>
                <li>Meet your guide at the designated location and time</li>
                <li>Enjoy your adventure and share photos!</li>
              </ol>
            </div>

            <button className="btn btn-primary btn-full" onClick={() => navigate('/dashboard/traveler')}>
              View My Bookings
            </button>
            <button className="btn btn-secondary btn-full" style={{ marginTop: 12 }} onClick={() => navigate('/listings')}>
              Browse More Tours
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page booking-page">
      <div className="container">
        <div className="booking-layout">
          {/* FORM */}
          <div className="booking-form-col">
            <div className="card">
              <div className="booking-steps">
                <div className={`step ${!paymentStep ? 'active' : 'completed'}`}>
                  <span className="step-number">1</span>
                  <span className="step-label">Tour Details</span>
                </div>
                <div className="step-divider"></div>
                <div className={`step ${paymentStep && !pinStep ? 'active' : pinStep ? 'completed' : ''}`}>
                  <span className="step-number">2</span>
                  <span className="step-label">Phone</span>
                </div>
                <div className="step-divider"></div>
                <div className={`step ${pinStep ? 'active' : ''}`}>
                  <span className="step-number">3</span>
                  <span className="step-label">PIN</span>
                </div>
              </div>

              {!paymentStep ? (
                <>
                  <h2>📅 Confirm Your Booking</h2>
                  <p className="booking-subtitle">
                    You're about to book {listing.title}. Fill in your details to proceed.
                  </p>

                  {errors.submit && <div className="alert alert-error">⚠️ {errors.submit}</div>}

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                      <label htmlFor="start_date">Start Date *</label>
                      <div className="input-wrapper">
                        <input
                          id="start_date"
                          type="date"
                          value={form.start_date}
                          min={minDate}
                          onChange={e => {
                            setForm({ ...form, start_date: e.target.value });
                            if (errors.start_date) setErrors(prev => ({ ...prev, start_date: '' }));
                          }}
                          className={errors.start_date ? 'input-error' : ''}
                          required
                        />
                        {form.start_date && !errors.start_date && <span className="input-check">✓</span>}
                      </div>
                      {errors.start_date && <span className="error-text">⚠️ {errors.start_date}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="num_people">Number of Travelers *</label>
                      <div className="number-input">
                        <button 
                          type="button" 
                          onClick={() => setForm(f => ({ ...f, num_people: Math.max(1, f.num_people - 1) }))}
                          disabled={form.num_people <= 1}
                          title="Decrease"
                        >
                          −
                        </button>
                        <span id="num_people">{form.num_people}</span>
                        <button 
                          type="button" 
                          onClick={() => setForm(f => ({ ...f, num_people: f.num_people + 1 }))}
                          disabled={form.num_people >= 20}
                          title="Increase"
                        >
                          +
                        </button>
                      </div>
                      {errors.num_people && <span className="error-text">⚠️ {errors.num_people}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="notes">Special Requests (optional)</label>
                      <textarea
                        id="notes"
                        rows={3}
                        value={form.notes}
                        onChange={e => setForm({ ...form, notes: e.target.value })}
                        placeholder="Any dietary requirements, accessibility needs, photography preferences, etc."
                        maxLength="500"
                      />
                      <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {form.notes.length}/500 characters
                      </small>
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" disabled={submitting || !form.start_date}>
                      {submitting ? (
                        <>
                          <span className="spinner-small"></span>
                          Processing...
                        </>
                      ) : (
                        `Continue to Payment · KES ${total.toLocaleString()}`
                      )}
                    </button>
                  </form>
                </>
              ) : !pinStep ? (
                <>
                  <h2>📱 Enter Phone Number</h2>
                  <p className="booking-subtitle">
                    We'll send you an MPESA payment prompt to this number
                  </p>

                  {errors.payment && <div className="alert alert-error">⚠️ {errors.payment}</div>}

                  <form onSubmit={handlePayment} noValidate>
                    <div className="form-group">
                      <label htmlFor="phone">MPESA Phone Number *</label>
                      <div className="input-wrapper">
                        <input
                          id="phone"
                          type="tel"
                          value={form.phone}
                          onChange={e => {
                            setForm({ ...form, phone: e.target.value });
                            if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
                          }}
                          placeholder="e.g. 0712345678"
                          className={errors.phone ? 'input-error' : ''}
                          required
                        />
                        {form.phone && !errors.phone && /^(07|01)\d{8}$/.test(form.phone) && <span className="input-check">✓</span>}
                      </div>
                      {errors.phone && <span className="error-text">⚠️ {errors.phone}</span>}
                    </div>

                    <div className="alert alert-info">
                      ℹ️ You'll receive an MPESA prompt on your phone. Follow the instructions to enter your PIN.
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" disabled={submitting || !form.phone}>
                      {submitting ? (
                        <>
                          <span className="spinner-small"></span>
                          Sending STK Push...
                        </>
                      ) : (
                        `Send Payment Prompt`
                      )}
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary btn-full" 
                      style={{ marginTop: 10 }} 
                      onClick={() => {
                        setPaymentStep(false);
                        setErrors({});
                      }}
                      disabled={submitting}
                    >
                      ← Back to Details
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <h2>💳 Enter Your PIN</h2>
                  <p className="booking-subtitle">
                    Complete your payment by entering your MPESA PIN
                  </p>

                  {errors.pin && <div className="alert alert-error">⚠️ {errors.pin}</div>}

                  <form onSubmit={handlePinSubmit} noValidate>
                    <div className="alert alert-info">
                      📱 You should see an MPESA prompt on your phone. Enter your PIN below to complete the payment of <strong>KES {total.toLocaleString()}</strong>
                    </div>

                    <div className="form-group">
                      <label htmlFor="pin">MPESA PIN *</label>
                      <div className="input-wrapper">
                        <input
                          id="pin"
                          type="password"
                          value={form.pin}
                          onChange={e => {
                            setForm({ ...form, pin: e.target.value });
                            if (errors.pin) setErrors(prev => ({ ...prev, pin: '' }));
                          }}
                          placeholder="Enter 4-digit PIN"
                          maxLength="4"
                          className={errors.pin ? 'input-error' : ''}
                          required
                          inputMode="numeric"
                        />
                      </div>
                      {errors.pin && <span className="error-text">⚠️ {errors.pin}</span>}
                    </div>

                    <button type="submit" className="btn btn-primary btn-full" disabled={submitting || form.pin.length !== 4}>
                      {submitting ? (
                        <>
                          <span className="spinner-small"></span>
                          Confirming Payment...
                        </>
                      ) : (
                        `Confirm Payment`
                      )}
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary btn-full" 
                      style={{ marginTop: 10 }} 
                      onClick={() => {
                        setPinStep(false);
                        setForm(f => ({ ...f, pin: '' }));
                        setErrors({});
                      }}
                      disabled={submitting}
                    >
                      ← Back to Phone
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* SUMMARY */}
          {listing && (
            <div className="booking-summary-col">
              <div className="card booking-summary">
                <div className="summary-img">
                  <span>
                    {listing.category === 'Safari' ? '🦁' :
                     listing.category === 'Beach' ? '🏖️' :
                     listing.category === 'Mountain' ? '🏔️' : '🗺️'}
                  </span>
                </div>
                <h3>{listing.title}</h3>
                <div className="summary-location">📍 {listing.destination}</div>

                {listing.guide_name && (
                  <div className="summary-guide">
                    <div className="guide-avatar">{listing.guide_name?.[0] || 'G'}</div>
                    <div>
                      <div className="guide-name">{listing.guide_name}</div>
                      {listing.guide_verified && <span className="badge badge-verified">✦ Verified Guide</span>}
                    </div>
                  </div>
                )}

                <div className="price-breakdown">
                  <div className="pb-row">
                    <span>Price per person</span>
                    <span>KES {Number(listing.price).toLocaleString()}</span>
                  </div>
                  <div className="pb-row">
                    <span>Number of travelers</span>
                    <span>× {form.num_people}</span>
                  </div>
                  <div className="pb-row pb-total">
                    <span>Total Amount</span>
                    <span>KES {total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="summary-trust">
                  <div className="trust-item">🔒 Secure MPESA payment</div>
                  {listing.guide_verified && <div className="trust-item">✅ Verified guide</div>}
                  <div className="trust-item">📞 24/7 customer support</div>
                  <div className="trust-item">↩️ Easy cancellation</div>
                </div>

                <div className="summary-info">
                  <small>By booking, you agree to our Terms & Conditions. Cancellations can be made up to 48 hours before the tour date for a full refund.</small>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;