import { useState, useEffect } from 'react';
import { useUser } from '@insforge/react';
import { insforge } from '../lib/insforge';
import { Link } from 'react-router-dom';
import { Plus, Mail, Users, TrendingUp, Clock } from 'lucide-react';

export default function Dashboard() {
  const { user } = useUser();
  const [stats, setStats] = useState({
    totalNewsletters: 0,
    totalSubscribers: 0,
    avgOpenRate: 0,
    scheduledNewsletters: 0
  });
  const [recentNewsletters, setRecentNewsletters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      // Fetch newsletters
      const { data: newsletters } = await insforge.database
        .from('newsletters')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      // Fetch subscribers
      const { data: subscribers } = await insforge.database
        .from('subscribers')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active');

      // Fetch analytics for open rate calculation
      const { data: analytics } = await insforge.database
        .from('newsletter_analytics')
        .select('opened_at, newsletter_id');

      // Calculate stats
      const scheduled = newsletters?.filter(n => n.status === 'scheduled').length || 0;
      const totalOpens = analytics?.filter(a => a.opened_at !== null).length || 0;
      const totalSent = newsletters?.filter(n => n.status === 'sent').length || 0;
      const avgOpen = totalSent > 0 ? ((totalOpens / totalSent) * 100).toFixed(1) : 0;

      setStats({
        totalNewsletters: newsletters?.length || 0,
        totalSubscribers: subscribers?.length || 0,
        avgOpenRate: avgOpen,
        scheduledNewsletters: scheduled
      });

      setRecentNewsletters(newsletters || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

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
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Dashboard</h1>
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

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <StatCard
          icon={<Mail size={32} color="#4f46e5" />}
          title="Total Newsletters"
          value={stats.totalNewsletters}
          bgColor="#eef2ff"
        />
        <StatCard
          icon={<Users size={32} color="#10b981" />}
          title="Total Subscribers"
          value={stats.totalSubscribers}
          bgColor="#d1fae5"
        />
        <StatCard
          icon={<TrendingUp size={32} color="#f59e0b" />}
          title="Avg. Open Rate"
          value={`${stats.avgOpenRate}%`}
          bgColor="#fef3c7"
        />
        <StatCard
          icon={<Clock size={32} color="#06b6d4" />}
          title="Scheduled"
          value={stats.scheduledNewsletters}
          bgColor="#cffafe"
        />
      </div>

      {/* Recent Newsletters */}
      <div className="card">
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>
          Recent Newsletters
        </h2>
        
        {recentNewsletters.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray)' }}>
            <Mail size={48} style={{ margin: '0 auto 1rem' }} />
            <p>No newsletters yet. Create your first one to get started!</p>
            <Link to="/newsletters/create">
              <button className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Create Your First Newsletter
              </button>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentNewsletters.map((newsletter) => (
              <NewsletterItem key={newsletter.id} newsletter={newsletter} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, bgColor }) {
  return (
    <div className="card" style={{
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    }}>
      <div style={{
        width: '64px',
        height: '64px',
        borderRadius: '0.75rem',
        backgroundColor: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: '0.875rem', color: 'var(--gray)', marginBottom: '0.25rem' }}>
          {title}
        </p>
        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>
          {value}
        </p>
      </div>
    </div>
  );
}

function NewsletterItem({ newsletter }) {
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
    <Link to={`/newsletters/${newsletter.id}/edit`} style={{ textDecoration: 'none' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem',
        borderRadius: '0.5rem',
        border: '1px solid #e5e7eb',
        transition: 'all 0.2s',
        cursor: 'pointer'
      }}>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.25rem', color: 'var(--dark)' }}>
            {newsletter.title}
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray)' }}>
            Created {new Date(newsletter.created_at).toLocaleDateString()}
          </p>
        </div>
        {getStatusBadge(newsletter.status)}
      </div>
    </Link>
  );
}
