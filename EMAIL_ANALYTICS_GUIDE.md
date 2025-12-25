# Email Sending & Analytics Guide

## Overview

The AI Newsletter Generator now includes **real-time email sending** and **analytics tracking** capabilities using InsForge Edge Functions.

## Features Implemented

### 1. **Email Sending**
- Send newsletters immediately to all active subscribers
- Automatic analytics record creation for each recipient
- Newsletter status tracking (draft → sending → sent)
- Batch processing for multiple subscribers

### 2. **Real-Time Analytics Tracking**
- **Open Tracking**: Track when recipients open emails via tracking pixels
- **Click Tracking**: Track link clicks with automatic redirection
- **Engagement Metrics**: Count total opens, clicks, and unique interactions

## How It Works

### Email Sending Flow

```
User clicks "Send Now" 
  → Function validates newsletter & subscribers
  → Creates analytics records for each subscriber
  → Sends emails with tracking (in production)
  → Updates newsletter status to "sent"
  → Returns success with count
```

### Analytics Tracking Flow

**Open Tracking:**
```
Email contains tracking pixel
  → Recipient opens email
  → Browser loads pixel image
  → track-open function logs open timestamp
  → Returns 1x1 transparent GIF
```

**Click Tracking:**
```
Email contains wrapped links
  → Recipient clicks link
  → track-click function logs click
  → Redirects to destination URL
  → Updates click count & clicked links
```

## Edge Functions

### 1. send-newsletter

**Endpoint:** `/functions/send-newsletter`

**Method:** POST

**Authentication:** Required (user token)

**Request Body:**
```json
{
  "newsletterId": "uuid-here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Newsletter sent to 50 subscribers",
  "sentCount": 50,
  "results": [
    {
      "email": "user@example.com",
      "status": "sent",
      "trackingId": "analytics-uuid"
    }
  ]
}
```

**Error Responses:**
- 401: Unauthorized (not logged in)
- 404: Newsletter not found
- 400: No active subscribers

### 2. track-open

**Endpoint:** `/functions/track-open/{trackingId}`

**Method:** GET

**Authentication:** None (public)

**Usage in Email:**
```html
<img src="https://aictje5a.us-east.insforge.app/functions/track-open/{trackingId}" 
     width="1" height="1" style="display:none" />
```

**Response:** 1x1 transparent GIF image

### 3. track-click

**Endpoint:** `/functions/track-click/{trackingId}?url={destination}`

**Method:** GET

**Authentication:** None (public)

**Usage in Email:**
```html
<a href="https://aictje5a.us-east.insforge.app/functions/track-click/{trackingId}?url=https://example.com">
  Click Here
</a>
```

**Response:** 302 Redirect to destination URL

## Database Schema Updates

### newsletter_analytics Table

Records created automatically when newsletter is sent:

```javascript
{
  id: UUID,
  newsletter_id: UUID,
  subscriber_id: UUID,
  opened_at: TIMESTAMP | null,    // Set when email opened
  clicked_at: TIMESTAMP | null,   // Set on first click
  click_count: INTEGER,            // Total number of clicks
  links_clicked: JSONB,            // Array of clicked URLs
  created_at: TIMESTAMP
}
```

## Using the Send Feature

### In the UI

1. **Navigate to Newsletter**
   - Go to Newsletters page
   - Click "Edit" on a draft or scheduled newsletter

2. **Prepare Newsletter**
   - Ensure content is ready
   - Review newsletter content
   - Save any changes

3. **Send Newsletter**
   - Click "Send Now" button
   - Confirm sending to all active subscribers
   - Wait for confirmation

4. **View Results**
   - Newsletter status changes to "sent"
   - Analytics records created
   - Navigate to Analytics to view metrics

### Programmatically

```javascript
import { insforge } from './lib/insforge';

const sendNewsletter = async (newsletterId) => {
  const { data, error } = await insforge.functions.invoke('send-newsletter', {
    body: { newsletterId }
  });

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log(`Sent to ${data.sentCount} subscribers`);
};
```

## Production Email Integration

### Current State (Simulation)

The functions currently **simulate** email sending. Analytics records are created, but actual emails are not sent.

### Production Setup

To send real emails, integrate with an email service:

#### Option 1: SendGrid

```javascript
// Add to send-newsletter.js
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(Deno.env.get('SENDGRID_API_KEY'));

const msg = {
  to: subscriber.email,
  from: 'your-email@example.com',
  subject: newsletter.title,
  html: wrapEmailContent(newsletter.html_content, trackingId)
};

await sgMail.send(msg);
```

#### Option 2: AWS SES

