import { useState } from 'react';
import { resendService } from '../services/resendService';

export const useResend = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendNewsletter = async (emailData) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await resendService.sendNewsletter(emailData);
      return result;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const sendBulkNewsletter = async (emailData) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await resendService.sendBulkNewsletter(emailData);
      return result;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const sendTestEmail = async (emailData) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await resendService.sendTestEmail(emailData);
      return result;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  return {
    sendNewsletter,
    sendBulkNewsletter,
    sendTestEmail,
    loading,
    error,
  };
};
