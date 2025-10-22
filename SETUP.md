# HR Application Setup Guide

This guide will walk you through setting up the Human Resource Management System with all integrations.

## Quick Start

### 1. Prerequisites Installation

#### Node.js and npm
```bash
# Install Node.js (v16 or higher)
# Visit https://nodejs.org/ or use a version manager like nvm

# Verify installation
node --version
npm --version
```

#### MongoDB
```bash
# macOS with Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Ubuntu/Debian
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod

# Windows
# Download from https://www.mongodb.com/try/download/community
# Follow the installation wizard
```

### 2. Project Setup

```bash
# Clone the repository
git clone <repository-url>
cd HumanResourceApplication

# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Environment Configuration

```bash
# Copy environment template
cp env.example .env

# Edit the .env file with your configuration
nano .env
```

**Required Environment Variables:**
```env
# Database
MONGODB_URI=mongodb://localhost:27017/hr_application

# JWT Secret (generate a strong secret)
JWT_SECRET=your_super_secret_jwt_key_here

# Server
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### 4. Start the Application

```bash
# Start backend server
npm run dev

# In another terminal, start frontend
cd client
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Integration Setup

### Slack Integration

#### 1. Create Slack App
1. Go to https://api.slack.com/apps
2. Click "Create New App" → "From scratch"
3. Enter app name and select workspace
4. Note down the App ID

#### 2. Configure OAuth & Permissions
1. In your app settings, go to "OAuth & Permissions"
2. Add these Bot Token Scopes:
   - `chat:write`
   - `channels:read`
   - `users:read`
   - `conversations:list`
   - `app_mentions:read`
3. Click "Install App to Workspace"
4. Copy the "Bot User OAuth Token" (starts with `xoxb-`)

#### 3. Configure Event Subscriptions (Optional)
1. Go to "Event Subscriptions"
2. Enable Events
3. Set Request URL to: `https://yourdomain.com/api/slack/webhook`
4. Subscribe to bot events:
   - `app_mention`
   - `message.channels`

#### 4. Update Environment Variables
```env
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_SIGNING_SECRET=your-signing-secret
SLACK_CLIENT_ID=your-client-id
SLACK_CLIENT_SECRET=your-client-secret
```

### Google Services Integration

#### 1. Create Google Cloud Project
1. Go to https://console.cloud.google.com
2. Create new project or select existing
3. Note the Project ID

#### 2. Enable Required APIs
1. Go to "APIs & Services" → "Library"
2. Enable these APIs:
   - Google Calendar API
   - Google Drive API
   - Google Sheets API
   - Gmail API (for email notifications)

#### 3. Configure OAuth Consent Screen
1. Go to "OAuth consent screen"
2. Choose "External" user type
3. Fill in app information:
   - App name: "HR Management System"
   - User support email: your email
   - Developer contact: your email
4. Add scopes:
   - `../auth/calendar`
   - `../auth/drive`
   - `../auth/spreadsheets`
   - `../auth/gmail.send`
5. Add test users (your email addresses)

#### 4. Create OAuth 2.0 Credentials
1. Go to "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client ID"
3. Choose "Web application"
4. Add authorized redirect URIs:
   - `http://localhost:5000/auth/google/callback`
   - `https://yourdomain.com/auth/google/callback`
5. Download the JSON file

#### 5. Update Environment Variables
```env
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback
GOOGLE_CALENDAR_ID=primary
GOOGLE_DRIVE_FOLDER_ID=your-drive-folder-id
```

### Email Configuration (Optional)

#### Gmail Setup
1. Enable 2-Factor Authentication on your Gmail account
2. Generate App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. Update environment variables:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

## Database Setup

### MongoDB Configuration

#### 1. Create Database and User (Optional)
```javascript
// Connect to MongoDB
mongo

// Create database
use hr_application

// Create user (optional)
db.createUser({
  user: "hr_user",
  pwd: "secure_password",
  roles: ["readWrite"]
})
```

#### 2. Create Initial Admin User
```bash
# Use the API to create admin user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "ADMIN001",
    "firstName": "Admin",
    "lastName": "User",
    "email": "admin@company.com",
    "password": "admin123",
    "position": "System Administrator",
    "department": "IT",
    "baseSalary": 100000,
    "role": "admin"
  }'
```

## Production Deployment

### 1. Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb://username:password@host:port/database
JWT_SECRET=very_strong_production_secret
CORS_ORIGIN=https://yourdomain.com
```

### 2. Build for Production
```bash
# Build frontend
cd client
npm run build
cd ..

# Start production server
npm start
```

### 3. Using PM2 for Process Management
```bash
# Install PM2 globally
npm install -g pm2

# Start application with PM2
pm2 start server.js --name "hr-app"

# Save PM2 configuration
pm2 save
pm2 startup
```

### 4. Nginx Configuration (Optional)
```nginx
server {
    listen 80;
    server_name yourdomain.com;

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

## Troubleshooting

### Common Issues

#### 1. MongoDB Connection Issues
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Check MongoDB logs
sudo journalctl -u mongod

# Restart MongoDB
sudo systemctl restart mongod
```

#### 2. Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

#### 3. Node Modules Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 4. Frontend Build Issues
```bash
# Clear React build cache
cd client
rm -rf build node_modules package-lock.json
npm install
npm run build
```

### Logs and Monitoring

#### Application Logs
```bash
# View application logs
pm2 logs hr-app

# View specific log file
tail -f logs/app.log
```

#### Database Logs
```bash
# MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log
```

## Security Checklist

- [ ] Change default JWT secret
- [ ] Use strong database passwords
- [ ] Enable HTTPS in production
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Regular security updates
- [ ] Backup database regularly
- [ ] Monitor access logs

## Support

For additional help:
1. Check the main README.md
2. Review the API documentation
3. Check GitHub issues
4. Contact the development team

## Next Steps

After successful setup:
1. Create your first admin user
2. Configure Slack and Google integrations
3. Add employee data
4. Test payroll processing
5. Set up incident reporting workflow
6. Configure notifications
7. Train your team on the system
