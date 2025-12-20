# API & Integration Guide

## InsForge SDK Integration

This application uses the InsForge SDK for all backend operations.

### Configuration

```javascript
// src/lib/insforge.js
import { createClient } from '@insforge/sdk';

export const insforge = createClient({
  baseUrl: import.meta.env.VITE_INSFORGE_BASE_URL,
  anonKey: import.meta.env.VITE_INSFORGE_ANON_KEY,
});
```

---

## Database Operations

### Newsletters

#### Create Newsletter
```javascript
const { data, error } = await insforge.database
  .from('newsletters')
  .insert([{
    user_id: user.id,
    title: 'Newsletter Title',
    content: { html: '<p>Content here</p>' },
    html_content: '<p>Content here</p>',
    status: 'draft'
  }])
  .select();
```

#### Get All Newsletters
```javascript
const { data, error } = await insforge.database
  .from('newsletters')
  .select('*')
  .eq('user_id', user.id)
  .order('created_at', { ascending: false });
```

#### Get Single Newsletter
```javascript
const { data, error } = await insforge.database
  .from('newsletters')
  .select('*')
  .eq('id', newsletterId)
  .eq('user_id', user.id)
  .single();
```

#### Update Newsletter
```javascript
const { data, error } = await insforge.database
  .from('newsletters')
  .update({
    title: 'Updated Title',
    content: { html: updatedHtml },
    html_content: updatedHtml,
    status: 'scheduled',
    scheduled_at: new Date('2025-01-01').toISOString()
  })
  .eq('id', newsletterId)
  .select();
```

#### Delete Newsletter
```javascript
const { error } = await insforge.database
  .from('newsletters')
  .delete()
  .eq('id', newsletterId);
```

---

### Subscribers

#### Add Subscriber
```javascript
const { data, error } = await insforge.database
  .from('subscribers')
  .insert([{
    user_id: user.id,
    email: 'subscriber@example.com',
    name: 'John Doe',
    status: 'active'
  }])
  .select();
```

#### Get All Subscribers
```javascript
const { data, error } = await insforge.database
  .from('subscribers')
  .select('*')
  .eq('user_id', user.id)
  .order('created_at', { ascending: false });
```

#### Update Subscriber Status
```javascript
const { error } = await insforge.database
  .from('subscribers')
  .update({
    status: 'unsubscribed',
    unsubscribed_at: new Date().toISOString()
  })
  .eq('id', subscriberId);
```

#### Delete Subscriber
```javascript
const { error } = await insforge.database
  .from('subscribers')
  .delete()
  .eq('id', subscriberId);
```

---

### Analytics

#### Create Analytics Record
```javascript
const { data, error } = await insforge.database
  .from('newsletter_analytics')
  .insert([{
    newsletter_id: newsletterId,
    subscriber_id: subscriberId,
    opened_at: new Date().toISOString()
  }])
  .select();
```

#### Update Click Data
```javascript
const { error } = await insforge.database
  .from('newsletter_analytics')
  .update({
    clicked_at: new Date().toISOString(),
    click_count: currentCount + 1,
    links_clicked: [...existingLinks, newLink]
  })
  .eq('newsletter_id', newsletterId)
  .eq('subscriber_id', subscriberId);
```

#### Get Newsletter Analytics
```javascript
const { data, error } = await insforge.database
  .from('newsletter_analytics')
  .select('*')
  .eq('newsletter_id', newsletterId);
```

---

## AI Integration

### Generate Newsletter Content

```javascript
const response = await insforge.ai.chat.completions.create({
  model: 'openai/gpt-4o',
  messages: [
    {
      role: 'system',
      content: 'You are a professional newsletter writer. Create engaging, well-structured newsletter content in HTML format.'
    },
    {
      role: 'user',
      content: `Write a newsletter about: ${topic}. Tone: ${tone}`
    }
  ],
  temperature: 0.7,
  maxTokens: 2000
});

const generatedContent = response.choices[0].message.content;
```

### Generate Newsletter with Images

```javascript
const response = await insforge.ai.chat.completions.create({
  model: 'openai/gpt-4o',
  messages: [
    {
      role: 'user',
      content: [
        { type: 'text', text: 'Create a newsletter about this topic with relevant images' },
        {
          type: 'image_url',
          image_url: {
            url: 'https://example.com/reference-image.jpg'
          }
        }
      ]
    }
  ]
});
```

### Generate AI Images

```javascript
const response = await insforge.ai.images.generate({
  model: 'google/gemini-2.5-flash-image-preview',
  prompt: 'A modern newsletter header image about digital marketing',
  size: '1024x1024'
});

const base64Image = response.data[0].b64_json;
// Convert to blob and upload to storage
```

---

## Authentication

### Using Auth Hooks

```javascript
import { useAuth, useUser } from '@insforge/react';

function MyComponent() {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();

  if (!isLoaded) return <div>Loading...</div>;
  if (!isSignedIn) return <div>Please sign in</div>;

  return <div>Welcome, {user.email}!</div>;
}
```

### Auth Components

```javascript
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton
} from '@insforge/react';

function Navigation() {
  return (
    <>
      <SignedOut>
        <SignInButton />
        <SignUpButton />
      </SignedOut>
      <SignedIn>
        <UserButton />
      </SignedIn>
    </>
  );
}
```

