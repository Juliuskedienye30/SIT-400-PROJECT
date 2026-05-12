import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'traveler' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Calculate password strength
  const passwordStrength = useMemo(() => {
    const pwd = form.password;
    let strength = 0;
    let feedback = [];

    if (pwd.length >= 6) strength++;
    else feedback.push('At least 6 characters');

    if (pwd.length >= 12) strength++;
    else if (pwd.length > 0) feedback.push('Longer passwords are stronger');

    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    else if (pwd.length > 0) feedback.push('Mix uppercase and lowercase');

    if (/[0-9]/.test(pwd)) strength++;
    else if (pwd.length > 0) feedback.push('Add numbers');

    if (/[!@#$%^&*]/.test(pwd)) strength++;
    else if (pwd.length > 0) feedback.push('Add special characters');

    const levels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    return {
      score: strength,
      label: levels[strength],
      feedback: feedback.slice(0, 2),
      color: strength <= 1 ? '#ef4444' : strength === 2 ? '#f97316' : strength === 3 ? '#eab308' : strength === 4 ? '#84cc16' : '#22c55e'
    };
  }, [form.password]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'Please enter your full name';
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!form.password) {
      newErrors.password = 'Password is required';
    } else if (form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (form.password !== form.confirm) {
      newErrors.confirm = 'Passwords do not match';
    }

    if (!agreedToTerms) {
      newErrors.terms = 'You must agree to the terms & conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      const { name, email, password, role } = form;
      await register({ name, email, password, role });
      navigate('/dashboard');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page page">
      <div className="auth-bg">
        <div className="auth-orb auth-orb-teal" />
      </div>
      <div className="auth-container">
        <div className="auth-card card">
          <div className="auth-header">
            <Link to="/" className="auth-logo">✦ TravelHub</Link>
            <h2>Create account</h2>
            <p>Join thousands of travelers & guides exploring the world</p>
          </div>

          {errors.submit && <div className="alert alert-error">⚠️ {errors.submit}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <div className="input-wrapper">
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Kamau"
                  className={errors.name ? 'input-error' : ''}
                  autoComplete="name"
                />
                {form.name && !errors.name && <span className="input-check">✓</span>}
              </div>
              {errors.name && <span className="error-text">⚠️ {errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email address *</label>
              <div className="input-wrapper">
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={errors.email ? 'input-error' : ''}
                  autoComplete="email"
                />
                {form.email && !errors.email && <span className="input-check">✓</span>}
              </div>
              {errors.email && <span className="error-text">⚠️ {errors.email}</span>}
            </div>

            <div className="form-group">
              <label>I am a... *</label>
              <div className="role-selector">
                {['traveler', 'guide'].map(role => (
                  <button
                    type="button"
                    key={role}
                    className={`role-btn ${form.role === role ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, role })}
                  >
                    <span>{role === 'traveler' ? '🧳' : '🗺️'}</span>
                    <div>
                      <strong>{role === 'traveler' ? 'Traveler' : 'Tour Guide'}</strong>
                      <p className="role-desc">{role === 'traveler' ? 'Book amazing tours' : 'Create & manage tours'}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <div className="input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  className={errors.password ? 'input-error' : ''}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '👁' : '👁‍🗨'}
                </button>
              </div>
              {errors.password && <span className="error-text">⚠️ {errors.password}</span>}
              
              {form.password && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div 
                      className="strength-fill" 
                      style={{ width: `${(passwordStrength.score / 5) * 100}%`, backgroundColor: passwordStrength.color }}
                    ></div>
                  </div>
                  <span className="strength-label" style={{ color: passwordStrength.color }}>
                    {passwordStrength.label || 'Very Weak'}
                  </span>
                  {passwordStrength.feedback.length > 0 && (
                    <div className="strength-feedback">
                      {passwordStrength.feedback.map((tip, i) => (
                        <p key={i}>• {tip}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirm">Confirm Password *</label>
              <div className="input-wrapper">
                <input
                  id="confirm"
                  type={showConfirm ? 'text' : 'password'}
                  name="confirm"
                  value={form.confirm}
                  onChange={handleChange}
                  placeholder="Repeat your password"
                  className={errors.confirm ? 'input-error' : ''}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowConfirm(!showConfirm)}
                  title={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? '👁' : '👁‍🗨'}
                </button>
              </div>
              {errors.confirm && <span className="error-text">⚠️ {errors.confirm}</span>}
              {form.confirm && form.password === form.confirm && !errors.confirm && (
                <span className="success-text">✓ Passwords match</span>
              )}
            </div>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  if (errors.terms) {
                    setErrors(prev => ({ ...prev, terms: '' }));
                  }
                }}
              />
              <span>I agree to the Terms & Conditions and Privacy Policy *</span>
            </label>
            {errors.terms && <div className="error-text">⚠️ {errors.terms}</div>}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading || !form.name || !form.email || !form.password}
            >
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <div className="auth-footer">
            <p>Already have an account? <Link to="/login" className="link-highlight">Sign in →</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;