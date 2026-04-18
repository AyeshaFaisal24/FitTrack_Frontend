import React, { useState, useEffect } from 'react';
import AuthCard from '../components/AuthCard';

const stats = [
  { value: '24', label: 'Workouts Logged', icon: '💪' },
  { value: '3,500', label: 'Calories Burned', icon: '🔥' },
  { value: '75 kg', label: 'Current Weight', icon: '⚖️' },
  { value: '8.2', label: 'Sleep Score', icon: '🌙' },
];

const features = [
  { number: '01', icon: '💪', title: 'Workout Tracking', desc: 'Log every session with precision. Duration, intensity, calories — your complete athletic record, beautifully organised.' },
  { number: '02', icon: '🍃', title: 'Nutrition Intelligence', desc: 'Personalised meal plans crafted around your goals. Macros, calories, and guidance — all in one elegant interface.' },
  { number: '03', icon: '📈', title: 'Progress Analytics', desc: 'Watch your transformation unfold through data. Trends, milestones, and insights that keep you moving forward.' },
  { number: '04', icon: '💧', title: 'Holistic Wellness', desc: 'Track hydration, sleep, and measurements. Because true fitness is measured beyond the gym.' },
  { number: '05', icon: '🎯', title: 'Goal Architecture', desc: 'Set intentions, build habits, achieve results. A structured approach to becoming the best version of yourself.' },
  { number: '06', icon: '🐰', title: 'FitPal Companion', desc: 'Your intelligent wellness guide. Personalised tips, motivation, and gentle nudges — always by your side.' },
];

const testimonials = [
  { quote: 'FitTrack changed how I relate to my body. The data is clear, the design is beautiful.', name: 'Sarah K.', role: 'Marathon Runner' },
  { quote: "I've tried every fitness app. Nothing comes close to this level of refinement.", name: 'Marcus T.', role: 'Personal Trainer' },
  { quote: 'Finally an app that treats wellness with the seriousness it deserves.', name: 'Priya M.', role: 'Yoga Instructor' },
];

