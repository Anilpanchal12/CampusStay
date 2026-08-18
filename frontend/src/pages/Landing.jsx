import { Link } from 'react-router-dom';
import './Landing.css';

export default function Landing() {
  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <Link to="/" className="landing-logo">
          <div className="landing-logo-icon">🏛</div>
          HostelHub
        </Link>
        <div className="landing-nav-links">
          <a href="#features" className="landing-link">Features</a>
          <a href="#testimonials" className="landing-link">Testimonials</a>
          <Link to="/login" className="btn-primary-custom" style={{ padding: '10px 24px', fontSize: '0.85rem' }}>
            Get Started
          </Link>
        </div>
      </nav>

      <header className="landing-hero">
        <div className="landing-hero-content landing-animate-up">
          <div className="landing-badge">v2.0 Now Available</div>
          <h1 className="landing-hero-title">
            Smart Living, <br />
            <span className="landing-text-gradient">Seamless Management.</span>
          </h1>
          <p className="landing-hero-subtitle">
            The ultimate command center for modern hostels. Automate room allocation, track
            dining, manage leaves, and resolve complaints effortlessly.
          </p>
          <div className="landing-hero-buttons">
            <Link to="/login" className="btn-primary-custom">Student Portal</Link>
            <Link to="/login" className="btn-outline">Warden Admin</Link>
          </div>
        </div>

        <div className="landing-hero-image landing-animate-up delay-1">
          <div className="landing-dashboard-mockup">
            <div className="landing-mockup-header">
              <div className="landing-dot r"></div>
              <div className="landing-dot y"></div>
              <div className="landing-dot g"></div>
            </div>
            <div className="landing-mockup-body">
              <div className="landing-mockup-card">
                <div className="landing-mockup-skeleton primary"></div>
                <div className="landing-mockup-skeleton secondary"></div>
                <div className="landing-mockup-skeleton tertiary"></div>
              </div>
              <div className="landing-mockup-card">
                <div className="landing-mockup-skeleton primary" style={{ background: '#27c93f' }}></div>
                <div className="landing-mockup-skeleton secondary"></div>
                <div className="landing-mockup-skeleton tertiary"></div>
              </div>
              <div className="landing-mockup-card full">
                <div className="landing-mockup-skeleton secondary"></div>
                <div className="landing-mockup-skeleton tertiary"></div>
                <div className="landing-mockup-skeleton secondary" style={{ marginTop: '24px', width: '100%' }}></div>
                <div className="landing-mockup-skeleton secondary" style={{ width: '80%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section id="features" className="landing-features">
        <div className="landing-section-header landing-animate-up delay-2">
          <h2>Everything you need.</h2>
          <p>Powerful features designed to make hostel administration effortless and elegant.</p>
        </div>
        <div className="landing-grid">
          <div className="landing-feature-card landing-animate-up delay-1">
            <div className="landing-feature-icon-wrapper">🛏️</div>
            <h3>Dynamic Allocation</h3>
            <p>Students can request room preferences while wardens can assign vacant beds with a single click in the dashboard.</p>
          </div>
          <div className="landing-feature-card landing-animate-up delay-2">
            <div className="landing-feature-icon-wrapper">🍲</div>
            <h3>Dining Control</h3>
            <p>View daily menus, request special meals, or skip a meal to automatically receive deductions on next month's bill.</p>
          </div>
          <div className="landing-feature-card landing-animate-up delay-3">
            <div className="landing-feature-icon-wrapper">🎫</div>
            <h3>Digital Outpass</h3>
            <p>Apply for leave directly from the dashboard. Once approved, the system automatically pauses mess charges.</p>
          </div>
          <div className="landing-feature-card landing-animate-up delay-1">
            <div className="landing-feature-icon-wrapper">💳</div>
            <h3>Automated Billing</h3>
            <p>One-click generation for monthly rent and dynamic mess fees calculated precisely based on student presence.</p>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <p>&copy; 2026 HostelHub System. All rights reserved.</p>
      </footer>
    </div>
  );
}
