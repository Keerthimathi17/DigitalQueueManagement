
import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Wallet,
  GraduationCap,
  BookOpen,
  Building2,
  Clock3
} from "lucide-react";

const LandingPage = () => {
  const services = [
    {
      icon: Wallet,
      name: "Accounts",
      description: "Fee payments and account-related enquiries"
    },
    {
      icon: GraduationCap,
      name: "Examination Cell",
      description: "Exam applications and certificate requests"
    },
    {
      icon: BookOpen,
      name: "Library",
      description: "Library services and student assistance"
    },
    {
      icon: Building2,
      name: "Administration",
      description: "General college administration services"
    }
  ];

  return (
    <div className="landing-page">

      <nav className="landing-nav">
        <Link to="/" className="brand">
          Queue<span>Flow</span>
          <small>.</small>
        </Link>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <Link to="/student-login" className="nav-login">
          Sign in <ArrowRight size={16} />
        </Link>
      </nav>

      <main>

        <section className="hero-section" id="home">

          <div className="hero-content">
            <div className="hero-label">
              <span></span>
              A smarter way to access campus services
            </div>

            <h1>
              Your time matters.
              <br />
              <span>Skip the waiting.</span>
            </h1>

            <p>
              No more standing in long college queues.
              Book your service token online, track your
              position and plan your time better.
            </p>

            <div className="hero-actions">
              <Link to="/student-login" className="primary-btn">
                Get started <ArrowRight size={18} />
              </Link>

              <a href="#services" className="secondary-btn">
                Explore services
              </a>
            </div>

            <div className="hero-note">
              <Clock3 size={17} />
              <span>Less waiting. Better campus experience.</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-top">
                <span>QUEUEFLOW</span>
                <span className="live-dot">● LIVE DEMO</span>
              </div>

              <div className="visual-heading">
                <small>YOUR QUEUE STATUS</small>
                <h2>Token A104</h2>
                <span className="waiting-tag">Waiting</span>
              </div>

              <div className="queue-position">
                <div>
                  <small>Your position</small>
                  <strong>04</strong>
                </div>
                <div>
                  <small>Estimated wait</small>
                  <strong>12 min</strong>
                </div>
              </div>

              <div className="queue-progress">
                <div></div>
              </div>

              <p className="visual-footer">
                Sample demonstration data
              </p>
            </div>

            <div className="floating-note">
              <span>✓</span>
              Token generated successfully
            </div>
          </div>

        </section>

        <section className="services-section" id="services">
          <div className="section-heading">
            <div>
              <span className="section-label">CAMPUS SERVICES</span>
              <h2>One platform. Multiple services.</h2>
            </div>

            <p>
              Access the services you need without
              unnecessary waiting.
            </p>
          </div>

          <div className="service-grid">
            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <div className="service-card" key={index}>
                  <div className="service-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{service.name}</h3>
                  <p>{service.description}</p>

                  <ArrowRight className="service-arrow" size={19} />
                </div>
              );
            })}
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <span className="section-label">SIMPLE PROCESS</span>
          <h2>Getting your token is easy.</h2>

          <div className="steps-grid">
            <div>
              <span>01</span>
              <h3>Sign in</h3>
              <p>Access your student or staff account.</p>
            </div>

            <div>
              <span>02</span>
              <h3>Select a service</h3>
              <p>Choose the department you need.</p>
            </div>

            <div>
              <span>03</span>
              <h3>Track your token</h3>
              <p>Follow your queue position and status.</p>
            </div>
          </div>
        </section>

      </main>

      <footer className="landing-footer">
        <Link to="/" className="brand">
          Queue<span>Flow</span><small>.</small>
        </Link>

        <p>Making campus services simpler, one token at a time.</p>
        <span>© 2026 QueueFlow</span>
      </footer>

    </div>
  );
};

export default LandingPage;
