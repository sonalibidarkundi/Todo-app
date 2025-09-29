# 🚀 Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the Todo Application to various hosting platforms and environments.

## Deployment Options

### 1. Frontend Deployment
- **Static Hosting**: Netlify, Vercel, GitHub Pages
- **Container**: Docker, Kubernetes
- **Cloud**: AWS S3 + CloudFront, Google Cloud Storage

### 2. Backend Deployment
- **Serverless**: AWS Lambda, Google Cloud Functions
- **Container**: Docker, Heroku, DigitalOcean
- **Cloud**: AWS EC2, Google Compute Engine, Azure VMs

### 3. Database Deployment
- **MongoDB Atlas**: Cloud MongoDB service
- **Self-hosted**: AWS RDS, Google Cloud SQL
- **Container**: Docker MongoDB

## Prerequisites

### Environment Variables
Create environment-specific configuration files:

#### Development (.env)
```env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/todoapp
PORT=5000
CLIENT_URL=http://localhost:3000
```

#### Production (.env.production)
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/todoapp
PORT=5000
CLIENT_URL=https://yourdomain.com
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
```

## Quick Deployment

### Option 1: Heroku (Easiest)

#### Backend Deployment
1. **Install Heroku CLI:**
   ```bash
   curl https://cli-assets.heroku.com/install.sh | sh
   ```

2. **Login to Heroku:**
   ```bash
   heroku login
   ```

3. **Create Heroku app:**
   ```bash
   heroku create your-todo-app-backend
   ```

4. **Set environment variables:**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set MONGODB_URI=your_mongodb_connection_string
   ```

5. **Deploy:**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

#### Frontend Deployment
1. **Build the frontend:**
   ```bash
   cd client
   npm run build
   ```

2. **Deploy to Netlify:**
   - Connect your GitHub repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `client/build`
   - Add environment variable: `REACT_APP_API_URL=https://your-todo-app-backend.herokuapp.com`

### Option 2: Docker (Recommended for Production)

#### Docker Setup
1. **Create Dockerfile for backend:**
   ```dockerfile
   FROM node:18-alpine

   WORKDIR /app
   COPY server/package*.json ./
   RUN npm ci --only=production

   COPY server/ ./
   EXPOSE 5000

   CMD ["node", "server.mjs"]
   ```

2. **Create Dockerfile for frontend:**
   ```dockerfile
   FROM node:18-alpine as build

   WORKDIR /app
   COPY client/package*.json ./
   RUN npm ci

   COPY client/ ./
   RUN npm run build

   FROM nginx:alpine
   COPY --from=build /app/build /usr/share/nginx/html
   EXPOSE 80

   CMD ["nginx", "-g", "daemon off;"]
   ```

3. **Create docker-compose.yml:**
   ```yaml
   version: '3.8'
   services:
     backend:
       build: ./server
       ports:
         - "5000:5000"
       environment:
         - MONGODB_URI=mongodb://mongo:27017/todoapp
       depends_on:
         - mongo

     frontend:
       build: ./client
       ports:
         - "3000:80"
       depends_on:
         - backend

     mongo:
       image: mongo:6
       ports:
         - "27017:27017"
       volumes:
         - mongodb_data:/data/db

   volumes:
     mongodb_data:
   ```

4. **Deploy with Docker Compose:**
   ```bash
   docker-compose up -d
   ```

### Option 3: AWS (Scalable)

#### Backend on EC2
1. **Launch EC2 instance:**
   - Choose Ubuntu Server 20.04 LTS
   - Select appropriate instance type (t2.micro for testing)
   - Configure security groups (open ports 5000, 22, 80, 443)

2. **Install Node.js:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

3. **Deploy application:**
   ```bash
   git clone your-repository
   cd your-app/server
   npm install
   sudo npm install -g pm2
   pm2 start server.mjs --name "todo-backend"
   pm2 startup
   pm2 save
   ```

#### Frontend on S3 + CloudFront
1. **Build frontend:**
   ```bash
   cd client
   npm run build
   ```

