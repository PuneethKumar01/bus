import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'dart:async';

class LocationProvider extends ChangeNotifier {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  Position? _currentPosition;
  StreamSubscription<Position>? _positionStream;
  bool _isTracking = false;
  String? _error;
  DateTime? _lastUpdateTime;
  static const int UPDATE_INTERVAL_SECONDS = 10;

  Position? get currentPosition => _currentPosition;
  bool get isTracking => _isTracking;
  String? get error => _error;

  Future<bool> requestLocationPermission() async {
    try {
      LocationPermission permission = await Geolocator.checkPermission();

      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }

      if (permission == LocationPermission.denied ||
          permission == LocationPermission.deniedForever) {
        _error = 'Location permission denied';
        notifyListeners();
        return false;
      }

      _error = null;
      return true;
    } catch (e) {
      _error = 'Permission request failed: $e';
      notifyListeners();
      return false;
    }
  }

  Future<void> startTracking(String busId, String driverId) async {
    try {
      if (_isTracking) return;

      // Request location permission first
      final hasPermission = await requestLocationPermission();
      if (!hasPermission) return;

      _isTracking = true;
      _error = null;
      notifyListeners();

      // Get initial position
      _currentPosition = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.best,
      );

      // Start listening to location changes
      _positionStream =
          Geolocator.getPositionStream(
            locationSettings: const LocationSettings(
              accuracy: LocationAccuracy.best,
              distanceFilter: 10, // Update every 10 meters
            ),
          ).listen(
            (Position position) async {
              _currentPosition = position;

              // Update Firebase every UPDATE_INTERVAL_SECONDS seconds
              final now = DateTime.now();
              final lastUpdate = _lastUpdateTime;

              if (lastUpdate == null ||
                  now.difference(lastUpdate).inSeconds >=
                      UPDATE_INTERVAL_SECONDS) {
                await _uploadLocationToFirebase(
                  busId,
                  driverId,
                  position.latitude,
                  position.longitude,
                  position.speed,
                );
                _lastUpdateTime = now;
              }

              notifyListeners();
            },
            onError: (error) {
              _error = 'Location streaming error: $error';
              notifyListeners();
            },
          );

      notifyListeners();
    } catch (e) {
      _error = 'Failed to start tracking: $e';
      _isTracking = false;
      notifyListeners();
    }
  }

  Future<void> stopTracking() async {
    try {
      _positionStream?.cancel();
      _isTracking = false;
      _error = null;
      notifyListeners();
    } catch (e) {
      _error = 'Failed to stop tracking: $e';
      notifyListeners();
    }
  }

  Future<void> _uploadLocationToFirebase(
    String busId,
    String driverId,
    double latitude,
    double longitude,
    double speed,
  ) async {
    try {
      await _firestore.collection('buses').doc(busId).update({
        'latitude': latitude,
        'longitude': longitude,
        'speed': speed,
        'driverId': driverId,
        'status': 'active',
        'updatedAt': FieldValue.serverTimestamp(),
      });
    } catch (e) {
      _error = 'Failed to upload location: $e';
      notifyListeners();
    }
  }

  Future<double> calculateDistance(
    double lat1,
    double lon1,
    double lat2,
    double lon2,
  ) async {
    try {
      return await Geolocator.distanceBetween(lat1, lon1, lat2, lon2);
    } catch (e) {
      _error = 'Distance calculation failed: $e';
      notifyListeners();
      return 0;
    }
  }

  Future<bool> isLocationServiceEnabled() async {
    return await Geolocator.isLocationServiceEnabled();
  }

  @override
  void dispose() {
    _positionStream?.cancel();
    super.dispose();
  }
}
