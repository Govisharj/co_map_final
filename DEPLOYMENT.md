# Deployment Guide

## Production Deployment Checklist

### Security

- [ ] Change JWT_SECRET in .env to a strong random string
- [ ] Use environment variables for all sensitive data
- [ ] Enable HTTPS/SSL certificates
- [ ] Set up proper CORS origins (not wildcard *)
- [ ] Implement rate limiting
- [ ] Add input validation and sanitization
- [ ] Set secure cookie flags
- [ ] Implement password strength requirements
- [ ] Add account lockout after failed login attempts

### Database

- [ ] Use MongoDB Atlas or managed MongoDB service
- [ ] Set up database backups
- [ ] Create database indexes for performance
- [ ] Implement connection pooling
- [ ] Set up monitoring and alerts

### Backend (Node.js/Express)

- [ ] Set NODE_ENV=production
- [ ] Use PM2 or similar process manager
- [ ] Implement logging (Winston, Morgan)
- [ ] Set up error tracking (Sentry)
- [ ] Enable compression middleware
- [ ] Implement request timeout
- [ ] Add health check endpoint

### Frontend (React)

- [ ] Build production bundle: `npm run build`
- [ ] Optimize images and assets
- [ ] Enable code splitting
- [ ] Implement lazy loading
- [ ] Add service worker for PWA
- [ ] Set up CDN for static assets

### Environment Variables

Create `.env.production`:

```env
# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/curriculum_mapping

# Security
JWT_SECRET=your_very_long_random_secret_key_here_minimum_32_characters

# Server
PORT=5000
NODE_ENV=production

# Frontend URL (for CORS)
CLIENT_URL=https://yourdomain.com

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Deployment Options

### Option 1: Heroku

#### Backend Deployment

```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
cd server
heroku create your-app-name-api

# Set environment variables
heroku config:set MONGO_URI="your_mongodb_uri"
heroku config:set JWT_SECRET="your_secret"
heroku config:set NODE_ENV=production

# Deploy
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

#### Frontend Deployment

```bash
cd client
npm run build

# Deploy to Heroku or Netlify
# Update API URLs in code to point to Heroku backend
```

### Option 2: DigitalOcean/AWS/Azure

#### Backend Setup

```bash
# SSH into server
ssh user@your-server-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Clone repository
git clone your-repo-url
cd server
npm install

# Create .env file
nano .env
# Add production environment variables

# Start with PM2
pm2 start server.js --name curriculum-api
pm2 startup
pm2 save

# Set up Nginx reverse proxy
sudo apt install nginx
sudo nano /etc/nginx/sites-available/curriculum-api
```

Nginx configuration:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/curriculum-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Set up SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

#### Frontend Setup

```bash
# Build React app
cd client
npm run build

# Copy build folder to server
scp -r build/* user@your-server-ip:/var/www/curriculum-app/

# Nginx configuration for frontend
sudo nano /etc/nginx/sites-available/curriculum-app
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/curriculum-app;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Option 3: Vercel (Frontend) + Railway (Backend)

#### Backend on Railway

1. Go to railway.app
2. Create new project
3. Connect GitHub repository
4. Add environment variables
5. Deploy automatically

#### Frontend on Vercel

```bash
cd client
npm install -g vercel
vercel login
vercel

# Set environment variables in Vercel dashboard
# REACT_APP_API_URL=https://your-railway-backend.up.railway.app
```

### Option 4: Docker Deployment

Create `Dockerfile` in server:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password

  backend:
    build: ./server
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb://admin:password@mongodb:27017/curriculum_mapping?authSource=admin
      - JWT_SECRET=your_secret_key
      - NODE_ENV=production
    depends_on:
      - mongodb

  frontend:
    build: ./client
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

Deploy:

```bash
docker-compose up -d
```

## Post-Deployment

### Monitoring

- Set up uptime monitoring (UptimeRobot, Pingdom)
- Configure error tracking (Sentry)
- Set up log aggregation (Loggly, Papertrail)
- Monitor server resources (CPU, RAM, Disk)

### Backup Strategy

```bash
# MongoDB backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="your_mongodb_uri" --out=/backups/backup_$DATE
# Upload to S3 or cloud storage
```

### Performance Optimization

- Enable gzip compression
- Implement caching (Redis)
- Use CDN for static assets
- Optimize database queries
- Implement pagination
- Add database indexes

### Security Headers

Add to Express:

```javascript
const helmet = require('helmet');
app.use(helmet());

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});
```

## Maintenance

- Regular security updates
- Database backups
- Monitor error logs
- Performance testing
- User feedback collection
- Feature updates

## Rollback Plan

```bash
# PM2 rollback
pm2 list
pm2 stop curriculum-api
pm2 delete curriculum-api
# Deploy previous version
pm2 start server.js --name curriculum-api
```

## Support

For deployment issues:
- Check server logs: `pm2 logs`
- Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
- Check MongoDB logs
- Verify environment variables
- Test API endpoints with Postman
