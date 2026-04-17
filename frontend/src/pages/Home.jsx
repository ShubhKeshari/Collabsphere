import React from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, HardDrive, Sparkles, Globe, BarChart3, CheckCircle, ArrowRight } from 'lucide-react';
import '../styles/home.css';

const Home = () => {
  const features = [
    {
      icon: <Users />,
      title: 'Collaborate',
      description: 'Work seamlessly with your team members on shared projects'
    },
    {
      icon: <FileText />,
      title: 'Document',
      description: 'Create and organize markdown notes with rich formatting'
    },
    {
      icon: <HardDrive />,
      title: 'Share Files',
      description: 'Upload and manage code snippets and project files'
    },
    {
      icon: <Sparkles />,
      title: 'AI-Powered',
      description: 'Leverage Gemini AI for code explanation and documentation'
    },
    {
      icon: <Globe />,
      title: 'Public Sharing',
      description: 'Share your projects publicly with unique URLs'
    },
    {
      icon: <BarChart3 />,
      title: 'Analytics',
      description: 'Track activity and contributions within your projects'
    }
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>
            Build Together with{' '}
            <span className="hero-highlight">CollabSphere</span>
          </h1>
          <p>AI-Powered Developer Collaboration Platform</p>
          <p className="hero-subtitle">
            Connect, collaborate, and create with your development team
          </p>
          <div className="cta-buttons">
            <Link to="/login" className="btn btn-primary">
              Get Started <ArrowRight size={16} />
            </Link>
            <Link to="/register" className="btn btn-secondary">Create Account</Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-container">
          <h2>Powerful Features Built for Developers</h2>
          <p className="section-subtitle">Everything you need to collaborate effectively</p>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Section */}
      <section className="why-section">
        <div className="section-container">
          <div className="why-content">
            <div className="why-text">
              <h2>Why Choose CollabSphere?</h2>
              <ul className="why-list">
                <li>
                  <span className="check-icon"><CheckCircle size={18} /></span>
                  <div>
                    <strong>Full-Stack Collaboration</strong>
                    <p>Manage projects, notes, and files in one place</p>
                  </div>
                </li>
                <li>
                  <span className="check-icon"><CheckCircle size={18} /></span>
                  <div>
                    <strong>AI Integration</strong>
                    <p>Auto-generate documentation and explain code with Gemini</p>
                  </div>
                </li>
                <li>
                  <span className="check-icon"><CheckCircle size={18} /></span>
                  <div>
                    <strong>Team Management</strong>
                    <p>Invite teammates and collaborate in real-time</p>
                  </div>
                </li>
                <li>
                  <span className="check-icon"><CheckCircle size={18} /></span>
                  <div>
                    <strong>Activity Tracking</strong>
                    <p>Monitor contributions and project analytics</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="why-image">
              <img src="/images/hero-hub.png" alt="Team Collaboration Hub Illustration" className="hub-image" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Ready to Elevate Your Development Workflow?</h2>
        <p>Start collaborating with your team today – no credit card required</p>
        <Link to="/register" className="btn btn-primary btn-large">
          Start Free Today <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
};

export default Home;
