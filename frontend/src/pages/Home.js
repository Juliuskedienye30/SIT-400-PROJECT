import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
//import "./index.css";

const FEATURES = [
  { icon: "✦", title: "Verified Guides", desc: "Every guide passes our DQA document review before going live." },
  { icon: "◈", title: "Secure Payments", desc: "Pay with MPESA STK push — instant and mobile-first." },
  { icon: "◎", title: "Trusted Reviews", desc: "Ratings left only by travelers who completed the trip." },
];

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      {/* Hero */}
      <section className="home__hero">
        <div className="home__hero-glow" />
        <div className="home__hero-content">
          <span className="home__hero-tag">Verification-First Platform</span>
          <h1 className="home__hero-title">
            Explore Africa with <br />
            <span className="home__hero-accent">Trusted Guides</span>
          </h1>
          <p className="home__hero-sub">
            Discover verified local tour guides, book your adventure, and pay
            securely — all in one place.
          </p>
          <div className="home__hero-cta">
            <Link to="/listings" className="btn btn-primary">Browse Listings</Link>
            {!user && (
              <Link to="/register" className="btn btn-outline">Join as a Guide</Link>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="home__features container">
        <h2 className="home__section-title">Why TravelHub?</h2>
        <div className="home__features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="card home__feature-card">
              <span className="home__feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      {!user && (
        <section className="home__banner container">
          <div className="home__banner-inner card">
            <h2>Ready to list your tours?</h2>
            <p>Register as a guide, get verified, and start earning.</p>
            <Link to="/register" className="btn btn-primary">Get Started</Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;