# Real-Time Public Bus Tracking System

A production-ready, real-time public bus tracking system where drivers share their location in real-time, and passengers can see live bus locations on an interactive map. The system includes an Admin Panel for managing buses, drivers, and routes.

## 🎯 Project Overview

This project is a complete solution for real-time bus tracking with:

- **Driver Mobile App**: Flutter app for drivers to start trips and share GPS location
- **Passenger Web App**: React + Vite web app for passengers to view live bus tracking
- **Admin Panel**: React + Vite dashboard for managing buses, drivers, and routes
- **Backend**: Firebase (Firestore, Cloud Functions, Authentication, Hosting)
- **Real-time Updates**: Firestore real-time listeners for live tracking
- **Maps**: Leaflet.js with OpenStreetMap for visualization

## 🛠️ Technology Stack

| Component        | Technology                              |
| ---------------- | --------------------------------------- |
| Driver App       | Flutter 3.x                             |
| Passenger Web    | React 18 + Vite                         |
| Admin Panel      | React 18 + Vite                         |
| Backend          | Firebase (Firestore, Cloud Functions)   |
| Authentication   | Firebase Auth                           |
| Maps             | Leaflet.js + OpenStreetMap              |
| Real-time DB     | Firestore                               |
| Hosting          | Firebase Hosting                        |
| Styling          | Tailwind CSS                            |
| State Management | Provider (Flutter), Context API (React) |
| CI/CD            | GitHub Actions                          |

## 📂 Project Structure

