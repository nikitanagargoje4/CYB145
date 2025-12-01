# cPanel Deployment Guide

## Database Connection Setup

### ✅ What's Already Configured

Your application is ready to connect to both cPanel databases:

1. **Admin Database** (`cybaemtech_CYB_db`)
   - Stores: blog posts, jobs, gallery, media library, admin users
   - Currently: ✅ Connected and working from Replit

2. **Leads Database** (`cybaemtech_contact_form_v2`)
   - Stores: contact form submissions in `contact_submissions_v2` table
   - Currently: ⚠️ Blocked by cPanel firewall (needs IP whitelisting)

### 📋 Database Table Structure

The `contact_submissions_v2` table captures:
- `id` - Auto-increment primary key
- `name` - Contact name (required)
- `email` - Contact email (required)
- `phone` - Phone number (optional)
- `country` - Country (optional)
- `message` - Message/project details (optional)
- `sourcePage` - Which page the form was submitted from (optional)
- `selectedPlan` - Selected plan/service (optional)
- `created_at` - Timestamp (auto-generated)

### 🔐 Environment Variables (Already Set in Replit)

The following environment variables are securely stored in your Replit project:

```
DB_HOST=82.25.105.94
DB_NAME=cybaemtech_CYB_db
DB_USER=cybaemtech_CYB_db
DB_PASSWORD=Cybaem@2025
DB_PORT=3306

LEADS_DB_HOST=82.25.105.94
LEADS_DB_NAME=cybaemtech_contact_form_v2
LEADS_DB_USER=cybaemtech_contact_form_v2
LEADS_DB_PASSWORD=Cybaem@2025
LEADS_DB_PORT=3306
```

## 🚀 Deploying to cPanel

### Step 1: Fix Remote MySQL Access for Leads Database

1. Log into your cPanel at `https://82.25.105.94:2083`
2. Navigate to **Remote MySQL®**
3. Add this IP address: `34.41.165.87` (current Replit server IP)
   - This allows Replit to connect to your leads database during development

### Step 2: Prepare for cPanel Deployment

When deploying to cPanel, create a `.env` file:

```bash
# In your cPanel file manager, navigate to the backend directory
# Create a new file called .env (not .env.example)
# Copy the contents from .env.example and update the passwords
```

Your cPanel `.env` file should contain:

```env
DB_HOST=localhost
DB_NAME=cybaemtech_CYB_db
DB_USER=cybaemtech_CYB_db
DB_PASSWORD=Cybaem@2025
DB_PORT=3306

LEADS_DB_HOST=localhost
LEADS_DB_NAME=cybaemtech_contact_form_v2
LEADS_DB_USER=cybaemtech_contact_form_v2
LEADS_DB_PASSWORD=Cybaem@2025
LEADS_DB_PORT=3306

# Image Upload Configuration (for blog images and author photos)
SITE_URL=https://your-domain.com
UPLOAD_DIR=/home/your-cpanel-username/public_html/lovable-uploads/
```

**Note:** On cPanel, use `localhost` as the host since the PHP scripts will run on the same server as MySQL.

### Important: Image Upload Configuration

For blog images and author photos to display correctly on cPanel:

1. **SITE_URL**: Set this to your actual domain (e.g., `https://cybaemtech.com`)
2. **UPLOAD_DIR**: Set this to the absolute path where images should be stored. 
   - Find your username by checking the path in cPanel File Manager
   - Example: `/home/cybaemtech/public_html/lovable-uploads/`
   
3. **Ensure the lovable-uploads folder exists**:
   - Create the folder at: `public_html/lovable-uploads/`
   - Set permissions to 755 for the folder

### Step 3: File Structure for cPanel

Your backend should be organized as:

```
public_html/
├── backend/
│   ├── api/
│   │   ├── contact.php      (✅ Updated to capture selectedPlan)
│   │   ├── leads.php         (✅ Configured for contact_submissions_v2)
│   │   └── ... other APIs
│   ├── config/
│   │   ├── database.php      (✅ Reads from .env)
│   │   └── leads-database.php (✅ Reads from .env)
│   ├── .env                  (⚠️ Create this on cPanel)
│   ├── .env.example          (✅ Template provided)
│   └── server.php
└── index.html (your frontend build)
```

### Step 4: Update API URLs in Frontend

In your deployed frontend, make sure all API calls point to:
```
https://your-domain.com/backend/api/
```

## 🧪 Testing

### Test Contact Form Submission
```bash
curl -X POST https://your-domain.com/backend/api/contact.php \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+1234567890",
    "country": "USA",
    "message": "Test message",
    "sourcePage": "/contact",
    "selectedPlan": "Enterprise"
  }'
```

### Test Leads Retrieval (Admin Panel)
Access: `https://your-domain.com/backend/api/leads.php`
- Requires admin authentication
- Returns all contact submissions from `contact_submissions_v2` table

## 🔒 Security Checklist

- ✅ Environment variables stored in `.env` (not in code)
- ✅ `.env` excluded from version control (`.gitignore`)
- ✅ Passwords not hardcoded in PHP files
- ⚠️ Ensure `.env` file has restricted permissions on cPanel (644 or 600)
- ⚠️ Remove `LEADS_DEBUG_KEY` in production for security

## 📝 Notes

1. **Replit Development**: Uses environment variables set in Replit's Secrets
2. **cPanel Production**: Uses `.env` file in the backend directory
3. Both environments use the same PHP code - it automatically detects and uses the appropriate configuration method

## 🆘 Troubleshooting

### "Access denied for user" Error
- Check that the database user has proper permissions
- Verify the password is correct
- Ensure Remote MySQL has the correct IP whitelisted

### "Table doesn't exist" Error
- Verify the table name is exactly `contact_submissions_v2`
- Check that you're connecting to the correct database

### Emails Not Sending
- cPanel may require SMTP configuration
- Check PHP `mail()` function is enabled
- Consider using PHPMailer with SMTP credentials

### Blog Images Not Displaying
- Ensure the `lovable-uploads` folder exists at `public_html/lovable-uploads/`
- Check that SITE_URL is set correctly in your `.env` file (e.g., `https://cybaemtech.com`)
- Verify UPLOAD_DIR points to the correct absolute path
- Make sure the folder has proper permissions (755)
- If images were uploaded previously, they may need to be moved to `public_html/lovable-uploads/`
