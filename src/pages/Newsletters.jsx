import { useState, useEffect } from 'react';
import { useUser } from '@insforge/react';
import { insforge } from '../lib/insforge';
import { Link } from 'react-router-dom';
import { Plus, Search, Mail, Trash2, Send } from 'lucide-react';
import SendNewsletterModal from '../components/SendNewsletterModal';

export default function Newsletters() {
  const { user } = useUser();
  const [newsletters, setNewsletters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [selectedNewsletter, setSelectedNewsletter] = useState(null);
  const [subscribers, setSubscribers] = useState([]);

  useEffect(() => {
    if (user) {
      loadNewsletters();
      loadSubscribers();
    }
  }, [user]);

  const loadNewsletters = async () => {
    try {
      const { data, error } = await insforge.database
        .from('newsletters')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNewsletters(data || []);
    } catch (error) {
      console.error('Error loading newsletters:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSubscribers = async () => {
    try {
      const { data, error } = await insforge.database
        .from('subscribers')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active');

      if (error) throw error;
      setSubscribers(data || []);
    } catch (error) {
      console.error('Error loading subscribers:', error);
    }
  };

  const handleSendNewsletter = (newsletter) => {
    setSelectedNewsletter(newsletter);
    setSendModalOpen(true);
  };

  const deleteNewsletter = async (id) => {
    if (!confirm('Are you sure you want to delete this newsletter?')) return;

    try {
      const { error } = await insforge.database
        .from('newsletters')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setNewsletters(newsletters.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting newsletter:', error);
      alert('Failed to delete newsletter');
    }
  };

  const filteredNewsletters = newsletters.filter(n =>
    n.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
        <div className="animate-spin" style={{
          width: '48px',
          height: '48px',
          border: '4px solid #e5e7eb',
          borderTopColor: '#4f46e5',
          borderRadius: '50%'
        }}></div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Newsletters</h1>
        <Link to="/newsletters/create">
          <button className="btn btn-primary" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem'
          }}>
            <Plus size={20} />
            Create Newsletter
          </button>
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{
            position: 'absolute',
            left: '1rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--gray)'
          }} />
          <input
            type="text"
            placeholder="Search newsletters..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 1rem 0.75rem 3rem',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              backgroundColor: '#ffffff',
              color: '#111827'
            }}
          />
        </div>
      </div>

      <div className="card">
        {filteredNewsletters.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray)' }}>
            <Mail size={64} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
              {searchTerm ? 'No newsletters found' : 'No newsletters yet'}
            </h3>
            <p style={{ marginBottom: '1.5rem' }}>
              {searchTerm ? 'Try a different search term' : 'Create your first newsletter to get started!'}
            </p>
            {!searchTerm && (
              <Link to="/newsletters/create">
                <button className="btn btn-primary">
                  <Plus size={20} />
                  Create Your First Newsletter
                </button>
              </Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredNewsletters.map((newsletter) => (
              <NewsletterCard
                key={newsletter.id}
                newsletter={newsletter}
                onDelete={deleteNewsletter}
                onSend={handleSendNewsletter}
              />
            ))}
          </div>
        )}
      </div>

      <SendNewsletterModal
        isOpen={sendModalOpen}
        onClose={() => setSendModalOpen(false)}
        newsletter={selectedNewsletter}
        subscribers={subscribers}
      />
    </div>
  );
}

function NewsletterCard({ newsletter, onDelete, onSend }) {
  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { label: 'Draft', className: 'badge badge-warning' },
      scheduled: { label: 'Scheduled', className: 'badge badge-info' },
      sent: { label: 'Sent', className: 'badge badge-success' },
      sending: { label: 'Sending', className: 'badge badge-info' }
    };
    const config = statusConfig[status] || statusConfig.draft;
    return <span className={config.className}>{config.label}</span>;
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1.5rem',
      border: '1px solid #e5e7eb',
      borderRadius: '0.75rem',
      transition: 'all 0.2s'
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>
            {newsletter.title}
          </h3>
          {getStatusBadge(newsletter.status)}
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--gray)' }}>
          <span>Created {new Date(newsletter.created_at).toLocaleDateString()}</span>
          {newsletter.scheduled_at && (
            <span>Scheduled for {new Date(newsletter.scheduled_at).toLocaleString()}</span>
          )}
          {newsletter.sent_at && (
            <span>Sent on {new Date(newsletter.sent_at).toLocaleString()}</span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          onClick={() => onSend(newsletter)}
          className="btn"
          style={{
            backgroundColor: '#dbeafe',
            color: '#2563eb',
            padding: '0.5rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <Send size={16} />
          Send
        </button>
        <Link to={`/newsletters/${newsletter.id}/edit`}>
          <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
            Edit
          </button>
        </Link>
        <button
          onClick={() => onDelete(newsletter.id)}
          className="btn"
          style={{
            backgroundColor: '#fee2e2',
            color: '#dc2626',
            padding: '0.5rem 1rem'
          }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
