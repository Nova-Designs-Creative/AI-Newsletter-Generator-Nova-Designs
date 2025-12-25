import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '@insforge/react';
import { insforge } from '../lib/insforge';
import { ArrowLeft, Send, Calendar, Loader, Sparkles } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';

export default function EditNewsletter() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [newsletter, setNewsletter] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');

  useEffect(() => {
    if (user && id) {
      loadNewsletter();
    }
  }, [user, id]);

  const loadNewsletter = async () => {
    try {
      const { data, error } = await insforge.database
        .from('newsletters')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;

      setNewsletter(data);
      setTitle(data.title);
      setContent(data.html_content || data.content?.html || '');

      if (data.scheduled_at) {
        const date = new Date(data.scheduled_at);
        setScheduledDate(date.toISOString().split('T')[0]);
        setScheduledTime(date.toTimeString().slice(0, 5));
      }
    } catch (error) {
      console.error('Error loading newsletter:', error);
      alert('Failed to load newsletter');
      navigate('/newsletters');
    } finally {
      setLoading(false);
    }
  };

  const saveNewsletter = async (status = 'draft') => {
    if (!title.trim()) {
      alert('Please enter a title');
      return;
    }

    setSaving(true);
    try {
      const updateData = {
        title: title.trim(),
        content: { html: content },
        html_content: content,
        status: status,
        updated_at: new Date().toISOString()
      };

      if (status === 'scheduled' && scheduledDate && scheduledTime) {
        updateData.scheduled_at = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
      }

      const { error } = await insforge.database
        .from('newsletters')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      if (status === 'scheduled') {
        alert('Newsletter scheduled successfully!');
      } else {
        alert('Newsletter saved successfully!');
      }

      navigate('/newsletters');
    } catch (error) {
      console.error('Error saving newsletter:', error);
      alert('Failed to save newsletter');
    } finally {
      setSaving(false);
    }
  };

  const scheduleNewsletter = () => {
    if (!scheduledDate || !scheduledTime) {
      alert('Please select both date and time');
      return;
    }

    const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    if (scheduledDateTime < new Date()) {
      alert('Scheduled time must be in the future');
      return;
    }

    saveNewsletter('scheduled');
  };

  const sendNow = async () => {
    if (!confirm('Are you sure you want to send this newsletter now to all active subscribers?')) {
      return;
    }

    // First save the newsletter
    if (!title.trim()) {
      alert('Please enter a title');
      return;
    }

    setSending(true);
    try {
      // Update newsletter content first
      const { error: updateError } = await insforge.database
        .from('newsletters')
        .update({
          title: title.trim(),
          content: { html: content },
          html_content: content,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (updateError) throw updateError;

      // Call the send-newsletter function
      const { data, error } = await insforge.functions.invoke('send-newsletter', {
        body: { newsletterId: id }
      });

      if (error) throw error;

      if (data.error) {
        alert(data.error + (data.message ? '\n' + data.message : ''));
        return;
      }

      alert(`Newsletter sent successfully to ${data.sentCount} subscribers!`);
      navigate('/newsletters');
    } catch (error) {
      console.error('Error sending newsletter:', error);
      alert('Failed to send newsletter: ' + (error.message || 'Unknown error'));
    } finally {
      setSending(false);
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

  if (!newsletter) {
    return <div>Newsletter not found</div>;
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <button
          onClick={() => navigate('/newsletters')}
          className="btn"
          style={{
            backgroundColor: 'transparent',
            color: 'var(--gray)',
            padding: '0.5rem 1rem',
            marginBottom: '1rem'
          }}
        >
          <ArrowLeft size={20} />
          Back to Newsletters
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Edit Newsletter</h1>
          <span className={`badge badge-${newsletter.status === 'sent' ? 'success' : newsletter.status === 'scheduled' ? 'info' : 'warning'}`}>
            {newsletter.status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Title */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <label style={{
          display: 'block',
          marginBottom: '0.5rem',
          fontWeight: '500',
          color: 'var(--dark)'
        }}>
          Newsletter Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
          disabled={newsletter.status === 'sent'}
        />
      </div>

      {/* Editor */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
          Newsletter Content
        </h2>
        <RichTextEditor
          content={content}
          onChange={setContent}
        />
      </div>

      {/* Schedule Section */}
      {newsletter.status !== 'sent' && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1rem'
          }}>
            <Calendar size={24} color="#4f46e5" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>
              Schedule Newsletter
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: 'var(--dark)'
              }}>
                Date
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="input"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: 'var(--dark)'
              }}>
                Time
              </label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <button
            onClick={scheduleNewsletter}
            disabled={saving}
            className="btn"
            style={{
              backgroundColor: '#06b6d4',
              color: 'white',
              width: '100%',
              justifyContent: 'center'
            }}
          >
            {saving ? (
              <>
                <Loader size={20} className="animate-spin" />
                Scheduling...
              </>
            ) : (
              <>
                <Calendar size={20} />
                Schedule Newsletter
              </>
            )}
          </button>
        </div>
      )}

      {/* Actions */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        justifyContent: 'flex-end'
      }}>
        <button
          onClick={() => navigate('/newsletters')}
          className="btn btn-secondary"
        >
          Cancel
        </button>
        
        {newsletter.status !== 'sent' && (
          <>
            <button
              onClick={() => saveNewsletter('draft')}
              disabled={saving || sending}
              className="btn"
              style={{
                backgroundColor: '#6b7280',
                color: 'white'
              }}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              onClick={sendNow}
              disabled={saving || sending}
              className="btn"
              style={{
                backgroundColor: '#10b981',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              {sending ? (
                <>
                  <Loader size={20} className="animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Send Now
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