```
public-bus-tracking-system/
├── driver_app_flutter/           # Flutter driver mobile app
│   ├── lib/
│   │   ├── main.dart             # App entry point
│   │   ├── firebase_options.dart  # Firebase config
│   │   ├── providers/
│   │   │   ├── auth_provider.dart  # Authentication logic
│   │   │   └── location_provider.dart # GPS tracking
│   │   └── screens/
│   │       ├── login_screen.dart
│   │       ├── dashboard_screen.dart
│   │       └── trip_screen.dart
│   └── pubspec.yaml
│
├── passenger_app_vite/           # React passenger web app
│   ├── src/
│   │   ├── App.jsx               # Main app component
│   │   ├── firebase.js           # Firebase config
│   │   ├── main.jsx              # React DOM entry
│   │   ├── index.css             # Tailwind styles
│   │   └── components/
│   │       ├── MapControls.jsx
│   │       ├── BusList.jsx
│   │       └── RouteFilter.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── admin_panel_vite/             # React admin panel
│   ├── src/
│   │   ├── App.jsx               # Main app with routing
│   │   ├── firebase.js           # Firebase config
│   │   ├── main.jsx
│   │   ├── index.css
│   │   └── pages/
│   │       ├── LoginPage.jsx
│   │       ├── DashboardPage.jsx
│   │       ├── BusesPage.jsx
│   │       ├── DriversPage.jsx
│   │       ├── RoutesPage.jsx
│   │       └── MapPage.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── firebase/
│   ├── firebase.json             # Firebase hosting config
│   ├── firestore.rules           # Security rules
│   ├── firestore.indexes.json    # Database indexes
│   └── functions/
│       ├── index.js              # Cloud Functions
│       └── package.json
│
├── .github/
│   └── workflows/
│       └── deploy.yml            # CI/CD pipeline
│
└── docs/
    └── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18.x
- Flutter 3.x
- Firebase CLI
- Git
- Firebase Project (https://firebase.google.com)

### 1. Firebase Project Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Firestore Database** (Start in production mode)
3. Enable **Authentication** (Email/Password)
4. Enable **Cloud Hosting**
5. Enable **Cloud Functions** (Node.js 18)
6. Create a service account and download the JSON file

### 2. Configure Firebase Credentials

Create `.env` files in both React apps:

**passenger_app_vite/.env**

```
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
VITE_FIREBASE_MEASUREMENT_ID=YOUR_MEASUREMENT_ID
```

**admin_panel_vite/.env**

```
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
```

Update **driver_app_flutter/lib/firebase_options.dart** with your Firebase config.

### 3. Setup Firestore Security Rules

Deploy the security rules to Firestore:

```bash
firebase login
firebase deploy --only firestore:rules
```

### 4. Deploy Cloud Functions

```bash
cd firebase/functions
npm install
cd ../..
firebase deploy --only functions
```

### 5. Run Applications Locally

**Passenger App:**

```bash
cd passenger_app_vite
npm install
npm run dev
# Open http://localhost:3000
```

**Admin Panel:**

```bash
cd admin_panel_vite
npm install
npm run dev
# Open http://localhost:3001
```

**Driver App:**

```bash
cd driver_app_flutter
flutter pub get
flutter run
```

## 📚 API & Database Documentation

### Firestore Collections

#### 1. **buses** collection

Stores current bus locations and status.

```javascript
{
  "busId": "BUS101",
  "busNumber": "KA-01-AB-1234",
  "routeId": "ROUTE1",
  "driverId": "DRIVER1",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "speed": 40,
  "status": "active", // or "inactive"
  "updatedAt": Timestamp,
  "calculatedAt": Timestamp
}
```

#### 2. **drivers** collection

Stores driver information and assignments.

```javascript
{
  "userId": "uid",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "busId": "BUS101",
  "status": "active",
  "createdAt": Timestamp,
  "updatedAt": Timestamp
}
```

#### 3. **routes** collection

Stores route information.

```javascript
{
  "routeId": "ROUTE1",
  "routeName": "Route 1: Station A - Station B",
  "startPoint": "Station A",
  "endPoint": "Station B",
  "totalDistance": 15.5,
  "createdAt": Timestamp
}
```

#### 4. **stops** collection

Stores bus stops along each route.

```javascript
{
  "stopId": "STOP1",
  "stopName": "Central Station",
  "routeId": "ROUTE1",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "sequence": 1
}
```

#### 5. **trips** collection

Stores active and completed trips.

```javascript
{
  "tripId": "TRIP1",
  "driverId": "DRIVER1",
  "busId": "BUS101",
  "routeId": "ROUTE1",
  "status": "active", // or "completed"
  "startTime": Timestamp,
  "endTime": Timestamp,
  "estimatedMinutes": 45,
  "createdAt": Timestamp
}
```

#### 6. **admins** collection

Stores admin user information.

```javascript
{
  "userId": "uid",
  "email": "admin@example.com",
  "role": "admin",
  "createdAt": Timestamp
}
```

### Firestore Security Rules

Security rules enforce role-based access control:

- **Drivers**: Can only update their assigned bus location
- **Passengers**: Have read-only access to bus and route data
- **Admins**: Have full access to manage all data
- **Public**: Can read routes and stops (for passenger app)

## 🔐 Authentication Flow

### Driver Login

```
Driver enters email/password
→ Firebase Auth validates
→ Driver data loaded from Firestore
→ Shows dashboard with assigned bus
→ Can start trip
```

### Passenger (No Authentication)

```
Landing on web app
→ Load all active buses from Firestore
→ Display on map
→ Real-time updates via Firestore listener
```

### Admin Login

```
Admin enters email/password
→ Firebase Auth validates
→ Verify admin role in Firestore
→ Access admin dashboard
→ Can manage buses, drivers, routes
```

## 🗺️ Real-time Tracking Flow

1. **Driver starts trip**
   - GPS tracking begins
   - Location sent to Firebase every 10 seconds
   - Cloud Function validates GPS data

2. **Firebase receives location**
   - Cloud Function calculates speed
   - Updates bus document in Firestore
   - Logs GPS update to history

3. **Passenger sees update**
   - Firestore real-time listener triggers
   - Map marker updates automatically
   - Bus list refreshes

4. **Admin monitors**
   - Admin dashboard shows live statistics
   - Map displays all active buses
   - Can click buses for details

## 🔧 Cloud Functions

### 1. validateGPSData

Triggered when driver updates bus location. Validates coordinates and calculates speed.

### 2. calculateETA

Estimates arrival time based on current speed and remaining distance.

### 3. updateBusStatus

Runs every 5 minutes to mark buses as inactive if no location update received.

### 4. logTripCompletion

Logs trip completion when driver ends the trip.

### 5. auditBusUpdates

Logs all critical changes to buses for audit trail.

### 6. getBusAnalytics

HTTP endpoint for retrieving analytics data.

## 📱 Features

### Driver App

- ✅ Secure login/registration
- ✅ Start and stop trips
- ✅ Real-time GPS tracking (every 10 seconds)
- ✅ View assigned bus details
- ✅ Show current speed and location
- ✅ Background location tracking
- ✅ Offline caching support

### Passenger App

- ✅ Live bus tracking on interactive map
- ✅ Filter buses by route
- ✅ View bus details (speed, last update, route)
- ✅ Real-time marker updates
- ✅ Dark mode support
- ✅ Responsive design
- ✅ No authentication required

### Admin Panel

- ✅ Secure login (admin only)
- ✅ Dashboard with key statistics
- ✅ Manage buses (add, edit, delete)
- ✅ Manage drivers (add, assign buses)
- ✅ Manage routes (add, edit)
- ✅ Live tracking map
- ✅ System status monitoring
- ✅ Dark mode support

## 🚀 Deployment

### Deploy to Firebase Hosting

**Manual Deployment:**

```bash
# Build web apps
cd passenger_app_vite && npm run build
cd ../admin_panel_vite && npm run build

