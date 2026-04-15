# Deployment Guide - Real-Time Public Bus Tracking System

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] Firebase project created and services enabled
- [ ] Firestore rules deployed
- [ ] Cloud Functions deployed and tested
- [ ] Web apps built and tested locally
- [ ] Admin user created in Firebase
- [ ] Test data created (routes, buses, drivers)
- [ ] Custom domain configured (if needed)
- [ ] SSL/HTTPS certificate obtained
- [ ] Monitoring and logging configured

## Step 1: Pre-qualify Firebase

### Check Firebase Status

```bash
firebase status
```

### Verify All Services

```bash
firebase list  # Should show your project
```

### Set Active Project

```bash
firebase use public-bus-tracking  # or your project ID
```

## Step 2: Deploy Firestore Configuration

### Deploy Security Rules

```bash
firebase deploy --only firestore:rules
```

Verify in Firebase Console:

1. Go to Firestore → Rules
2. Confirm new rules are active

### Deploy Indexes

```bash
firebase deploy --only firestore:indexes
```

Wait for indexes to build (may take 5-10 minutes):

1. Go to Firestore → Indexes
2. Confirm all are "Enabled"

## Step 3: Deploy Cloud Functions

### Build and Deploy

```bash
cd firebase/functions
npm install
cd ../..
firebase deploy --only functions
```

### Verify Deployment

```bash
firebase functions:list
```

You should see all 6 functions:

- validateGPSData
- calculateETA
- updateBusStatus
- logTripCompletion
- auditBusUpdates
- getBusAnalytics

### Check Logs

```bash
firebase functions:log
```

## Step 4: Build Web Applications

### Build Passenger App

```bash
cd passenger_app_vite
npm install
npm run build
cd ..
```

Verify build output:

- Check `dist/` folder is created
- Verify all files are present
- Test locally: `npm run preview`

### Build Admin Panel

```bash
cd admin_panel_vite
npm install
npm run build
cd ..
```

Verify build output:

- Check `dist/` folder is created
- Verify all files are present

## Step 5: Configure Firebase Hosting

### Setup Hosting Sites

Edit `firebase.json`:

```json
{
  "hosting": [
    {
      "target": "passenger_app",
      "public": "passenger_app_vite/dist",
      "rewrites": [
        {
          "source": "**",
          "destination": "/index.html"
        }
      ]
    },
    {
      "target": "admin_panel",
      "public": "admin_panel_vite/dist",
      "rewrites": [
        {
          "source": "**",
          "destination": "/index.html"
        }
      ]
    }
  ]
}
```

### Initialize Hosting Targets

```bash
firebase target:apply hosting passenger_app your-project-passenger
firebase target:apply hosting admin_panel your-project-admin
```

## Step 6: Deploy Web Applications

### Deploy All at Once

```bash
firebase deploy --only hosting
```

### Or Deploy Separately

```bash
firebase deploy --only hosting:passenger_app
firebase deploy --only hosting:admin_panel
```

### Verify Deployment

```bash
firebase hosting:channel:list
```

Visit the URLs provided:

- Passenger App: https://your-passenger-url.web.app
- Admin Panel: https://your-admin-url.web.app

## Step 7: Configure Custom Domains (Optional)

### Add Custom Domain

```bash
firebase hosting:domain:create passenger.yourdomain.com passenger_app
firebase hosting:domain:create admin.yourdomain.com admin_panel
```

Or via Firebase Console:

1. Go to Hosting
2. Click "Add custom domain"
3. Follow DNS configuration steps

## Step 8: Setup GitHub Actions for CI/CD

### Prepare GitHub Secrets

Get Firebase token:

```bash
firebase login:ci
# Note the token displayed
```

Get service account JSON:

1. Firebase Console → Project Settings → Service Accounts
2. Generate new private key
3. Copy the entire JSON

### Add GitHub Secrets

Go to GitHub → Settings → Secrets → Actions

Add these secrets:

- `FIREBASE_PROJECT_ID`: Your project ID
- `FIREBASE_API_KEY`: Your web API key
- `FIREBASE_AUTH_DOMAIN`: YourDomain.firebaseapp.com
- `FIREBASE_SERVICE_ACCOUNT`: (full JSON as string)
- `FIREBASE_TOKEN`: (token from firebase login:ci)

### Verify Workflow

1. Push a commit to main branch
2. Go to GitHub → Actions
3. Verify workflow runs and succeeds

## Step 9: Configure Monitoring & Logging

### Enable Google Cloud Logging

In Google Cloud Console:

1. Go to Logging
2. Create log-based metrics for errors
3. Set up alerts for high error rates

### Configure Cloud Functions Logging

```bash
firebase functions:log --lines=50
```

### Setup Error Reporting

Monitor errors:

```bash
firebase functions:log
```

## Step 10: Run Smoke Tests

### Test Passenger App

