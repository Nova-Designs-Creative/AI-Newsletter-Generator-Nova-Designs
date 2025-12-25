import { useState, useEffect } from 'react';
import { useUser } from '@insforge/react';
import { insforge } from '../lib/insforge';
import { Plus, Search, Mail, Trash2, UserPlus, Upload } from 'lucide-react';

export default function Subscribers() {
  const { user } = useUser();
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubscriber, setNewSubscriber] = useState({ email: '', name: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (user) {
      loadSubscribers();
    }
  }, [user]);

  const loadSubscribers = async () => {
    try {
      const { data, error } = await insforge.database
        .from('subscribers')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubscribers(data || []);
    } catch (error) {
      console.error('Error loading subscribers:', error);
    } finally {
      setLoading(false);
    }
  };

  const addSubscriber = async () => {
    if (!newSubscriber.email.trim()) {
      alert('Please enter an email address');
      return;
    }

    setAdding(true);
    try {
      const { data, error } = await insforge.database
        .from('subscribers')
        .insert([{
          user_id: user.id,
          email: newSubscriber.email.trim().toLowerCase(),
          name: newSubscriber.name.trim() || null,
          status: 'active'
        }])
        .select();

      if (error) {
        if (error.message.includes('duplicate')) {
          alert('This email is already in your subscriber list');
        } else {
          throw error;
        }
        return;
      }

      setSubscribers([data[0], ...subscribers]);
      setNewSubscriber({ email: '', name: '' });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding subscriber:', error);
      alert('Failed to add subscriber');
    } finally {
      setAdding(false);
    }
  };

  const deleteSubscriber = async (id) => {
    if (!confirm('Are you sure you want to delete this subscriber?')) return;

    try {
      const { error } = await insforge.database
        .from('subscribers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setSubscribers(subscribers.filter(s => s.id !== id));
    } catch (error) {
      console.error('Error deleting subscriber:', error);
      alert('Failed to delete subscriber');
    }
  };

  const updateSubscriberStatus = async (id, status) => {
    try {
      const { error } = await insforge.database
        .from('subscribers')
        .update({ status, unsubscribed_at: status === 'unsubscribed' ? new Date().toISOString() : null })
        .eq('id', id);

      if (error) throw error;

      setSubscribers(subscribers.map(s =>
        s.id === id ? { ...s, status } : s
      ));
    } catch (error) {
      console.error('Error updating subscriber:', error);
      alert('Failed to update subscriber');
    }
  };

  const filteredSubscribers = subscribers.filter(s =>
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.name && s.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const activeCount = subscribers.filter(s => s.status === 'active').length;
  const unsubscribedCount = subscribers.filter(s => s.status === 'unsubscribed').length;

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
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Subscribers</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem'
          }}
        >
          <Plus size={20} />
          Add Subscriber
        </button>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <StatCard title="Total Subscribers" value={subscribers.length} color="#4f46e5" />
        <StatCard title="Active" value={activeCount} color="#10b981" />
        <StatCard title="Unsubscribed" value={unsubscribedCount} color="#ef4444" />
      </div>

      {/* Search */}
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
            placeholder="Search subscribers..."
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

      {/* Subscribers List */}
      <div className="card">
        {filteredSubscribers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray)' }}>
            <Mail size={64} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
              {searchTerm ? 'No subscribers found' : 'No subscribers yet'}
            </h3>
            <p style={{ marginBottom: '1.5rem' }}>
              {searchTerm ? 'Try a different search term' : 'Add your first subscriber to get started!'}
            </p>
            {!searchTerm && (
              <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
                <Plus size={20} />
                Add Your First Subscriber
              </button>
            )}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Name</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Email</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Subscribed</th>
                  <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubscribers.map((subscriber) => (
                  <tr key={subscriber.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '1rem' }}>{subscriber.name || '-'}</td>
                    <td style={{ padding: '1rem' }}>{subscriber.email}</td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge badge-${subscriber.status === 'active' ? 'success' : 'danger'}`}>
                        {subscriber.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--gray)' }}>
                      {new Date(subscriber.subscribed_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        {subscriber.status === 'active' && (
                          <button
                            onClick={() => updateSubscriberStatus(subscriber.id, 'unsubscribed')}
                            className="btn"
                            style={{
                              backgroundColor: '#fef3c7',
                              color: '#92400e',
                              padding: '0.25rem 0.75rem',
                              fontSize: '0.875rem'
                            }}
                          >
                            Unsubscribe
                          </button>
                        )}
                        {subscriber.status === 'unsubscribed' && (
                          <button
                            onClick={() => updateSubscriberStatus(subscriber.id, 'active')}
                            className="btn"
                            style={{
                              backgroundColor: '#d1fae5',
                              color: '#065f46',
                              padding: '0.25rem 0.75rem',
                              fontSize: '0.875rem'
                            }}
                          >
                            Resubscribe
                          </button>
                        )}
                        <button
                          onClick={() => deleteSubscriber(subscriber.id)}
                          className="btn"
                          style={{
                            backgroundColor: '#fee2e2',
                            color: '#dc2626',
                            padding: '0.25rem 0.5rem'
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Subscriber Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setShowAddModal(false)}>
          <div
            className="card"
            style={{ width: '100%', maxWidth: '500px', margin: '1rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>
              Add Subscriber
            </h2>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500'
              }}>
                Email Address *
              </label>
              <input
                type="email"
                value={newSubscriber.email}
                onChange={(e) => setNewSubscriber({ ...newSubscriber, email: e.target.value })}
                placeholder="subscriber@example.com"
                className="input"
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500'
              }}>
                Name (Optional)
              </label>
              <input
                type="text"
                value={newSubscriber.name}
                onChange={(e) => setNewSubscriber({ ...newSubscriber, name: e.target.value })}
                placeholder="John Doe"
                className="input"
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowAddModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={addSubscriber}
                disabled={adding}
                className="btn btn-primary"
              >
                {adding ? 'Adding...' : 'Add Subscriber'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className="card" style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem'
    }}>
      <p style={{ fontSize: '0.875rem', color: 'var(--gray)' }}>
        {title}
      </p>
      <p style={{ fontSize: '2rem', fontWeight: 'bold', color }}>
        {value}
      </p>
    </div>
  );
}
