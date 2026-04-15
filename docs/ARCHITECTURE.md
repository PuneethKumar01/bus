# System Architecture - Real-Time Public Bus Tracking System

## Overview

The Real-Time Public Bus Tracking System is a distributed application that provides live GPS tracking of public buses. It consists of three main applications communicating through Firebase backend services.

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend Applications                  │
│  ┌────────────────┐  ┌──────────────────┐  ┌─────────────┐  │
│  │  Driver App    │  │  Passenger App   │  │ Admin Panel │  │
│  │   (Flutter)    │  │  (React + Vite)  │  │ (React)     │  │
│  └────────┬───────┘  └────────┬─────────┘  └──────┬──────┘  │
│           │                    │                    │          │
└───────────┼────────────────────┼────────────────────┼──────────┘
            │                    │                    │
            │        HTTP/HTTPS (Real-time)          │
            │                    │                    │
┌───────────┼────────────────────┼────────────────────┼──────────┐
│           ▼                    ▼                    ▼          │
│      ┌──────────────────────────────────────────────────┐     │
│      │       Firebase Authentication (Auth)            │     │
│      │    Email/Password • JWT Tokens • Sessions       │     │
│      └──────────────────┬───────────────────────────────┘     │
│                         │                                      │
│      ┌──────────────────┴───────────────────────────────┐     │
│      │            Firebase Firestore (Database)         │     │
│      │  ┌──────────────────────────────────────────┐   │     │
│      │  │ • buses (real-time locations)           │   │     │
│      │  │ • drivers (driver information)           │   │     │
│      │  │ • routes (route definitions)            │   │     │
│      │  │ • trips (active trips)                  │   │     │
│      │  │ • stops (bus stops)                     │   │     │
│      │  │ • tripHistory (analytics)               │   │     │
│      │  └──────────────────────────────────────────┘   │     │
│      └──────────────────┬───────────────────────────────┘     │
│                         │                                      │
│      ┌──────────────────┴───────────────────────────────┐     │
│      │       Firebase Cloud Functions (Backend)        │     │
│      │  ┌──────────────────────────────────────────┐   │     │
│      │  │ • validateGPSData                        │   │     │
│      │  │ • calculateETA                           │   │     │
│      │  │ • updateBusStatus                        │   │     │
│      │  │ • logTripCompletion                      │   │     │
│      │  │ • auditBusUpdates                        │   │     │
│      │  │ • getBusAnalytics                        │   │     │
│      │  └──────────────────────────────────────────┘   │     │
│      └──────────────────┬───────────────────────────────┘     │
│                         │                                      │
│      ┌──────────────────┴───────────────────────────────┐     │
│      │       Firebase Hosting                           │     │
│      │  ┌──────────────────────────────────────────┐   │     │
│      │  │ • Passenger App (React)                 │   │     │
│      │  │ • Admin Panel (React)                   │   │     │
│      │  │ • Static Assets (CSS, JS, Images)       │   │     │
│      │  └──────────────────────────────────────────┘   │     │
│      └─────────────────────────────────────────────────┘     │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. Driver App (Flutter)

**Responsibilities:**

- User authentication
- GPS location collection
- Real-time location uploads
- Trip management
- Offline capability

**Key Flows:**

```
User Login → Firebase Auth → Load Driver Data → Dashboard
  ↓
Start Trip → GPS Tracking → Update Firestore (every 10s)
  ↓
Cloud Function validates → Calculates Speed → Updates Bus Document
  ↓
Stop Trip → Upload final location → Mark Trip Completed
```

**Key Components:**

- `AuthProvider`: Handles authentication
- `LocationProvider`: Manages GPS tracking
- `DashboardScreen`: Shows driver status
- `TripScreen`: Real-time trip monitoring

### 2. Passenger App (React + Vite)

**Responsibilities:**

- Display live bus tracking
- Show route information
- No authentication required
- Real-time map updates

**Key Flows:**

```
App Load → Fetch Buses from Firestore → Display on Map
  ↓
Real-time Listener → Bus Updates → Update Markers
  ↓
Filter by Route → Update Display
  ↓
User clicks Bus → Show Details Popup
```

**Key Components:**

- `App.jsx`: Main component with real-time listeners
- `MapControls.jsx`: Map zoom and navigation
- `BusList.jsx`: List of active buses
- `RouteFilter.jsx`: Filter by route

### 3. Admin Panel (React + Vite)

**Responsibilities:**