1. Visit passenger app URL
2. Verify map loads
3. Check if buses appear (if any active)
4. Try filtering by route
5. Click on a bus marker

### Test Admin Panel

1. Visit admin URL
2. Login with admin credentials
3. Verify dashboard loads
4. Check statistics are displayed
5. Try adding a test bus
6. Verify map displays correctly

### Test Driver App

1. Build and install APK on device
2. Login with driver credentials
3. Start a trip
4. Verify location updates
5. Watch GPS tracking in real-time

## Step 11: Performance Optimization

### Enable Compression

Already configured in firebase.json

### Configure Caching Headers

```json
{
  "headers": [
    {
      "source": "/service-worker.js",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "no-cache, no-store, must-revalidate"
        }
      ]
    },
    {
      "source": "**/*.{js,css,woff2,woff,ttf,eot}",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "max-age=31536000"
        }
      ]
    }
  ]
}
```

### Run Lighthouse Audit

```bash
# Install Lighthouse
npm install -g lighthouse

# Run audit
lighthouse https://your-passenger-app.web.app
lighthouse https://your-admin-panel.web.app
```

Target scores:

- Performance: > 90
- Accessibility: > 90
- Best Practices: > 95
- SEO: > 90

## Step 12: Security Hardening

### Enable App Check (Firebase)

```bash
firebase services:list
firebase services:enable appcheck
```

### Configure CORS

Already set in Firebase rules

### Enable Rate Limiting

In firebase.json:

```json
{
  "functions": [
    {
      "source": "firebase/functions",
      "memory": "512MB",
      "timeoutSeconds": 300,
      "minInstances": 0,
      "maxInstances": 100
    }
  ]
}
```

### Regular Security Audits

```bash
# Check npm packages for vulnerabilities
npm audit

# Update packages
npm audit fix
```

## Step 13: Post-Deployment

### Create Admin Users

1. Firebase Console → Authentication
2. Add admin users
3. Create admin docs in Firestore

### Create Initial Data

1. Add sample routes
2. Add sample buses
3. Create test drivers

### Notify Stakeholders

- Share passenger app URL
- Share admin panel URL
- Provide admin credentials securely
- Document how to access driver app

## Rollback Procedure

If deployment fails:

### Rollback Hosting

```bash
firebase hosting:channel:list
firebase hosting:clone live staging:rollback
```

### Rollback Functions

```bash
# Deploy previous version from git history
git checkout HEAD~1 firebase/functions
firebase deploy --only functions
git checkout HEAD firebase/functions
```

### Rollback Database

```bash
# Restore from backup
gcloud firestore import gs://your-backup/latest
```

## Monitoring Post-Deployment

### Daily Checks

```bash
# Check function logs
firebase functions:log

# Check hosting usage
firebase hosting:channel:list

# Verify SSL certificates
# Visit https://yourdomain.com (check certificate)
```

### Weekly Reviews

1. Review analytics in Firebase Console
2. Check Cloud Functions performance
3. Monitor database size
4. Review error logs

### Monthly Tasks

1. Run security audit
2. Update dependencies
3. Backup Firestore
4. Review cost projections

## Troubleshooting Deployment Issues

### Issue: Hosting shows "Site not found"

```bash
firebase hosting:disable  # Don't do this!
firebase deploy --only hosting
```

### Issue: Functions timeout

```bash
# Increase timeout in firebase.json
"timeoutSeconds": 300 (from 60)
```

### Issue: 403 Forbidden on map tiles

```bash
# Check CORS in firebase.json
# Verify OpenStreetMap API isn't rate-limited
```

### Issue: Real-time updates not working

```bash
# Check Firestore security rules
firebase deploy --only firestore:rules

# Verify authentication is working
# Check browser console for errors
```

## Scaling for Production

### When you need to scale:

1. **Increase function memory**

   ```json
   "memory": "1024MB"
   ```

2. **Enable caching**
   - Add Redis layer
   - Implement application caching

3. **Database optimization**
   - Review slow queries
   - Create composite indexes
   - Archive old data

4. **Load balancing**
   - Setup Cloud Load Balancer
   - Implement multi-region deployment

## Cost Optimization

### Review Firestore costs

- Go to Firebase Console → Billing
- Monitor document reads/writes
- Implement query optimization

### Optimize Cloud Functions

- Reduce function execution time
- Use efficient Node.js code
- Cache results

### CDN Optimization

- Monitor bandwidth usage
- Enable compression
- Serve from CDN

## Success Criteria

✅ All applications deployed and accessible

✅ Real-time tracking works end-to-end

✅ Admin can add/manage resources

✅ Drivers can login and track GPS

✅ Passengers can see live buses

✅ All security rules enforced

✅ Monitoring and logging active

✅ Performance meets targets

✅ 99.9% uptime maintained

✅ No critical errors in logs

---

For more details, see:

- [README.md](README.md) - Main documentation
- [SETUP.md](SETUP.md) - Installation guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - System design
