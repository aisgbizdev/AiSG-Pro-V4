# AiSG Enterprise - Laravel Deployment Guide

## 🏗️ Architecture Overview

### Development (Replit)
- **Frontend**: React + Vite on port 5000
- **Backend**: Laravel 11 + PHP 8.2 on port 8000
- **Database**: PostgreSQL (managed by Replit)
- **Auth**: Laravel Sanctum with Bearer tokens

### Production (Render.com)
- **Frontend Service**: Static Site (React build)
- **Backend Service**: Web Service (Laravel API)
- **Database**: PostgreSQL (Render managed)

---

## 🚀 Running Locally in Replit

### Option 1: Using Dev Script (Recommended)
```bash
./scripts/dev.sh
```
This starts both Vite (port 5000) and Laravel (port 8000) together.

### Option 2: Manual Start
```bash
# Terminal 1 - Laravel Backend
cd laravel-backend
php artisan serve --host=0.0.0.0 --port=8000

# Terminal 2 - React Frontend  
npm run dev
```

---

## 📦 Deployment to Render.com

### Prerequisites
1. GitHub repository with the code
2. Render.com account
3. Environment secrets ready (OPENAI_API_KEY, GEMINI_API_KEY, SESSION_SECRET)

### Step 1: Push Code to GitHub
```bash
git add .
git commit -m "Laravel migration complete"
git push origin main
```

### Step 2: Create Render Services

#### Create PostgreSQL Database
1. Go to Render Dashboard → New → PostgreSQL
2. Name: `aisg-database`
3. Database: `aisg_enterprise`
4. User: `aisg_user`
5. Plan: Starter ($7/month)
6. Region: Singapore
7. Click "Create Database"
8. Note down the connection details

#### Create Laravel Backend Service
1. Go to Render Dashboard → New → Web Service
2. Connect your GitHub repository
3. Configuration:
   - **Name**: `aisg-backend`
   - **Runtime**: PHP
   - **Build Command**:
     ```bash
     cd laravel-backend && composer install --prefer-dist --no-dev --optimize-autoloader && php artisan config:cache && php artisan route:cache && php artisan view:cache
     ```
   - **Start Command**:
     ```bash
     cd laravel-backend && heroku-php-apache2 -C apache_app.conf public/
     ```
   - **Environment Variables**:
     ```
     APP_ENV=production
     APP_DEBUG=false
     APP_URL=https://aisg-backend.onrender.com
     DB_CONNECTION=pgsql
     DB_HOST=[from database internal URL]
     DB_PORT=[from database]
     DB_DATABASE=aisg_enterprise
     DB_USERNAME=[from database]
     DB_PASSWORD=[from database]
     SESSION_DRIVER=database
     CACHE_DRIVER=database
     OPENAI_API_KEY=[your key]
     GEMINI_API_KEY=[your key]
     SESSION_SECRET=[random string]
     ```

#### Create React Frontend Service
1. Go to Render Dashboard → New → Static Site
2. Connect your GitHub repository
3. Configuration:
   - **Name**: `aisg-frontend`
   - **Build Command**:
     ```bash
     cd client && npm install && npm run build
     ```
   - **Publish Directory**: `client/dist`
   - **Environment Variables**:
     ```
     VITE_API_URL=https://aisg-backend.onrender.com/api
     ```

### Step 3: Verify Deployment
1. Wait for both services to deploy (5-10 minutes)
2. Open frontend URL: `https://aisg-frontend.onrender.com`
3. Test login with admin credentials
4. Check browser console for errors

---

## 🔒 Security Considerations

### Current Setup (Development)
- ⚠️ **Bearer tokens stored in localStorage** - Vulnerable to XSS attacks
- ✅ CORS properly configured
- ✅ HTTPS enforced in production

### Recommended Improvements for Production
1. **Switch to httpOnly Cookies**:
   - More secure against XSS
   - Requires Sanctum SPA authentication flow
   - Update `config/sanctum.php` stateful domains

2. **Add XSS Protection**:
   - Implement Content Security Policy (CSP)
   - Sanitize all user inputs
   - Use React's built-in XSS protection

3. **Enable Rate Limiting**:
   - Already configured in Laravel routes
   - Monitor for abuse patterns

---

## 🗄️ Database Migration

The Laravel models are designed to work with the **existing PostgreSQL schema**. No migrations needed because:
- Eloquent models map to existing tables
- Relationships defined via foreign keys
- No schema changes required

### If You Need to Run Migrations
```bash
cd laravel-backend
php artisan migrate --force
```

---

## 🧪 Testing

### Test Laravel API Locally
```bash
# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get user info (with token)
curl http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Test React Frontend
1. Open http://localhost:5000
2. Login with admin/admin123
3. Check browser DevTools → Network tab
4. Verify API calls go to localhost:8000

---

## 🐛 Troubleshooting

### Laravel Server Won't Start
```bash
# Check PHP version
php --version  # Should be 8.2+

# Check Laravel installation
cd laravel-backend && composer install

# Check .env file exists
cd laravel-backend && cat .env
```

### Frontend Can't Connect to Backend
1. Check CORS settings in `laravel-backend/config/cors.php`
2. Verify Laravel is running on port 8000
3. Check browser console for CORS errors
4. Verify `VITE_API_URL` environment variable

### Database Connection Issues
1. Check DATABASE_URL in .env
2. Test connection: `cd laravel-backend && php artisan tinker`
3. Run: `DB::connection()->getPdo();`

---

## 📝 Next Steps

### Before Production Deploy
- [ ] Test all API endpoints thoroughly
- [ ] Implement remaining features (audits, performances, chat)
- [ ] Add comprehensive error handling
- [ ] Setup monitoring (Sentry, LogRocket)
- [ ] Configure backup strategy for database
- [ ] Review and optimize SQL queries
- [ ] Add API documentation (Swagger/OpenAPI)

### Security Hardening
- [ ] Switch from localStorage to httpOnly cookies
- [ ] Implement CSRF protection
- [ ] Add request validation on all endpoints
- [ ] Setup SSL certificate pinning
- [ ] Configure rate limiting per user
- [ ] Add logging and audit trails

---

## 🔗 Resources

- **Laravel Docs**: https://laravel.com/docs/11.x
- **Laravel Sanctum**: https://laravel.com/docs/11.x/sanctum
- **Render Docs**: https://render.com/docs
- **React Query**: https://tanstack.com/query/latest

---

**Built by Team AiSG** 🚀
Migration from Node.js to Laravel completed November 2025
