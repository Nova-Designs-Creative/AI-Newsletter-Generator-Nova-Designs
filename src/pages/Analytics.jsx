import { useState, useEffect } from 'react';
import { useUser } from '@insforge/react';
import { insforge } from '../lib/insforge';
import { TrendingUp, Mail, Eye, MousePointer, Users } from 'lucide-react';

export default function Analytics() {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [newsletters, setNewsletters] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [stats, setStats] = useState({
    totalSent: 0,
    totalOpens: 0,
    totalClicks: 0,
    avgOpenRate: 0,
    avgClickRate: 0
  });

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user]);

  const loadAnalytics = async () => {
    try {
      // Fetch newsletters
      const { data: newsletterData } = await insforge.database
        .from('newsletters')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Fetch analytics
      const { data: analyticsData } = await insforge.database
        .from('newsletter_analytics')
        .select('*');

      // Fetch subscribers
      const { data: subscriberData } = await insforge.database
        .from('subscribers')
        .select('*')
        .eq('user_id', user.id);

      setNewsletters(newsletterData || []);
      setAnalytics(analyticsData || []);
      setSubscribers(subscriberData || []);

      // Calculate stats
      const sentNewsletters = newsletterData?.filter(n => n.status === 'sent') || [];
      const totalOpens = analyticsData?.filter(a => a.opened_at !== null).length || 0;
      const totalClicks = analyticsData?.reduce((sum, a) => sum + (a.click_count || 0), 0) || 0;
      
      const avgOpen = sentNewsletters.length > 0
        ? ((totalOpens / sentNewsletters.length) * 100).toFixed(1)
        : 0;
      
      const avgClick = sentNewsletters.length > 0
        ? ((totalClicks / sentNewsletters.length) * 100).toFixed(1)
        : 0;

      setStats({
        totalSent: sentNewsletters.length,
        totalOpens,
        totalClicks,
        avgOpenRate: avgOpen,
        avgClickRate: avgClick
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNewsletterAnalytics = (newsletterId) => {
    const newsletterAnalytics = analytics.filter(a => a.newsletter_id === newsletterId);
    const opens = newsletterAnalytics.filter(a => a.opened_at !== null).length;
    const clicks = newsletterAnalytics.reduce((sum, a) => sum + (a.click_count || 0), 0);
    const total = subscribers.filter(s => s.status === 'active').length;

    return {
      opens,
      clicks,
      openRate: total > 0 ? ((opens / total) * 100).toFixed(1) : 0,
      clickRate: total > 0 ? ((clicks / total) * 100).toFixed(1) : 0
    };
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

  const sentNewsletters = newsletters.filter(n => n.status === 'sent');

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Analytics</h1>

      {/* Overall Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <StatCard
          icon={<Mail size={32} color="#4f46e5" />}
          title="Total Sent"
          value={stats.totalSent}
          bgColor="#eef2ff"
        />
        <StatCard
          icon={<Eye size={32} color="#10b981" />}
          title="Total Opens"
          value={stats.totalOpens}
          bgColor="#d1fae5"
        />
        <StatCard
          icon={<MousePointer size={32} color="#f59e0b" />}
          title="Total Clicks"
          value={stats.totalClicks}
          bgColor="#fef3c7"
        />
        <StatCard
          icon={<TrendingUp size={32} color="#06b6d4" />}
          title="Avg. Open Rate"
          value={`${stats.avgOpenRate}%`}
          bgColor="#cffafe"
        />
      </div>

      {/* Newsletter Performance */}
      <div className="card">
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>
          Newsletter Performance
        </h2>

        {sentNewsletters.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray)' }}>
            <TrendingUp size={64} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
              No sent newsletters yet
            </h3>
            <p>Send your first newsletter to see analytics here!</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Newsletter</th>
                  <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Opens</th>
                  <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Open Rate</th>
                  <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Clicks</th>
                  <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Click Rate</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Sent On</th>
                </tr>
              </thead>
              <tbody>
                {sentNewsletters.map((newsletter) => {
                  const stats = getNewsletterAnalytics(newsletter.id);
                  return (
                    <tr key={newsletter.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '1rem' }}>
                        <div>
                          <div style={{ fontWeight: '500' }}>{newsletter.title}</div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--gray)' }}>
                            {newsletter.id.slice(0, 8)}...
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          <Eye size={16} color="var(--gray)" />
                          {stats.opens}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <PercentageBadge value={stats.openRate} />
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          <MousePointer size={16} color="var(--gray)" />
                          {stats.clicks}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <PercentageBadge value={stats.clickRate} />
                      </td>
                      <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--gray)' }}>
                        {newsletter.sent_at
                          ? new Date(newsletter.sent_at).toLocaleDateString()
                          : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Insights */}
      <div style={{
        marginTop: '2rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem'
      }}>
        <InsightCard
          title="Best Performing Newsletter"
          value={sentNewsletters.length > 0
            ? sentNewsletters.reduce((best, curr) => {
                const currStats = getNewsletterAnalytics(curr.id);
                const bestStats = getNewsletterAnalytics(best.id);
                return parseFloat(currStats.openRate) > parseFloat(bestStats.openRate) ? curr : best;
              }).title
            : 'N/A'}
          color="#10b981"
        />
        <InsightCard
          title="Active Subscribers"
          value={subscribers.filter(s => s.status === 'active').length}
          color="#4f46e5"
        />
        <InsightCard
          title="Total Newsletters Sent"
          value={stats.totalSent}
          color="#f59e0b"
        />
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

function PercentageBadge({ value }) {
  const numValue = parseFloat(value);
  let color = '#6b7280';
  let bgColor = '#f3f4f6';

  if (numValue >= 30) {
    color = '#065f46';
    bgColor = '#d1fae5';
  } else if (numValue >= 15) {
    color = '#92400e';
    bgColor = '#fef3c7';
  }

  return (
    <span style={{
      display: 'inline-block',
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.875rem',
      fontWeight: '500',
      color,
      backgroundColor: bgColor
    }}>
      {value}%
    </span>
  );
}

function InsightCard({ title, value, color }) {
  return (
    <div className="card">
      <h3 style={{ fontSize: '0.875rem', color: 'var(--gray)', marginBottom: '0.5rem' }}>
        {title}
      </h3>
      <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color }}>
        {value}
      </p>
    </div>
  );
}