- Dashboard with statistics
- Bus management (CRUD)
- Driver management
- Route management
- Live monitoring

**Key Flows:**

```
Admin Login → Firebase Auth → Verify Admin Role → Dashboard
  ↓
Add/Edit/Delete Buses → Firestore → Cloud Function validates
  ↓
Manage Drivers → Assign Buses → Update Relationships
  ↓
View Live Map → Real-time Listeners → Update Markers
```

**Key Pages:**

- `LoginPage`: Admin authentication
- `DashboardPage`: Key statistics and quick actions
- `BusesPage`: Manage buses
- `DriversPage`: Manage drivers
- `RoutesPage`: Manage routes
- `MapPage`: Live tracking

## Data Flow Architecture

### GPS Location Update Flow

```
┌──────────────────────┐
│  Driver App (GPS)    │
│  Every 10 seconds    │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ buses/{busId} document               │
│ Update fields:                       │
│ • latitude                           │
│ • longitude                          │
│ • speed                              │
│ • updatedAt (server timestamp)       │
└──────────┬──────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ Cloud Function: validateGPSData      │
│ • Validate coordinates               │
│ • Calculate speed from delta         │
│ • Check speed limits                 │
│ • Log to tripHistory                 │
└──────────┬──────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ Firestore Real-time Listeners        │
│ Triggered for:                       │
│ • Passenger App                      │
│ • Admin Panel                        │
│ • Other driver apps (for context)    │
└──────────┬──────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ Frontend Updates                     │
│ • Update map markers                 │
│ • Refresh bus list                   │
│ • Update analytics                   │
└──────────────────────────────────────┘
```

### Admin Action Flow

```
┌───────────────────────┐
│  Admin adds Bus       │
└──────────┬────────────┘
           │
           ▼
┌────────────────────────────────────┐
│ Admin Panel: BusesPage             │
│ Firestore.collection.add({})       │
└──────────┬─────────────────────────┘
           │
           ▼
┌────────────────────────────────────┐
│ Cloud Function: auditBusUpdates    │
│ • Log creation event               │
│ • Create audit trail               │
└──────────┬─────────────────────────┘
           │
           ▼
┌────────────────────────────────────┐
│ Real-time Listener in Admin Panel  │
│ • Update bus list                  │
│ • Refresh dashboard stats          │
└────────────────────────────────────┘
```

## Firestore Collections & Relationships

```
┌─────────────────────────────────────────────────┐
│                Firestore Database               │
└─────────────────────────────────────────────────┘
     │                    │                │
     ▼                    ▼                ▼
  buses              drivers              routes
  ├─ BUS101          ├─ DRIVER1           ├─ ROUTE1
  ├─ BUS102          ├─ DRIVER2           └─ ROUTE2
  └─ BUS103          └─ DRIVER3

relationships:
  drivers.busId ──┐
                  ├──> buses.id
  trips.busId  ──┘

  drivers.userId ──┐
                   ├──> Firebase Auth UIDs
  admins.userId ──┘

  buses.routeId ────┐
  trips.routeId  ───┼──> routes.id
  stops.routeId ────┘

  trips.driverId ──> drivers.id
  trips.busId ────> buses.id
```

## Real-time Synchronization

### Firestore Real-time Listeners

**Passenger App:**

```javascript
// Listen to all active buses
onSnapshot(query(collection(db, "buses")), (snapshot) => {
  updateMapMarkers(snapshot.docs);
});
```

**Admin Panel:**

```javascript
// Listen to specific collections
onSnapshot(collection(db, "buses"), updateBusList);
onSnapshot(collection(db, "drivers"), updateDriverStats);
onSnapshot(collection(db, "routes"), updateRouteStats);
```

### Latency Considerations

- GPS Update: ~10 seconds (driver app configuration)
- Firestore Write: ~100ms
- Cloud Function Processing: ~500ms
- Network Propagation: ~100ms
- Total Latency: ~1-2 seconds

## Security Architecture

### Authentication Tiers

```
┌─────────────────────────┐
│  Firebase Auth Users    │
├─────────────────────────┤
│ Email/Password          │
│ JWT Token               │
│ Session Management      │
└──────────┬──────────────┘
           │
    ┌──────┴──────┬──────────┐
    ▼             ▼          ▼
   DRIVER       ADMIN      PASSENGER
    │             │          │
    └─────────────┴──────────┘
         │
         ▼
    Firestore Security Rules
    (Role-based Access Control)
```

### Security Rules Logic

