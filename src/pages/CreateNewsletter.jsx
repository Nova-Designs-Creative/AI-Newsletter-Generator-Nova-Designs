import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@insforge/react';
import { insforge } from '../lib/insforge';
import { Sparkles, ArrowLeft, Loader } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';

export default function CreateNewsletter() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('professional');
  const [content, setContent] = useState('');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  const generateContent = async () => {
    if (!topic.trim()) {
      alert('Please enter a topic for your newsletter');
      return;
    }

    setGenerating(true);
    try {
      const prompt = `Write a professional newsletter about: ${topic}. 
      Tone: ${tone}
      Include:
      - An engaging headline
      - An introduction that hooks the reader
      - 3-4 main points with details
      - A conclusion with a call to action
      - Keep it concise and easy to read
      
      Format it in HTML with proper headings, paragraphs, and lists.`;

      const response = await insforge.ai.chat.completions.create({
        model: 'openai/gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a professional newsletter writer. Create engaging, well-structured newsletter content in HTML format.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        maxTokens: 2000
      });

      const generatedContent = response.choices[0].message.content;
      
      // Extract title if not set
      if (!title.trim()) {
        const titleMatch = generatedContent.match(/<h1>(.*?)<\/h1>/i);
        if (titleMatch) {
          setTitle(titleMatch[1]);
        } else {
          setTitle(topic);
        }
      }
      
      setContent(generatedContent);
    } catch (error) {
      console.error('Error generating content:', error);
      alert('Failed to generate content. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const saveNewsletter = async (status = 'draft') => {
    if (!title.trim()) {
      alert('Please enter a title for your newsletter');
      return;
    }

    if (!content.trim()) {
      alert('Please add content to your newsletter');
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await insforge.database
        .from('newsletters')
        .insert([{
          user_id: user.id,
          title: title.trim(),
          content: { html: content },
          html_content: content,
          status: status
        }])
        .select();

      if (error) throw error;

      navigate('/newsletters');
    } catch (error) {
      console.error('Error saving newsletter:', error);
      alert('Failed to save newsletter. Please try again.');
    } finally {
      setSaving(false);
    }
  };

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
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Create Newsletter</h1>
      </div>

      {/* AI Generation Section */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem'
        }}>
          <Sparkles size={24} color="#4f46e5" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>
            Generate with AI
          </h2>
        </div>

        <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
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
              placeholder="e.g., Top 5 Digital Marketing Trends for 2025"
              className="input"
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: 'var(--dark)'
            }}>
              Topic or Description
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Describe what you want your newsletter to be about..."
              rows={3}
              className="input"
              style={{ resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: 'var(--dark)'
            }}>
              Tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="input"
            >
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="casual">Casual</option>
              <option value="enthusiastic">Enthusiastic</option>
              <option value="informative">Informative</option>
            </select>
          </div>
        </div>

        <button
          onClick={generateContent}
          disabled={generating}
          className="btn btn-primary"
          style={{
            width: '100%',
            justifyContent: 'center',
            padding: '0.75rem'
          }}
        >
          {generating ? (
            <>
              <Loader size={20} className="animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate Content
            </>
          )}
        </button>
      </div>

      {/* Editor Section */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
          Newsletter Content
        </h2>
        <RichTextEditor content={content} onChange={setContent} />
      </div>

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
        <button
          onClick={() => saveNewsletter('draft')}
          disabled={saving}
          className="btn"
          style={{
            backgroundColor: '#6b7280',
            color: 'white'
          }}
        >
          {saving ? 'Saving...' : 'Save as Draft'}
        </button>
        <button
          onClick={() => saveNewsletter('draft')}
          disabled={saving}
          className="btn btn-primary"
        >
          {saving ? 'Saving...' : 'Save & Continue'}
        </button>
      </div>
    </div>
  );
}
