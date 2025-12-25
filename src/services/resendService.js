// Email sending service using InsForge edge function
import { insforge } from '../lib/insforge';

export const resendService = {
  /**
   * Send a newsletter to a single subscriber
   */
  async sendNewsletter({ to, subject, html, from = 'onboarding@resend.dev' }) {
    try {
      console.log('Sending email via edge function:', { from, to, subject });
      
      const { data, error } = await insforge.functions.invoke('send-email', {
        body: {
          to,
          subject,
          html,
          from,
        },
      });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Failed to send email');
      }

      // Check if the response itself has an error
      if (data && data.error) {
        console.error('Resend error:', data.error);
        throw new Error(data.error);
      }

      console.log('Email sent successfully:', data);
      return { success: true, data };
    } catch (error) {
      console.error('Error sending email:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Send newsletter to multiple subscribers
   */
  async sendBulkNewsletter({ subscribers, subject, html, from = 'onboarding@resend.dev' }) {
    try {
      console.log('Sending bulk emails:', { 
        from, 
        subscriberCount: subscribers.length, 
        subject 
      });
      
      const results = await Promise.allSettled(
        subscribers.map(subscriber => {
          console.log('Sending to:', subscriber.email);
          return insforge.functions.invoke('send-email', {
            body: {
              from,
              to: subscriber.email,
              subject,
              html,
            },
          });
        })
      );

      const successful = results.filter(r => r.status === 'fulfilled' && !r.value.error).length;
      const failed = results.filter(r => r.status === 'rejected' || r.value.error).length;

      console.log('Bulk send results:', { successful, failed, total: subscribers.length });
      
      // Log any failures
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`Failed to send to ${subscribers[index].email}:`, result.reason);
        } else if (result.value.error) {
          console.error(`Failed to send to ${subscribers[index].email}:`, result.value.error);
        }
      });

      return {
        success: true,
        summary: {
          total: subscribers.length,
          successful,
          failed,
        },
        results,
      };
    } catch (error) {
      console.error('Error sending bulk emails:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Send a test email
   */
  async sendTestEmail({ to, subject, html, from = 'onboarding@resend.dev' }) {
    return this.sendNewsletter({ to, subject, html, from });
  },
};
