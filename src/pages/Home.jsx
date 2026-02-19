import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/home.css';

const Home = () => {
  const features = [
    {
      icon: '🎓',
      title: 'Expert Mentors',
      description: 'Connect with industry professionals who are passionate about helping you succeed.'
    },
    {
      icon: '💼',
      title: 'Real Internships',
      description: 'Access exclusive internship opportunities from top companies worldwide.'
    },
    {
      icon: '📈',
      title: 'Track Progress',
      description: 'Monitor your learning journey with detailed analytics and insights.'
    },
    {
      icon: '🌐',
      title: 'Global Network',
      description: 'Join a community of learners and mentors from around the world.'
    }
  ];

  const stats = [
    { number: '500+', label: 'Active Mentors' },
    { number: '2,000+', label: 'Students Enrolled' },
    { number: '150+', label: 'Internship Opportunities' }
  ];

  const testimonials = [
    {
      text: 'This platform connected me with an amazing mentor who helped me land my dream internship at a top tech company.',
      author: 'Sarah Johnson',
      role: 'Software Engineer',
      avatar: '👩‍💻'
    },
    {
      text: 'The guidance I received was invaluable. My mentor helped me develop skills that transformed my career trajectory.',
      author: 'Michael Chen',
      role: 'Data Scientist',
      avatar: '👨‍🔬'
    },
    {
      text: 'Finding quality internships has never been easier. The platform made the entire application process seamless.',
      author: 'Emily Rodriguez',
      role: 'Marketing Intern',
      avatar: '👩‍🎓'
    }
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Transform Your Career with <span className="highlight">Expert Mentorship</span>
          </h1>
          <p className="hero-subtitle">
            Connect with industry professionals, discover exclusive internship opportunities,
            and accelerate your career growth through personalized guidance and real-world experience.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-large">
              Get Started Free
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link to="/mentors" className="btn btn-secondary btn-large">
              Browse Mentors
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="glass-circle circle-1"></div>
          <div className="glass-circle circle-2"></div>

          <div className="glass-card-visual">
            <div className="code-snippet">
              <span className="code-line" style={{ color: '#4ade80' }}>✓ Connected with mentor</span>
              <span className="code-line" style={{ color: '#4ade80' }}>✓ Session scheduled</span>
              <span className="code-line" style={{ color: '#38bdf8' }}>→ Building your future...</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features">
        <h2 className="section-title">Why Choose Our Platform</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="icon-wrapper">
                <span style={{ fontSize: '24px' }}>{feature.icon}</span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section id="how-it-works" className="stats-section">
        {stats.map((stat, index) => (
          <div key={index} className="stat-item">
            <span className="stat-number">{stat.number}</span>
            <span className="stat-label">{stat.label}</span>
          </div>
        ))}
      </section>

      {/* Testimonials Section */}
      <section>
        <h2 className="section-title">What Our Community Says</h2>
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <p className="testimonial-text">"{testimonial.text}"</p>
              <div className="testimonial-author">
                <div className="author-avatar">
                  <span style={{ fontSize: '24px' }}>{testimonial.avatar}</span>
                </div>
                <div>
                  <h4>{testimonial.author}</h4>
                  <span>{testimonial.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Start Your Journey?</h2>
          <p>Join thousands of students and professionals transforming their careers</p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-large">
              Create Free Account
            </Link>
            <Link to="/about" className="btn btn-secondary btn-large">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <p>&copy; 2026 Mentorship Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;