import { useState } from 'react';
import { useResend } from '../hooks/useResend';

export default function SendNewsletterModal({ isOpen, onClose, newsletter, subscribers }) {
  const { sendBulkNewsletter, loading } = useResend();
  const [sendType, setSendType] = useState('all');
  const [testEmail, setTestEmail] = useState('');
  const [result, setResult] = useState(null);

  const handleSend = async () => {
    if (sendType === 'test') {
      if (!testEmail) {
        alert('Please enter a test email address');
        return;
      }
      
      const response = await sendBulkNewsletter({
        subscribers: [{ email: testEmail }],
        subject: newsletter.title,
        html: newsletter.html_content || newsletter.content,
      });
      
      setResult(response);
    } else {
      const response = await sendBulkNewsletter({
        subscribers,
        subject: newsletter.title,
        html: newsletter.html_content || newsletter.content,
      });
      
      setResult(response);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-4">Send Newsletter</h2>
        
        {!result ? (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Send to:</label>
              <select
                value={sendType}
                onChange={(e) => setSendType(e.target.value)}
                className="w-full border rounded px-3 py-2"
              >
                <option value="all">All Subscribers ({subscribers?.length || 0})</option>
                <option value="test">Test Email</option>
              </select>
            </div>

            {sendType === 'test' && (
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Test Email:</label>
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="test@example.com"
                  className="w-full border rounded px-3 py-2"
                  style={{ backgroundColor: '#ffffff', color: '#111827' }}
                />
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={handleSend}
                disabled={loading}
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send'}
              </button>
              <button
                onClick={onClose}
                disabled={loading}
                className="flex-1 bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mb-4">
              {result.success ? (
                <div className="text-green-600">
                  <p className="font-semibold">✓ Newsletter sent successfully!</p>
                  {result.summary && (
                    <p className="text-sm mt-2">
                      Sent: {result.summary.successful} / {result.summary.total}
                      {result.summary.failed > 0 && ` (${result.summary.failed} failed)`}
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-red-600">
                  <p className="font-semibold">✗ Failed to send newsletter</p>
                  <p className="text-sm mt-2">{result.error}</p>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setResult(null);
                onClose();
              }}
              className="w-full bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
            >
              Close
            </button>
          </>
        )}
      </div>
    </div>
  );
}