2. **Upload to S3:**
   ```bash
   aws s3 sync build/ s3://your-bucket-name
   ```

3. **Configure CloudFront:**
   - Create CloudFront distribution
   - Set S3 bucket as origin
   - Configure SSL certificate

## Environment Configuration

### Production Environment Variables

#### Backend (.env)
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/todoapp
PORT=5000
CLIENT_URL=https://yourdomain.com
JWT_SECRET=your_jwt_secret
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
REDIS_URL=your_redis_url
```

#### Frontend (.env.production)
```env
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_SOCKET_URL=https://socket.yourdomain.com
REACT_APP_ENVIRONMENT=production
```

## Database Deployment

### MongoDB Atlas (Recommended)

1. **Create MongoDB Atlas account:**
   - Go to https://www.mongodb.com/atlas
   - Create free cluster
   - Set up database user and password

2. **Configure IP whitelist:**
   - Add your server IP addresses
   - Add 0.0.0.0/0 for development (not recommended for production)

3. **Get connection string:**
   - Go to Clusters → Connect → Connect your application
   - Copy the connection string
   - Replace username and password

4. **Update environment variables:**
   ```bash
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/todoapp?retryWrites=true&w=majority
   ```

### Self-hosted MongoDB

1. **Install MongoDB:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mongodb

   # CentOS/RHEL
   sudo yum install mongodb-server
   ```

2. **Start MongoDB:**
   ```bash
   sudo systemctl start mongodb
   sudo systemctl enable mongodb
   ```

3. **Configure MongoDB:**
   - Edit `/etc/mongodb.conf`
   - Set bind IP and security settings

## SSL/TLS Configuration

### Let's Encrypt (Free SSL)

1. **Install Certbot:**
   ```bash
   sudo apt-get install certbot
   ```

2. **Generate SSL certificate:**
   ```bash
   sudo certbot --nginx -d yourdomain.com
   ```

3. **Auto-renewal:**
   ```bash
   sudo certbot renew --dry-run
   ```

### Manual SSL Configuration

1. **Generate self-signed certificate (development):**
   ```bash
   openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365
   ```

2. **Configure Nginx:**
   ```nginx
   server {
       listen 443 ssl;
       server_name yourdomain.com;

       ssl_certificate /path/to/cert.pem;
       ssl_certificate_key /path/to/key.pem;

       location / {
           proxy_pass http://localhost:5000;
       }
   }
   ```

## Monitoring and Logging

### Application Monitoring

#### PM2 Monitoring
```bash
# Install PM2
npm install -g pm2

# Start application with PM2
pm2 start server.mjs --name "todo-app"

# Monitor application
pm2 monit

# View logs
pm2 logs todo-app
```

#### Health Check Endpoint
```javascript
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

### Database Monitoring

#### MongoDB Monitoring
```bash
# Check MongoDB status
sudo systemctl status mongodb

