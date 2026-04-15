const admin = require("firebase-admin");
const functions = require("firebase-functions");
const geolib = require("geolib");

admin.initializeApp();

const db = admin.firestore();
const VALID_SPEED_LIMIT = 150; // km/h
const INACTIVE_TIMEOUT = 10 * 60 * 1000; // 10 minutes in ms

/**
 * Validates GPS coordinates
 */
function isValidGPS(latitude, longitude) {
  return (
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Calculates speed between two GPS points
 */
function calculateSpeed(lat1, lon1, lat2, lon2, timeDiffSeconds) {
  if (timeDiffSeconds === 0) return 0;

  const distance = geolib.getDistance(
    { latitude: lat1, longitude: lon1 },
    { latitude: lat2, longitude: lon2 },
  );

  const distanceKm = distance / 1000;
  const timeHours = timeDiffSeconds / 3600;
  return Math.round(distanceKm / timeHours);
}

/**
 * Cloud Function: Validate and process GPS data from drivers
 * Triggered when a driver updates their bus location
 */
exports.validateGPSData = functions.firestore
  .document("buses/{busId}")
  .onWrite(async (change, context) => {
    const busId = context.params.busId;
    const newData = change.after.data();
    const oldData = change.before.data();

    try {
      // Validate coordinates
      if (!isValidGPS(newData.latitude, newData.longitude)) {
        functions.logger.error(`Invalid GPS data for bus ${busId}`);
        return null;
      }

      // Calculate speed if we have previous location
      if (oldData && oldData.latitude && oldData.longitude) {
        const timeDiff = newData.updatedAt - oldData.updatedAt;
        const speed = calculateSpeed(
          oldData.latitude,
          oldData.longitude,
          newData.latitude,
          newData.longitude,
          Math.abs(timeDiff) / 1000,
        );

        // Check for unrealistic speeds
        if (speed > VALID_SPEED_LIMIT) {
          functions.logger.warn(
            `Unrealistic speed detected for bus ${busId}: ${speed} km/h`,
          );
        }

        // Update speed in the document
        await db.collection("buses").doc(busId).update({
          speed: speed,
          calculatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }

      // Log GPS update for analytics
      await db.collection("tripHistory").add({
        busId,
        latitude: newData.latitude,
        longitude: newData.longitude,
        speed: newData.speed || 0,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        recordType: "gps_update",
      });

      functions.logger.info(`GPS data validated for bus ${busId}`);
      return null;
    } catch (error) {
      functions.logger.error(`Error validating GPS for ${busId}:`, error);
      return null;
    }
  });

/**
 * Cloud Function: Calculate ETA for trips
 * Triggered when a trip is created or updated
 */
exports.calculateETA = functions.firestore
  .document("trips/{tripId}")
  .onWrite(async (change, context) => {
    const tripId = context.params.tripId;
    const newData = change.after.data();

    if (!change.after.exists) return null;

    try {
      const routeDoc = await db.collection("routes").doc(newData.routeId).get();
      const busDoc = await db.collection("buses").doc(newData.busId).get();

      if (!routeDoc.exists || !busDoc.exists) {
        functions.logger.warn(`Missing route or bus for trip ${tripId}`);
        return null;
      }

      const route = routeDoc.data();
      const bus = busDoc.data();

      // Simple ETA calculation based on average speed
      const avgSpeed = bus.speed || 40; // km/h, default 40
      const distanceKm = route.totalDistance || 10;
      const etaMinutes = Math.ceil((distanceKm / avgSpeed) * 60);

      await db.collection("trips").doc(tripId).update({
        estimatedETA: admin.firestore.FieldValue.serverTimestamp(),
        estimatedMinutes: etaMinutes,
        etaCalculatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      functions.logger.info(
        `ETA calculated for trip ${tripId}: ${etaMinutes} minutes`,
      );
      return null;
    } catch (error) {
      functions.logger.error(
        `Error calculating ETA for trip ${tripId}:`,
        error,
      );
      return null;
    }
  });

/**
 * Cloud Function: Update bus status based on inactivity
 * Runs every 5 minutes to check for inactive buses
 */
exports.updateBusStatus = functions.pubsub
  .schedule("every 5 minutes")
  .onRun(async (context) => {
    try {
      const now = Date.now();
      const inactiveBuses = [];

      const snapshot = await db
        .collection("buses")
        .where("status", "==", "active")
        .get();

      for (const doc of snapshot.docs) {
        const bus = doc.data();
        const lastUpdate = bus.updatedAt?.toMillis() || 0;

        if (now - lastUpdate > INACTIVE_TIMEOUT) {
          inactiveBuses.push(doc.ref);
        }
      }

      // Batch update inactive buses
      const batch = db.batch();
      inactiveBuses.forEach((ref) => {
        batch.update(ref, {
          status: "inactive",
          inactiveAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      });

      if (inactiveBuses.length > 0) {
        await batch.commit();
        functions.logger.info(
          `Updated ${inactiveBuses.length} buses to inactive`,
        );
      }

      return null;
    } catch (error) {
      functions.logger.error("Error updating bus status:", error);
      return null;
    }
  });

/**
 * Cloud Function: Log trip completion
 * Triggered when a trip ends
 */
exports.logTripCompletion = functions.firestore
  .document("trips/{tripId}")
  .onUpdate(async (change, context) => {
    const tripId = context.params.tripId;
    const newData = change.after.data();
    const oldData = change.before.data();

    // Check if trip status changed to completed
    if (oldData.status !== "completed" && newData.status === "completed") {
      try {
        const startTime = oldData.startTime?.toMillis() || 0;
        const endTime = newData.endTime?.toMillis() || 0;
        const durationMinutes = (endTime - startTime) / (1000 * 60);

        await db.collection("tripHistory").add({
          tripId,
          driverId: newData.driverId,
          busId: newData.busId,
          routeId: newData.routeId,
          startTime: oldData.startTime,
          endTime: newData.endTime,
          durationMinutes,
          status: "completed",
          recordedAt: admin.firestore.FieldValue.serverTimestamp(),
          recordType: "trip_completion",
        });

        functions.logger.info(`Trip ${tripId} logged as completed`);
      } catch (error) {
        functions.logger.error(
          `Error logging trip completion for ${tripId}:`,
          error,
        );
      }
    }

    return null;
  });

/**
 * Cloud Function: Validate authorized updates
 * Triggered on any bus update to prevent unauthorized changes
 */
exports.auditBusUpdates = functions.firestore
  .document("buses/{busId}")
  .onWrite(async (change, context) => {
    const busId = context.params.busId;
    const newData = change.after.data();
    const oldData = change.before.data();

    // Skip for new documents
    if (!oldData) return null;

    try {
      // Log audit trail for critical field changes
      const criticalFields = ["status", "driverId", "routeId"];
      let hasChanges = false;

      for (const field of criticalFields) {
        if (oldData[field] !== newData[field]) {
          hasChanges = true;
          await db.collection("auditLog").add({
            collection: "buses",
            documentId: busId,
            field: field,
            oldValue: oldData[field],
            newValue: newData[field],
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            changedBy: context.authType === "USER" ? "admin" : "system",
          });
        }
      }

      if (hasChanges) {
        functions.logger.info(`Audit logged for bus ${busId}`);
      }

      return null;
    } catch (error) {
      functions.logger.error(`Error in audit for bus ${busId}:`, error);
      return null;
    }
  });

/**
 * HTTP Function: Get bus analytics
 */
exports.getBusAnalytics = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "User must be authenticated",
    );
  }

  try {
    const userId = context.auth.uid;
    const adminsDoc = await db.collection("admins").doc(userId).get();

    if (!adminsDoc.exists) {
      throw new functions.https.HttpsError(
        "permission-denied",
        "Only admins can access analytics",
      );
    }

    // Get analytics data
    const busStats = await db.collection("buses").get();
    const tripStats = await db
      .collection("tripHistory")
      .where("recordType", "==", "trip_completion")
      .orderBy("recordedAt", "desc")
      .limit(100)
      .get();

    return {
      totalBuses: busStats.size,
      activeBuses: busStats.docs.filter((d) => d.data().status === "active")
        .length,
      totalTrips: tripStats.size,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    functions.logger.error("Error getting bus analytics:", error);
    throw new functions.https.HttpsError("internal", "Failed to get analytics");
  }
});
