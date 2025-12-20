import { SignInButton, SignUpButton } from '@insforge/react';
import { Mail, Sparkles, BarChart3, Calendar, Zap } from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'white' }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '4rem 2rem',
        textAlign: 'center'
      }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <Mail size={64} />
          </div>
          <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
            AI-Powered Newsletter Generator
          </h1>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', opacity: 0.9 }}>
            Create, customize, and send stunning newsletters in minutes. Let AI do the heavy lifting.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <SignUpButton>
              <button className="btn" style={{
                backgroundColor: 'white',
                color: '#667eea',
                padding: '1rem 2rem',
                fontSize: '1.125rem',
                fontWeight: '600',
                borderRadius: '0.5rem',
                border: 'none',
                cursor: 'pointer'
              }}>
                Get Started Free
              </button>
            </SignUpButton>
            <SignInButton>
              <button className="btn" style={{
                backgroundColor: 'transparent',
                color: 'white',
                padding: '1rem 2rem',
                fontSize: '1.125rem',
                fontWeight: '600',
                borderRadius: '0.5rem',
                border: '2px solid white',
                cursor: 'pointer'
              }}>
                Sign In
              </button>
            </SignInButton>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div style={{ padding: '4rem 2rem', backgroundColor: '#f9fafb' }}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', textAlign: 'center', marginBottom: '3rem' }}>
            Everything you need to succeed
          </h2>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2rem'
          }}>
            <FeatureCard
              icon={<Sparkles size={40} color="#667eea" />}
              title="AI Content Generation"
              description="Generate high-quality newsletter content in seconds using advanced AI technology."
            />
            <FeatureCard
              icon={<Mail size={40} color="#667eea" />}
              title="Rich Text Editor"
              description="Customize your newsletters with our easy-to-use rich text editor."
            />
            <FeatureCard
              icon={<Calendar size={40} color="#667eea" />}
              title="Smart Scheduling"
              description="Schedule your newsletters to be sent at the perfect time for maximum engagement."
            />
            <FeatureCard
              icon={<BarChart3 size={40} color="#667eea" />}
              title="Real-time Analytics"
              description="Track open rates, clicks, and engagement metrics in real-time."
            />
            <FeatureCard
              icon={<Zap size={40} color="#667eea" />}
              title="Lightning Fast"
              description="Built with modern technology for blazing fast performance."
            />
            <FeatureCard
              icon={<Mail size={40} color="#667eea" />}
              title="Subscriber Management"
              description="Easily manage and segment your subscriber list."
            />
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div style={{
        padding: '4rem 2rem',
        backgroundColor: 'white',
        textAlign: 'center'
      }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            Ready to get started?
          </h2>
          <p style={{ fontSize: '1.25rem', color: 'var(--gray)', marginBottom: '2rem' }}>
            Join thousands of marketers who trust NewsletterAI to grow their audience.
          </p>
          <SignUpButton>
            <button className="btn btn-primary" style={{
              backgroundColor: '#667eea',
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1.125rem',
              fontWeight: '600',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: 'pointer'
            }}>
              Start Free Trial
            </button>
          </SignUpButton>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="card" style={{
      padding: '2rem',
      textAlign: 'center',
      transition: 'transform 0.2s',
      cursor: 'default'
    }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
        {icon}
      </div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.75rem' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--gray)', lineHeight: '1.6' }}>
        {description}
      </p>
    </div>
  );
}