---

## Storage Operations

### Upload Image

```javascript
// Convert base64 to blob
const base64Response = await fetch(`data:image/png;base64,${base64String}`);
const blob = await base64Response.blob();

// Upload to storage
const { data, error } = await insforge.storage
  .from('newsletter-images')
  .uploadAuto(blob);

if (data) {
  const imageUrl = data.url;
  // Store URL in database
}
```

### Save Image Reference

```javascript
const { data, error } = await insforge.database
  .from('newsletter_images')
  .insert([{
    user_id: user.id,
    newsletter_id: newsletterId,
    image_url: imageUrl,
    prompt: 'AI generation prompt',
    alt_text: 'Description'
  }])
  .select();
```

---

## Query Patterns

### Pagination

```javascript
const page = 1;
const pageSize = 10;
const from = (page - 1) * pageSize;
const to = from + pageSize - 1;

const { data, count } = await insforge.database
  .from('newsletters')
  .select('*', { count: 'exact' })
  .range(from, to)
  .order('created_at', { ascending: false });
```

### Search/Filter

```javascript
const { data } = await insforge.database
  .from('subscribers')
  .select('*')
  .ilike('email', `%${searchTerm}%`)
  .eq('status', 'active');
```

### Aggregations

```javascript
// Count active subscribers
const { count } = await insforge.database
  .from('subscribers')
  .select('*', { count: 'exact', head: true })
  .eq('user_id', user.id)
  .eq('status', 'active');

// Calculate open rate
const { data: analytics } = await insforge.database
  .from('newsletter_analytics')
  .select('opened_at')
  .eq('newsletter_id', newsletterId);

const opens = analytics.filter(a => a.opened_at !== null).length;
const openRate = (opens / totalSent) * 100;
```

### Joins (Future Enhancement)

```javascript
// Get newsletters with analytics
const { data } = await insforge.database
  .from('newsletters')
  .select(`
    *,
    newsletter_analytics (
      opened_at,
      click_count
    )
  `)
  .eq('user_id', user.id);
```

---

## Error Handling

### Standard Pattern

```javascript
try {
  const { data, error } = await insforge.database
    .from('newsletters')
    .select('*');

  if (error) throw error;

  // Handle success
  setNewsletters(data);
} catch (error) {
  console.error('Error:', error);
  // Show user-friendly message
  alert('Failed to load newsletters');
}
```

### Loading States

```javascript
const [loading, setLoading] = useState(true);

useEffect(() => {
  loadData();
}, []);

const loadData = async () => {
  try {
    setLoading(true);
    // Fetch data
  } catch (error) {
    // Handle error
  } finally {
    setLoading(false);
  }
};
```

---

## Real-Time Features (Future)

### Subscribe to Changes

```javascript
// Subscribe to newsletter updates
const subscription = insforge.database
  .from('newsletters')
  .on('INSERT', payload => {
    console.log('New newsletter:', payload.new);
  })
  .on('UPDATE', payload => {
    console.log('Newsletter updated:', payload.new);
  })
  .subscribe();

// Cleanup
return () => subscription.unsubscribe();
```

---

## Rate Limiting

### Best Practices

```javascript
// Debounce search
import { debounce } from 'lodash';

const debouncedSearch = debounce(async (term) => {
  const { data } = await insforge.database
    .from('subscribers')
    .select('*')
    .ilike('email', `%${term}%`);
  setResults(data);
}, 300);
```

---

## Testing

### Mock InsForge Client

```javascript
// tests/mocks/insforge.js
export const mockInsforge = {
  database: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ data: [], error: null }))
      }))
    }))
  }
};
```

---

## Environment-Specific Configs

### Development

```javascript
if (import.meta.env.DEV) {
  console.log('Running in development mode');
  // Enable debug logging
}
```

### Production

```javascript
if (import.meta.env.PROD) {
  // Disable console logs
  console.log = () => {};
}
```

---

## Common Patterns

### Fetch User-Specific Data

```javascript
const { user } = useUser();

useEffect(() => {
  if (user) {
    loadUserData();
  }
}, [user]);

const loadUserData = async () => {
  const { data } = await insforge.database
    .from('newsletters')
    .select('*')
    .eq('user_id', user.id);
};
```

### Optimistic Updates

```javascript
const deleteNewsletter = async (id) => {
  // Optimistically update UI
  setNewsletters(prev => prev.filter(n => n.id !== id));

  try {
    const { error } = await insforge.database
      .from('newsletters')
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    // Rollback on error
    loadNewsletters();
    alert('Failed to delete');
  }
};
```

---

## API Limits

**InsForge Free Tier:**
- Database: 500 MB
- Storage: 1 GB
- AI Requests: Check your plan
- API Calls: Rate limited

**Optimization Tips:**
- Cache frequently accessed data
- Use pagination for large lists
- Implement lazy loading
- Debounce search queries
- Batch operations when possible

---

## Support & Documentation

- **InsForge Docs**: https://insforge.com/docs
- **React Docs**: https://react.dev
- **Tiptap Docs**: https://tiptap.dev
- **Vite Docs**: https://vitejs.dev