export default function LandingPage() {
  const [showAuth, setShowAuth] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="lp-root">
      {/* ── Navbar ── */}
      <nav className={`lp-nav ${scrolled ? 'lp-nav--scrolled' : ''}`}>
        <div className="lp-nav-inner">
          <span className="lp-logo">FitTrack</span>
          <div className="lp-nav-links">
            <a href="#features" className="lp-nav-link">Features</a>
            <a href="#about" className="lp-nav-link">About</a>
          </div>
          <button className="lp-nav-cta" onClick={() => setShowAuth(true)}>Begin →</button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="lp-hero">
        <div className="lp-hero-line" />
        <div className="lp-hero-inner">
          <div className="lp-eyebrow"><span className="lp-eyebrow-dot" />Wellness, Elevated</div>
          <h1 className="lp-hero-heading">
            <span className="lp-hero-heading-light">The art of</span>
            <span className="lp-hero-heading-italic">knowing yourself</span>
          </h1>
          <p className="lp-hero-sub">
            A precision instrument for your body. Track workouts, nutrition, sleep, and
            measurements — everything that shapes who you are becoming.
          </p>
          <div className="lp-hero-actions">
            <button className="lp-cta-primary" onClick={() => setShowAuth(true)}>Start your journey</button>
            <span className="lp-hero-note">Free forever · No card required</span>
          </div>
          <div className="lp-stat-strip">
            {stats.map((s, i) => (
              <div key={i} className="lp-stat-card" style={{ animationDelay: `${i * 0.15}s` }}>
                <span className="lp-stat-icon">{s.icon}</span>
                <span className="lp-stat-value">{s.value}</span>
                <span className="lp-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lp-hero-deco" aria-hidden="true">Wellness</div>
      </section>

      {/* ── Marquee ── */}
      <div className="lp-marquee-wrap">
        <div className="lp-marquee-track">
          {['Workouts','·','Nutrition','·','Sleep','·','Hydration','·','Measurements','·','Goals','·','Progress','·','Workouts','·','Nutrition','·','Sleep','·','Hydration','·','Measurements','·','Goals','·','Progress'].map((w, i) => (
            <span key={i} className={w === '·' ? 'lp-marquee-dot' : 'lp-marquee-word'}>{w}</span>
          ))}
        </div>
      </div>

      {/* ── Features ── */}
      <section className="lp-features" id="features">
        <div className="lp-features-header">
          <div className="lp-section-label">What we track</div>
          <h2 className="lp-section-heading">Six pillars of<br /><em>complete wellness</em></h2>
        </div>
        <div className="lp-features-grid">
          {features.map((f, i) => (
            <div key={i} className="lp-feature-item">
              <div className="lp-feature-number">{f.number}</div>
              <div className="lp-feature-body">
                <div className="lp-feature-title-row">
                  <span className="lp-feature-icon">{f.icon}</span>
                  <h3 className="lp-feature-title">{f.title}</h3>
                </div>
                <p className="lp-feature-desc">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Showcase ── */}
      <section className="lp-showcase" id="about">
        <div className="lp-showcase-left">
          <div className="lp-section-label">Built different</div>
          <h2 className="lp-showcase-heading">Data that<br /><em>feels human</em></h2>
          <p className="lp-showcase-desc">
            Most fitness apps overwhelm. FitTrack distils your health into
            clarity — beautiful numbers, meaningful trends, and the gentle
            guidance of your FitPal companion.
          </p>
          <button className="lp-cta-secondary" onClick={() => setShowAuth(true)}>Experience it yourself →</button>
        </div>
        <div className="lp-showcase-right">
          <div className="lp-mock-card lp-mock-main">
            <div className="lp-mock-header">
              <span className="lp-mock-title">Today's Overview</span>
              <span className="lp-mock-date">Mar 13</span>
            </div>
            <div className="lp-mock-grid">
              {[['8,420','Steps'],['2.4L','Water'],['7h 45m','Sleep'],['480 kcal','Burned']].map(([v,k]) => (
                <div key={k} className="lp-mock-metric">
                  <span className="lp-mock-val">{v}</span>
                  <span className="lp-mock-key">{k}</span>
                </div>
              ))}
            </div>
            <div className="lp-mock-bars">
              {[55,80,65,90,70,85,60].map((h,i) => (
                <div key={i} className="lp-mock-bar-wrap">
                  <div className="lp-mock-bar" style={{ height: `${h}%` }} />
                  <span className="lp-mock-bar-day">{['M','T','W','T','F','S','S'][i]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lp-mock-card lp-mock-float-1">
            <span style={{ fontSize: '1.4rem' }}>🎯</span>
            <div>
              <div className="lp-mock-float-val">Goal: Weight Loss</div>
              <div className="lp-mock-float-sub">68% complete</div>
            </div>
          </div>
          <div className="lp-mock-card lp-mock-float-2">
            <span style={{ fontSize: '1.4rem' }}>🐰</span>
            <div>
              <div className="lp-mock-float-val">Rest day today?</div>
              <div className="lp-mock-float-sub">Your body earned it 🌿</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="lp-testimonials">
        <div className="lp-section-label" style={{ textAlign: 'center' }}>Voices</div>
        <div className="lp-testimonial-stage">
          {testimonials.map((t, i) => (
            <div key={i} className={`lp-testimonial ${i === activeTestimonial ? 'lp-testimonial--active' : ''}`}>
              <p className="lp-testimonial-quote">"{t.quote}"</p>
              <div className="lp-testimonial-author">
                <span className="lp-testimonial-name">{t.name}</span>
                <span className="lp-testimonial-role">{t.role}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="lp-testimonial-dots">
          {testimonials.map((_, i) => (
            <button key={i} className={`lp-dot ${i === activeTestimonial ? 'lp-dot--active' : ''}`} onClick={() => setActiveTestimonial(i)} />
          ))}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="lp-final-cta">
        <div className="lp-final-inner">
          <div className="lp-section-label" style={{ color: 'rgba(255,255,255,0.5)' }}>Begin today</div>
          <h2 className="lp-final-heading">Your best self<br /><em>is waiting</em></h2>
          <p className="lp-final-sub">Join a community of people who take their wellness seriously.<br />No friction. No noise. Just progress.</p>
          <button className="lp-cta-white" onClick={() => setShowAuth(true)}>Create your account →</button>
        </div>
        <div className="lp-final-deco" aria-hidden="true">Begin</div>
      </section>

      {/* ── Footer ── */}
      <footer className="lp-footer">
        <span className="lp-footer-logo">FitTrack</span>
        <span className="lp-footer-note">A wellness companion, beautifully built.</span>
      </footer>

      {showAuth && <AuthCard onClose={() => setShowAuth(false)} />}
    </div>
  );
}