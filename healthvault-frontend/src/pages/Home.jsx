import React from 'react';
import { useNavigate } from 'react-router-dom';
import './../styles/Home.css'; 

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* HERO SECTION */}
      <header className="hero">
        <div className="hero-content">
          
          {/* NEW: Project Brand Tag */}
          <div className="project-tag">
            <span className="tag-line">HEALTHVAULT</span>
            <span className="tag-divider">|</span>
            <span className="tag-sub">DIGITAL CARE</span>
          </div>

          <h1>Secure Your Health <br/> <span className="highlight">Records Digitally</span></h1>
          
          <p>
            HealthVault is a state-of-the-art Patient Data Exchange system. 
            Store prescriptions, lab reports, and medical history in one secure location.
          </p>
          
          <div className="hero-btns">
            <button className="btn-primary" onClick={() => navigate('/login')}>Login</button>
            <button className="btn-secondary" onClick={() => navigate('/register')}>Register</button>
          </div>
        </div>

        <div className="hero-image">
          <div className="image-card">
            <img src="https://img.freepik.com/free-vector/doctor-character-background_1270-84.jpg" alt="Health Dashboard" />
            <div className="floating-badge">✓ Verified by HIPAA</div>
          </div>
        </div>
      </header>

      {/* FEATURES SECTION */}
      <section className="features">
        <h2>How HealthVault Works</h2>
        <div className="features-grid">
          <div className="f-card">
            <div className="f-icon">🔒</div>
            <h3>Privacy First</h3>
            <p>We use end-to-end encryption to ensure your records are only seen by authorized personnel.</p>
          </div>
          <div className="f-card">
            <div className="f-icon">⚡</div>
            <h3>Instant Access</h3>
            <p>View your medical history instantly on any device, whether you're at home or in the clinic.</p>
          </div>
          <div className="f-card">
            <div className="f-icon">🤝</div>
            <h3>Secure Sync</h3>
            <p>Seamlessly share reports with medical specialists without carrying physical folders.</p>
          </div>
        </div>
      </section>

      <footer style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: '#f9f9f9', color: '#636e72', borderTop: '1px solid #eee' }}>
        © 2026 HealthVault 🏥 Digital Patient Record System. All rights reserved.
      </footer>
    </div>
  );
}