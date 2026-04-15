# Setup Guide - Real-Time Public Bus Tracking System

## Prerequisites

Before getting started, ensure you have the following installed:

- **Node.js**: v18.x or higher ([Download](https://nodejs.org))
- **Flutter**: Latest stable version ([Download](https://flutter.dev/docs/get-started/install))
- **Firebase CLI**: Latest version (`npm install -g firebase-tools`)
- **Git**: Latest version ([Download](https://git-scm.com))

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create Project"
3. Enter project name: `public-bus-tracking`
4. Accept the terms and click "Create project"
5. Wait for project to be created (~5 minutes)

## Step 2: Enable Firebase Services

### Firestore Database

1. In Firebase Console, click "Build" → "Firestore Database"
2. Click "Create database"
3. Select "Production mode" (we'll set up security rules)
4. Choose your region (e.g., `us-central1`)
5. Click "Enable"

### Authentication

1. Click "Build" → "Authentication"
2. Click "Get started"
3. Click "Email/Password"
4. Toggle "Enable" for Email/Password
5. Click "Save"

### Cloud Functions

1. Click "Build" → "Functions"
2. Click "Get started" (accept any prompts)
3. This enables Cloud Functions for your project

### Hosting

1. Click "Build" → "Hosting"
2. Click "Get started"
3. Run `firebase init hosting` (we'll do this in step 4)

## Step 3: Create Firebase Service Account

1. Go to Firebase Console → Project Settings
2. Click "Service Accounts" tab
3. Click "Generate New Private Key"
4. Save the JSON file safely
5. This will be used for GitHub Actions deployment

## Step 4: Initialize Firebase Project Locally

```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init

# Select options:
# - Firestore? Yes
# - Functions? Yes
# - Hosting? Yes (for 2 sites - passenger and admin)
# - Emulators? No (for now)
```

## Step 5: Configure Web Apps

### Update Firebase Configuration

**passenger_app_vite/src/firebase.js**

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID",
};
```

Get these values from Firebase Console → Project Settings → Your Apps

### Update Admin Panel Configuration

**admin_panel_vite/src/firebase.js**

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID",
};
```

## Step 6: Deploy Firestore Security Rules

```bash
# Deploy security rules
firebase deploy --only firestore:rules

# Deploy indexes (if any)
firebase deploy --only firestore:indexes
```

## Step 7: Deploy Cloud Functions

```bash
cd firebase/functions
npm install
cd ../..
firebase deploy --only functions
```

Watch the deployment logs to ensure functions deploy successfully.

## Step 8: Create Admin User

1. Go to Firebase Console → Authentication
2. Click "Users" tab
3. Click "Add user"
4. Enter an email and password
5. Create the user

Then, create an admin document in Firestore:

1. Go to Firestore Database
2. Create new collection: `admins`
3. Add a new document with ID = admin user's UID
4. Add fields:
   - `email`: admin's email
   - `role`: "admin"
   - `createdAt`: timestamp

## Step 9: Setup GitHub Actions (Optional)

For automated deployment, add GitHub Secrets:

1. Go to your GitHub repo → Settings → Secrets → Actions
2. Add the following secrets:

```
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_API_KEY=your-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_SERVICE_ACCOUNT=<content-of-service-account-json>
FIREBASE_TOKEN=<firebase-token>
```

Get Firebase token:

```bash
firebase login:ci
```

## Step 10: Run Applications Locally

### Passenger App

```bash
cd passenger_app_vite
npm install
npm run dev
# Visit http://localhost:3000
```

### Admin Panel

```bash
cd admin_panel_vite
npm install
npm run dev
# Visit http://localhost:3001
```

### Driver App

```bash
cd driver_app_flutter
flutter pub get
flutter run
```

## Step 11: Test the System

1. **Create test data:**
   - Add a route in Admin Panel
   - Add a bus in Admin Panel
   - Create a test driver in Firebase Auth
   - Assign the bus to the driver

2. **Test driver app:**
   - Login with driver credentials
   - Start a trip
   - Verify GPS tracking works

3. **Test passenger app:**
   - Visit passenger app
   - Verify bus appears on map
   - Verify location updates in real-time

4. **Test admin panel:**
   - Login with admin credentials
   - View dashboard statistics
   - Verify live tracking on map

## Step 12: Deploy to Production

### Deploy Web Apps

```bash
# Build passenger app
cd passenger_app_vite
npm run build

# Build admin panel
cd admin_panel_vite
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

### Configure Custom Domain (Optional)

1. Go to Firebase Hosting console
2. Click "Add custom domain"
3. Follow the domain verification steps
4. Update your DNS records

## Step 13: Configure Android/iOS (Flutter)

### Android

```bash
cd driver_app_flutter
flutter build apk --release
# APK will be at build/app/outputs/flutter-apk/app-release.apk
```

### iOS

```bash
flutter build ios --release
# Follow iOS app store submission process
```

## Troubleshooting

### Firebase Connection Issues

```bash
# Test connection to Firestore
firebase emulators:start

# Check if services are running
curl -X GET http://localhost:8080/health
```

### Deployment Failures

```bash
# Check Firebase CLI version
firebase --version

# Update Firebase CLI
npm install -g firebase-tools@latest

# Check deployment status
firebase hosting:channel:list
```

### Flutter Build Issues

```bash
# Clean build
flutter clean
flutter pub get
flutter run

# Check for errors
flutter doctor
```

## Performance Tuning

### Firestore

- Enable indexing for common queries
- Use composite indexes for complex queries
- Monitor database usage in Firebase Console

### Cloud Functions

- Monitor execution time in Logs
- Set memory to 512MB for functions handling location updates
- Use Node.js 18 for better performance

### Frontend

- Use Chrome DevTools Lighthouse to check performance
- Enable compression and caching headers
- Optimize images and assets

## Security Best Practices

1. **Never commit Firebase credentials**
2. **Use environment variables for sensitive data**
3. **Enable Firebase Security Rules**
4. **Regularly audit user access**
5. **Enable 2FA for Firebase Console**
6. **Monitor Firebase usage for anomalies**
7. **Keep dependencies updated**
8. **Use HTTPS for all connections**

## Backup & Recovery

### Backup Firestore Data

```bash
# Export Firestore
gcloud firestore export gs://your-bucket/firestore-export

# Import Firestore
gcloud firestore import gs://your-bucket/firestore-export
```

### Backup Cloud Functions

```bash
# Keep source code in Git
# Important: Don't lose your github repos!

# Test recovery by deploying to new project
firebase deploy --only functions --project new-project-id
```

## Monitoring & Logging

### Firebase Console

- Monitor real-time metrics
- Check error rates
- View usage statistics

### Enable Remote Logging

```bash
# In Cloud Functions
console.log('Message') // Info level
console.error('Error') // Error level
```

View logs:

```bash
firebase functions:log
```

## Next Steps

1. Customize branding and UI
2. Add additional features
3. Implement push notifications
4. Setup analytics
5. Configure load testing
6. Plan scaling strategy

---

For more help, refer to the main [README.md](README.md) or individual component documentation.