```javascript
// Drivers can only update their own bus
if (isDriver(auth.uid) && getDriverBusId(auth.uid) == busId) {
  allow update
}

// Admins can manage everything
if (isAdmin(auth.uid)) {
  allow read, write
}

// Passengers can only read
if (isAuthenticated()) {
  allow read  // for buses, routes, stops
}
```

## Cloud Functions Architecture

### Function Types

1. **Firestore Triggers**
   - validateGPSData: onWrite(buses/{busId})
   - logTripCompletion: onUpdate(trips/{tripId})
   - auditBusUpdates: onWrite(buses/{busId})

2. **Scheduled Functions**
   - updateBusStatus: every 5 minutes

3. **HTTP Endpoints**
   - getBusAnalytics: onCall

### Execution Flow

```
Event Trigger
     │
     ▼
Cloud Function Execution
     │
     ├─> Validate Input
     ├─> Access Firestore
     ├─> Process Data
     ├─> Log Results
     │
     ▼
Database Update
     │
     ▼
Real-time Listeners Notified
     │
     ▼
Frontend Updates
```

## Performance Optimization

### Indexing Strategy

```javascript
// Composite indexes for common queries
buses: {
  status: "index",
  updatedAt: "descending"
}

trips: {
  driverId: "ascending",
  startTime: "descending"
}

stops: {
  routeId: "ascending",
  sequence: "ascending"
}
```

### Query Optimization

- Limit queries to specific status
- Use where clauses for filtering
- Implement pagination for large datasets
- Cache frequently accessed data

### Caching Strategy

```
┌─────────────────┐
│ Browser Cache   │
│ (Assets)        │
├─────────────────┤
│ • 1 hour        │
│ • CSS, JS       │
│ • Images        │
└─────────────────┘

┌─────────────────────┐
│ Firestore Cache     │
│ (Memory)            │
├─────────────────────┤
│ • Offline persistence
│ • 25MB default      │
└─────────────────────┘

┌──────────────────────┐
│ Application Cache    │
│ (React/Flutter)      │
├──────────────────────┤
│ • Recent bus data    │
│ • Route information  │
│ • User preferences   │
└──────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────┐
│       GitHub Repository             │
└────────────────┬────────────────────┘
                 │
                 ▼ (on push to main)
     ┌──────────────────────────┐
     │   GitHub Actions CI/CD   │
     │                          │
     │ 1. Install deps          │
     │ 2. Build apps            │
     │ 3. Run tests             │
     │ 4. Deploy to Firebase    │
     └──────────────┬───────────┘
                    │
        ┌───────────┬───────────┐
        ▼           ▼           ▼
   Passenger    Admin Panel  Cloud
   App (React)  (React)      Functions
        │           │           │
        └───────────┴───────────┘
                    │
                    ▼
         ┌──────────────────────┐
         │ Firebase Hosting     │
         │                      │
         │ • CDN Distribution   │
         │ • SSL/TLS           │
         │ • Custom Domains    │
         └──────────────────────┘
```

## Scalability Considerations

### Current Architecture Supports

- **Buses**: Up to 10,000
- **Drivers**: Up to 50,000
- **Concurrent Users**: Up to 100,000
- **Requests/Second**: Up to 1,000

### Scaling Requirements

For larger deployments:

1. **Database Sharding**
   - Partition by region
   - Shard trips by date

2. **Cache Layer**
   - Redis for frequently accessed data
   - Memcached for session management

3. **Load Balancing**
   - Cloud Load Balancer
   - Multi-region deployment

4. **CDN**
   - Firebase Hosting CDN
   - Cloudflare for additional distribution

## Disaster Recovery

### Backup Strategy

```
┌──────────────────┐
│ Daily Backups    │
├──────────────────┤
│ • Firestore      │ → Cloud Storage
│ • Archives       │
│ • Point-in-time  │
└──────────────────┘

┌──────────────────────┐
│ Geographical Backup  │
├──────────────────────┤
│ • Primary: US-Central
│ • Backup: EU-West   │
│ • Tertiary: Asia    │
└──────────────────────┘
```

### Recovery Time Objective (RTO)

- Expected: < 1 hour
- Maximum Acceptable: < 4 hours

### Recovery Point Objective (RPO)

- Expected: < 15 minutes
- Maximum Acceptable: < 1 hour

---

For detailed information about specific components, see:

- [README.md](README.md) - Main documentation
- [SETUP.md](SETUP.md) - Installation guide
- Component-specific README files
