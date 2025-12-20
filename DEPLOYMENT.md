# Deployment Guide

## Prerequisites

- Node.js 18+ installed
- Git installed
- InsForge account

## Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_INSFORGE_BASE_URL=https://aictje5a.us-east.insforge.app
VITE_INSFORGE_ANON_KEY=your-anon-key-here
```

## Deployment Options

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
vercel
```

3. **Add Environment Variables**
- Go to Vercel Dashboard > Project Settings > Environment Variables
- Add `VITE_INSFORGE_BASE_URL` and `VITE_INSFORGE_ANON_KEY`

4. **Redeploy**
```bash
vercel --prod
```

### Option 2: Netlify

1. **Install Netlify CLI**
```bash
npm install -g netlify-cli
```

2. **Build the project**
```bash
npm run build
```

3. **Deploy**
```bash
netlify deploy --prod --dir=dist
```

4. **Configure Environment Variables**
- Go to Netlify Dashboard > Site Settings > Environment Variables
- Add your InsForge credentials

### Option 3: GitHub Pages

1. **Update `vite.config.js`**
```javascript
export default defineConfig({
  base: '/your-repo-name/',
  // ... other config
})
```

2. **Build**
```bash
npm run build
```

3. **Deploy using gh-pages**
```bash
npm install -g gh-pages
gh-pages -d dist
```

### Option 4: Docker

1. **Create `Dockerfile`**
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

2. **Build and run**
```bash
docker build -t newsletter-generator .
docker run -p 80:80 newsletter-generator
```

## Post-Deployment Checklist

- [ ] Verify environment variables are set
- [ ] Test authentication (email and OAuth)
- [ ] Test AI content generation
- [ ] Test subscriber management
- [ ] Test analytics dashboard
- [ ] Verify CORS settings if needed
- [ ] Set up custom domain (optional)
- [ ] Configure SSL certificate
- [ ] Set up monitoring/error tracking

## Production Considerations

### Performance

- Enable compression in your hosting platform
- Use CDN for static assets
- Optimize images before upload
- Enable browser caching

### Security

- Use HTTPS only
- Regularly update dependencies
- Monitor for security vulnerabilities
- Implement rate limiting for API calls

### Monitoring

Consider adding:
- Error tracking (Sentry, LogRocket)
- Analytics (Google Analytics, Plausible)
- Uptime monitoring
- Performance monitoring

## Troubleshooting

### Build fails
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear npm cache: `npm cache clean --force`
- Check Node.js version: `node --version`

### Environment variables not working
- Ensure variables start with `VITE_`
- Restart dev server after changing .env
- For production, set variables in hosting platform

### Authentication issues
- Verify OAuth redirect URLs in InsForge dashboard
- Check CORS settings
- Verify anon key is correct

## Updating the Application

```bash
# Pull latest changes
git pull origin main

# Install new dependencies
npm install

# Rebuild
npm run build

# Redeploy (platform-specific)
```

## Rollback

If deployment fails:

1. **Vercel**: Use the dashboard to rollback to previous deployment
2. **Netlify**: Use the dashboard to restore from deployment history
3. **Docker**: Switch to previous image tag

## Support Resources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [InsForge Documentation](https://insforge.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com/)