# Deploy
firebase deploy --only hosting
```

**Automated Deployment (GitHub Actions):**

1. Push to `main` branch
2. GitHub Actions automatically builds and deploys
3. Requires Firebase token in GitHub Secrets

**Required GitHub Secrets:**

```
FIREBASE_PROJECT_ID
FIREBASE_API_KEY
FIREBASE_AUTH_DOMAIN
FIREBASE_SERVICE_ACCOUNT (JSON)
FIREBASE_TOKEN
```

## 📊 Performance Optimization

1. **Firestore Indexes**: Created for common queries
2. **Real-time Listeners**: Optimized to only listen to active buses
3. **Marker Clustering**: Implemented for scalability with many buses
4. **Code Splitting**: Vite handles automatic code splitting
5. **Image Optimization**: SVG icons used instead of large PNG files
6. **Caching**: Browser caching configured for assets

## 🧪 Testing

### Unit Tests (Flutter)

```bash
cd driver_app_flutter
flutter test
```

### Integration Tests (Flutter)

```bash
flutter test integration_test/app_test.dart
```

### Component Tests (React)

```bash
cd passenger_app_vite
npm test

cd ../admin_panel_vite
npm test
```

## 📝 Environment Configuration

### Development

```bash
ENVIRONMENT=development
FIREBASE_EMULATOR_HOST=localhost:8080
DEBUG=true
```

### Production

```bash
ENVIRONMENT=production
DEBUG=false
CORS_ORIGIN=https://yourdomain.com
```

## 🛡️ Security Considerations

1. **Firestore Rules**: Enforces role-based access control
2. **Authentication**: Firebase Auth with email/password
3. **Cloud Functions**: Validates all incoming data
4. **HTTPS Only**: All communication encrypted
5. **Rate Limiting**: Cloud Functions include rate limiting
6. **Geographic Validation**: GPS coordinates validated within reasonable bounds
7. **Audit Logging**: All admin actions logged

## 🚨 Troubleshooting

### Issue: Firebase Connection Fails

**Solution**:

- Verify Firebase credentials in `.env` files
- Check Firebase project is active
- Ensure Firestore is enabled

### Issue: Real-time Updates Not Working

**Solution**:

- Check Firestore security rules
- Verify user has read permissions
- Check browser console for errors

### Issue: Driver Location Not Updating

**Solution**:

- Verify location permissions granted on device
- Check device has GPS enabled
- Verify driver has active trip started
- Check Firebase quota limits

### Issue: Admin Can't Login

**Solution**:

- Verify user exists in Firebase Auth
- Confirm user has admin role in Firestore
- Check user email is correct

## 📞 Support & Documentation

- [Firebase Documentation](https://firebase.google.com/docs)
- [Flutter Documentation](https://flutter.dev/docs)
- [React Documentation](https://react.dev)
- [Leaflet Documentation](https://leafletjs.com)

## 🤝 Contributing

1. Create a feature branch
2. Commit changes with clear messages
3. Submit pull request with description
4. Ensure all tests pass
5. Get code review approval

## 📄 License

MIT License - See LICENSE file for details

## 🎉 Deployment Checklist

Before going to production:

- [ ] Firebase project created and configured
- [ ] Firestore security rules deployed
- [ ] Cloud Functions deployed
- [ ] Environment variables configured
- [ ] CORS settings configured
- [ ] Backups configured
- [ ] Monitoring setup
- [ ] Error tracking enabled
- [ ] Analytics enabled
- [ ] Domain SSL certificate obtained
- [ ] Custom domain added to Firebase Hosting
- [ ] Admin users created
- [ ] Test drivers created
- [ ] Test routes created
- [ ] Testing completed on all platforms
- [ ] Deployment steps documented
- [ ] Support documentation created

## 📈 Monitoring & Analytics

Monitor your deployment with:

1. **Firebase Console**: View Firestore usage, functions performance
2. **Google Analytics**: Track user engagement
3. **Error Reporting**: Firebase automatic error tracking
4. **Performance Monitoring**: Track app performance

## 🔄 Maintenance

**Weekly Tasks:**

- Monitor error logs
- Check system performance
- Verify all services up

**Monthly Tasks:**

- Review analytics
- Optimize slow queries
- Update dependencies

**Quarterly Tasks:**

- Security audit
- Capacity planning
- Performance review

---

**Version**: 1.0.0  
**Last Updated**: 2026-04-15  
**Status**: Production Ready
