# Setup Guide - Real Estate Email Marketing Platform

This guide will walk you through setting up the complete email marketing platform with real estate report generation.

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn
- Git

## Step 1: Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd realestate-email-platform

# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

## Step 2: Database Setup

### Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE realestate_email_platform;

# Create user (optional)
CREATE USER realestate_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE realestate_email_platform TO realestate_user;

# Exit psql
\q
```

## Step 3: Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=realestate_email_platform
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Secret (generate a random string)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# AWS SES Configuration (choose one email provider)
EMAIL_PROVIDER=ses
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_SES_FROM_EMAIL=noreply@yourdomain.com

# OR SendGrid Configuration
# EMAIL_PROVIDER=sendgrid
# SENDGRID_API_KEY=your_sendgrid_api_key
# SENDGRID_FROM_EMAIL=noreply@yourdomain.com

# Frontend URL
FRONTEND_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_DIR=uploads

# Census API (optional - for enhanced real estate data)
CENSUS_API_KEY=your_census_api_key
```

## Step 4: Run Database Migrations

```bash
npm run migrate
```

This will:
- Create all database tables
- Set up relationships
- Seed default report templates

## Step 5: Start the Application

### Development Mode (recommended for first-time setup)

```bash
# Terminal 1: Start the backend server
npm run server

# Terminal 2: Start the React frontend
npm run client

# Or run both concurrently
npm run dev
```

The backend will run on http://localhost:5000
The frontend will run on http://localhost:3000

### Production Mode

```bash
# Build the React frontend
npm run build

# Start the production server
npm start
```

## Step 6: Create Your First User

1. Navigate to http://localhost:3000
2. Click "Register" to create your account
3. Fill in your details:
   - Email
   - Password (minimum 6 characters)
   - First Name
   - Last Name
   - Company (optional)
4. Click "Register"

You'll be automatically logged in and redirected to the dashboard.

## Step 7: Configure Email Provider

### AWS SES Setup

1. Go to AWS Console → SES
2. Verify your sending email address
3. Request production access (initially in sandbox mode)
4. Create IAM user with SES permissions
5. Generate access keys
6. Add credentials to `.env` file

### SendGrid Setup

1. Sign up at sendgrid.com
2. Create API key with "Mail Send" permissions
3. Verify sender identity
4. Add API key to `.env` file

## Step 8: Test the Platform

### Add Contacts

1. Navigate to "Contacts"
2. Click "Add Contact" or "Import CSV"
3. Fill in contact details
4. Save

### Create Email Template

1. Navigate to "Email Templates"
2. Click "Create Template"
3. Use the visual editor to design your email
4. Add merge tags: {{firstName}}, {{lastName}}, etc.
5. Save template

### Create Campaign

1. Navigate to "Campaigns"
2. Click "Create Campaign"
3. Choose or create template
4. Select recipients
5. Review and send or schedule

### Generate Report

1. Navigate to "Reports"
2. Click "Create Report"
3. Select property type and report type
4. Fill in property details
5. Configure branding
6. Save and generate PDF

## Common Issues and Solutions

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:** Ensure PostgreSQL is running:
```bash
# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Windows
# Start from Services or pg_ctl
```

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:** Change the PORT in `.env` or kill the process:
```bash
# Find process
lsof -i :5000

# Kill process
kill -9 <PID>
```

### PDF Generation Error

```
Error: Failed to launch browser
```

**Solution:** Install Chromium dependencies:
```bash
# Ubuntu/Debian
sudo apt-get install -y chromium-browser

# macOS
brew install chromium
```

### Email Sending Error

**AWS SES:**
- Verify email addresses in SES console
- Check IAM permissions
- Request production access if in sandbox

**SendGrid:**
- Verify sender identity
- Check API key permissions
- Review sending limits

## Production Deployment

### Environment Variables

Set `NODE_ENV=production` and configure production database credentials.

### Security Checklist

- [ ] Change JWT_SECRET to a strong random string
- [ ] Use environment variables (never commit .env)
- [ ] Enable HTTPS
- [ ] Configure CORS for your domain
- [ ] Set up database backups
- [ ] Configure rate limiting
- [ ] Use strong database passwords
- [ ] Enable database SSL connection

### Deployment Platforms

**Heroku:**
```bash
# Add Heroku remote
heroku create your-app-name

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set JWT_SECRET=your_secret

# Deploy
git push heroku main

# Run migrations
heroku run npm run migrate
```

**DigitalOcean/AWS/VPS:**
1. Set up Node.js environment
2. Install PostgreSQL
3. Clone repository
4. Configure .env
5. Run migrations
6. Use PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start npm --name "realestate-platform" -- start
   pm2 save
   pm2 startup
   ```
7. Set up Nginx as reverse proxy
8. Configure SSL with Let's Encrypt

## Backup and Maintenance

### Database Backup

```bash
# Backup
pg_dump -U postgres realestate_email_platform > backup.sql

# Restore
psql -U postgres realestate_email_platform < backup.sql
```

### File Backups

Regularly backup the `uploads/` directory containing images and generated PDFs.

## Support

For issues or questions:
1. Check the logs: `npm run server` or PM2 logs
2. Review this setup guide
3. Check the README.md file
4. Review environment configuration

## Next Steps

Once your platform is set up:

1. **Customize Branding:** Update email templates and report templates with your branding
2. **Import Contacts:** Use the CSV import feature to bulk import your contact list
3. **Create Templates:** Build reusable email templates for different campaigns
4. **Set Up Schedules:** Configure automated weekly reports
5. **Test Campaigns:** Send test campaigns to yourself before sending to clients
6. **Monitor Analytics:** Use the dashboard to track campaign performance

Congratulations! Your Real Estate Email Marketing Platform is now ready to use!