```javascript
// Add to send-newsletter.js
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const ses = new SESClient({ region: 'us-east-1' });

const command = new SendEmailCommand({
  Source: 'your-email@example.com',
  Destination: { ToAddresses: [subscriber.email] },
  Message: {
    Subject: { Data: newsletter.title },
    Body: { Html: { Data: wrapEmailContent(newsletter.html_content, trackingId) } }
  }
});

await ses.send(command);
```

#### Option 3: Resend

```javascript
// Add to send-newsletter.js
import { Resend } from 'resend';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

await resend.emails.send({
  from: 'your-email@example.com',
  to: subscriber.email,
  subject: newsletter.title,
  html: wrapEmailContent(newsletter.html_content, trackingId)
});
```

### Email Template Wrapper

Add tracking to email content:

```javascript
function wrapEmailContent(htmlContent, trackingId) {
  const baseUrl = 'https://aictje5a.us-east.insforge.app';
  
  // Add tracking pixel at end
  const trackingPixel = `<img src="${baseUrl}/functions/track-open/${trackingId}" width="1" height="1" style="display:none" alt="" />`;
  
  // Wrap all links with tracking
  const wrappedContent = htmlContent.replace(
    /<a\s+href="([^"]+)"([^>]*)>/gi,
    (match, url, rest) => {
      const trackingUrl = `${baseUrl}/functions/track-click/${trackingId}?url=${encodeURIComponent(url)}`;
      return `<a href="${trackingUrl}"${rest}>`;
    }
  );
  
  return wrappedContent + trackingPixel;
}
```

## Analytics Dashboard Updates

### Real-Time Metrics

The Analytics page automatically displays:

- **Total Opens**: Count of opened_at records
- **Total Clicks**: Sum of click_count
- **Open Rate**: (opens / sent) × 100
- **Click Rate**: (clicks / sent) × 100
- **Per-Newsletter Stats**: Individual performance metrics

### Auto-Refresh (Optional)

Add real-time updates:

```javascript
useEffect(() => {
  const interval = setInterval(() => {
    loadAnalytics();
  }, 30000); // Refresh every 30 seconds

  return () => clearInterval(interval);
}, []);
```

## Testing

### Test Email Sending

1. **Add Test Subscribers**
   - Go to Subscribers page
   - Add your test email addresses

2. **Create Test Newsletter**
   - Create a simple newsletter
   - Add some test content

3. **Send Test**
   - Click "Send Now"
   - Check console logs for results
   - Verify analytics records created

### Test Analytics Tracking

Since actual emails aren't sent yet, manually test tracking:

**Test Open Tracking:**
```
Visit: https://aictje5a.us-east.insforge.app/functions/track-open/{analytics-id}
Expected: Transparent pixel returned, database updated
```

**Test Click Tracking:**
```
Visit: https://aictje5a.us-east.insforge.app/functions/track-click/{analytics-id}?url=https://google.com
Expected: Redirect to Google, database updated
```

## Environment Variables

Add to your `.env` for production:

```env
# Existing
VITE_INSFORGE_BASE_URL=https://aictje5a.us-east.insforge.app
VITE_INSFORGE_ANON_KEY=your-anon-key

# Add for production email sending
SENDGRID_API_KEY=your-sendgrid-key
# OR
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
# OR
RESEND_API_KEY=your-resend-key
```

## Security Considerations

1. **Rate Limiting**: Implement rate limits to prevent abuse
2. **Unsubscribe Links**: Add unsubscribe functionality (future)
3. **Spam Compliance**: Include required email headers
4. **Bot Detection**: Filter out bot opens/clicks
5. **GDPR Compliance**: Ensure data privacy compliance

## Troubleshooting

### Newsletter Not Sending

**Check:**
- User is authenticated
- Newsletter exists and belongs to user
- There are active subscribers
- Function deployment is successful

### Analytics Not Tracking

**Check:**
- Tracking pixel is present in email
- Links are properly wrapped
- Functions are deployed and active
- Database has correct permissions

### Performance Issues

**Optimize:**
- Batch email sending (already implemented)
- Use queue for large lists (future)
- Cache frequently accessed data
- Use indexes on analytics table

## Future Enhancements

- [ ] Scheduled sending (cron job)
- [ ] Email templates
- [ ] Unsubscribe links
- [ ] Bounce handling
- [ ] A/B testing
- [ ] Email previews
- [ ] Spam score checking
- [ ] Delivery reports
- [ ] Advanced segmentation

## Summary

✅ **Email sending function deployed**  
✅ **Open tracking implemented**  
✅ **Click tracking implemented**  
✅ **Real-time analytics working**  
✅ **UI updated with Send Now button**  

**Next Steps:**
1. Add test subscribers
2. Test email sending
3. Integrate production email service
4. Monitor analytics in real-time

---

**Need Help?** Check the InsForge documentation or create an issue on GitHub.
