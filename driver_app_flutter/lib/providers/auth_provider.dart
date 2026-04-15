import 'package:flutter/foundation.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class AuthProvider extends ChangeNotifier {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  User? _user;
  bool _isLoading = true;
  String? _error;
  Map<String, dynamic>? _driverData;

  User? get user => _user;
  bool get isLoading => _isLoading;
  String? get error => _error;
  Map<String, dynamic>? get driverData => _driverData;

  AuthProvider() {
    _initializeAuth();
  }

  void _initializeAuth() {
    _auth.authStateChanges().listen((User? user) {
      _user = user;
      if (user != null) {
        _loadDriverData(user.uid);
      } else {
        _driverData = null;
      }
      _isLoading = false;
      notifyListeners();
    });
  }

  Future<void> _loadDriverData(String driverId) async {
    try {
      final doc = await _firestore.collection('drivers').doc(driverId).get();
      if (doc.exists) {
        _driverData = doc.data();
      }
    } catch (e) {
      _error = 'Failed to load driver data: $e';
    }
  }

  Future<bool> login(String email, String password) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final userCredential = await _auth.signInWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );

      _user = userCredential.user;
      if (_user != null) {
        await _loadDriverData(_user!.uid);
      }
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> register(
    String email,
    String password,
    String name,
    String phone,
  ) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final userCredential = await _auth.createUserWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );

      _user = userCredential.user;
      if (_user != null) {
        await _firestore.collection('drivers').doc(_user!.uid).set({
          'userId': _user!.uid,
          'name': name,
          'email': email,
          'phone': phone,
          'busId': null,
          'status': 'inactive',
          'createdAt': FieldValue.serverTimestamp(),
          'updatedAt': FieldValue.serverTimestamp(),
        });

        await _loadDriverData(_user!.uid);
      }
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> logout() async {
    try {
      _isLoading = true;
      notifyListeners();
      await _auth.signOut();
      _user = null;
      _driverData = null;
      _error = null;
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _error = 'Logout failed: $e';
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> updateProfile(String name, String phone) async {
    try {
      if (_user == null) return false;

      await _firestore.collection('drivers').doc(_user!.uid).update({
        'name': name,
        'phone': phone,
        'updatedAt': FieldValue.serverTimestamp(),
      });

      _driverData?['name'] = name;
      _driverData?['phone'] = phone;
      notifyListeners();
      return true;
    } catch (e) {
      _error = 'Profile update failed: $e';
      notifyListeners();
      return false;
    }
  }

  Future<void> updateDriverStatus(String status) async {
    try {
      if (_user == null) return;

      await _firestore.collection('drivers').doc(_user!.uid).update({
        'status': status,
        'updatedAt': FieldValue.serverTimestamp(),
      });

      _driverData?['status'] = status;
      notifyListeners();
    } catch (e) {
      _error = 'Status update failed: $e';
      notifyListeners();
    }
  }
}