# Check database statistics
mongo
> db.stats()
> db.serverStatus()
```

#### Slow Query Logging
```javascript
// Enable Mongoose debug mode
mongoose.set('debug', process.env.NODE_ENV === 'development');
```

## Performance Optimization

### Frontend Optimization

#### Build Optimization
```bash
# Analyze bundle size
npm install --save-dev webpack-bundle-analyzer
npx webpack-bundle-analyzer build/static/js/*.js

# Enable gzip compression
npm install --save-dev compression-webpack-plugin
```

#### CDN Configuration
```javascript
// Use CDN for static assets
const cdnUrl = 'https://cdn.yourdomain.com';
const publicPath = process.env.NODE_ENV === 'production' ? cdnUrl + '/' : '/';
```

### Backend Optimization

#### Caching Strategy
```javascript
// Implement Redis caching
const redis = require('redis');
const client = redis.createClient();

app.get('/api/todos', cacheMiddleware, async (req, res) => {
  // Your route logic
});
```

#### Database Optimization
```javascript
// Add database indexes
await Todo.collection.createIndex({ status: 1, priority: 1 });
await Todo.collection.createIndex({ createdAt: -1 });

// Use connection pooling
mongoose.connect(MONGODB_URI, {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
});
```

## Security Hardening

### Backend Security

#### Helmet Configuration
```javascript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
}));
```

#### Rate Limiting
```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use(limiter);
```

### Frontend Security

#### Content Security Policy
```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';">
```

#### HTTPS Enforcement
```javascript
// Redirect HTTP to HTTPS
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https') {
    res.redirect(`https://${req.header('host')}${req.url}`);
  } else {
    next();
  }
});
```

## Backup and Recovery

### Database Backup

#### Automated Backups
```bash
# MongoDB Atlas
# Configure automated backups in Atlas dashboard

# Self-hosted MongoDB
mongodump --db todoapp --out /backup/$(date +%Y%m%d_%H%M%S)
```

#### Backup Script
```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backup"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="todoapp"

# Create backup
mongodump --db $DB_NAME --out $BACKUP_DIR/$DATE

# Keep only last 7 days of backups
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;

# Upload to cloud storage (optional)
aws s3 sync $BACKUP_DIR s3://your-bucket/backups/
```

### Application Backup

#### Git Repository
```bash
# Backup source code
git add .
git commit -m "Backup before deployment"
git push origin main
```

#### Configuration Backup
```bash
# Backup environment files
cp .env .env.backup
cp client/.env.production client/.env.production.backup
```

## Troubleshooting

### Common Deployment Issues

#### Port Already in Use
```bash
# Check what's using the port
sudo lsof -i :5000

# Kill the process
sudo kill -9 <PID>

# Or use a different port
PORT=5001 npm start
```

#### MongoDB Connection Failed
```bash
# Check MongoDB status
sudo systemctl status mongodb

# Check MongoDB logs
tail -f /var/log/mongodb/mongod.log

# Test connection
mongo --eval "db.stats()"
```

#### SSL Certificate Issues
```bash
# Check certificate validity
openssl x509 -in cert.pem -text -noout

# Renew Let's Encrypt certificate
sudo certbot renew
```

### Performance Issues

#### High Memory Usage
```bash
# Monitor memory usage
pm2 monit

# Restart application
pm2 restart todo-app

# Check for memory leaks
npm install -g clinic
clinic doctor -- node server.mjs
```

#### Slow Database Queries
```bash
# Enable query profiling
db.setProfilingLevel(2)

# View slow queries
db.system.profile.find().sort({ millis: -1 }).limit(10)
```

## Rollback Strategy

### Quick Rollback
```bash
# Git rollback
git reset --hard HEAD~1
git push --force origin main

# PM2 rollback
pm2 stop todo-app
pm2 start server.mjs --name "todo-app"
```

### Database Rollback
```bash
# Restore from backup
mongorestore --db todoapp /backup/20231201_120000/todoapp

# Verify data
mongo
> use todoapp
> db.todos.count()
```

## Cost Optimization

### Free Tier Options
- **Frontend**: Netlify, Vercel (free tier)
- **Backend**: Heroku (free tier), Railway
- **Database**: MongoDB Atlas (free tier)
- **CDN**: CloudFlare (free tier)

### Monitoring Costs
- **Application**: Sentry (free tier)
- **Infrastructure**: DataDog (free tier)
- **Analytics**: Google Analytics (free)

## Support and Maintenance

### Regular Tasks
1. **Weekly**: Check application logs
2. **Monthly**: Update dependencies
3. **Quarterly**: Security audit
4. **Annually**: SSL certificate renewal

### Emergency Contacts
- **Development Team**: dev@yourcompany.com
- **Infrastructure Team**: infra@yourcompany.com
- **Security Team**: security@yourcompany.com

## Additional Resources

### Documentation
- [React Deployment Guide](https://create-react-app.dev/docs/deployment/)
- [Express Production Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Socket.IO Production Considerations](https://socket.io/docs/v4/how-it-works/)

### Tools
- [PM2 Process Manager](https://pm2.keymetrics.io/)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [Let's Encrypt](https://letsencrypt.org/)

---

**For additional support, please contact the development team or refer to the troubleshooting section above.**
