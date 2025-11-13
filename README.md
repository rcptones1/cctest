# Real Estate Email Marketing Platform

A self-hosted email marketing platform with integrated real estate report generation capabilities. This platform replaces services like Mailchimp while adding specialized real estate marketing features.

## Features

### Email Marketing
- Visual email editor with rich text formatting
- Template system for reusable designs
- Contact/subscriber list management
- CSV import/export
- Campaign scheduling and bulk sending
- Email preview functionality
- Analytics (opens, clicks, bounces)
- Unsubscribe handling

### Real Estate Report Generator
- Automated weekly market report generation
- Property-specific marketing materials
- Report templates (commercial, industrial, residential)
- Data input interface for property details
- Public API integration (Census, economic indicators)
- PDF and HTML report generation
- Custom branding support

## Tech Stack

- **Backend**: Node.js, Express
- **Frontend**: React, TipTap (WYSIWYG editor)
- **Database**: PostgreSQL
- **Email**: AWS SES / SendGrid
- **PDF Generation**: Puppeteer
- **Scheduling**: node-cron

## Quick Start

```bash
# 1. Install dependencies
npm install
cd client && npm install && cd ..

# 2. Set up PostgreSQL
createdb realestate_email_platform

# 3. Configure environment
cp .env.example .env
# Edit .env with your database and email provider settings

# 4. Run migrations and seed data
npm run migrate

# 5. Start development servers
npm run dev
```

The backend will run on http://localhost:5000 and frontend on http://localhost:3000

**Important:** See [SETUP.md](./SETUP.md) for detailed setup instructions and troubleshooting.

## Quick Configuration

Minimum required configuration in `.env`:

```env
# Database
DB_NAME=realestate_email_platform
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Secret (change this!)
JWT_SECRET=your_super_secret_key

# Email Provider (AWS SES or SendGrid)
EMAIL_PROVIDER=ses
AWS_SES_FROM_EMAIL=noreply@yourdomain.com
# Add your AWS credentials or SendGrid API key
```

## Full Documentation

- **[SETUP.md](./SETUP.md)** - Complete setup guide with troubleshooting
- **[FEATURES.md](./FEATURES.md)** - Detailed feature documentation

## Production Deployment

1. Build the frontend
```bash
npm run build
```

2. Start the production server
```bash
npm start
```

See [SETUP.md](./SETUP.md) for detailed production deployment instructions including Heroku, AWS, and VPS setup

## License

MIT
