/**
 * Firebase Configuration for MyNanoFormSnapper
 *
 * SETUP INSTRUCTIONS:
 * 1. Go to Firebase Console: https://console.firebase.google.com/
 * 2. Create a new project (or use existing)
 * 3. Add a Web app
 * 4. Copy the firebaseConfig object from Firebase Console
 * 5. Replace the placeholder values below with your actual config
 * 6. Enable Generative Language API in Google Cloud Console
 *
 * See FIREBASE-SETUP.md for detailed setup instructions
 */

// Firebase Configuration - CONFIGURED ✅
// Using Generative Language API key: formfillernano
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBwOa96i3OLSaZCwnzJdUeO6CuLLRy9K7Y",
  authDomain: "formfiller-5ee84.firebaseapp.com",
  projectId: "formfiller-5ee84",
  storageBucket: "formfiller-5ee84.firebasestorage.app",
  messagingSenderId: "935268754549",
  appId: "1:935268754549:web:620cce256bc12d42bd043c"
};

/**
 * Check if Firebase is configured
 * @returns {boolean} True if Firebase config is set up
 */
function isFirebaseConfigured() {
  return FIREBASE_CONFIG.apiKey !== "YOUR_FIREBASE_API_KEY" &&
         FIREBASE_CONFIG.projectId !== "YOUR_PROJECT_ID";
}

/**
 * Get Firebase configuration
 * @returns {object} Firebase config object
 */
function getFirebaseConfig() {
  if (!isFirebaseConfigured()) {
    console.warn('⚠️ Firebase not configured. Please update firebase-config.js with your Firebase project details.');
    console.warn('📖 See FIREBASE-SETUP.md for instructions');
    return null;
  }
  return FIREBASE_CONFIG;
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { getFirebaseConfig, isFirebaseConfigured, FIREBASE_CONFIG };
}
