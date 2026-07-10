// ---- 1. PASTE YOUR FIREBASE CONFIG HERE (from Firebase Console > Project Settings) ----
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// ---- 2. Put the email(s) that should have admin access here ----
const ADMIN_EMAILS = ["you@example.com"];

// ---- Auth helpers ----
function signUp(email, password) {
  return auth.createUserWithEmailAndPassword(email, password);
}
function logIn(email, password) {
  return auth.signInWithEmailAndPassword(email, password);
}
function logOut() {
  return auth.signOut();
}

// ---- Booking helpers ----
// Call this after a successful Stripe payment redirect (guest already paid, staying now)
function createBooking(uid, email, room) {
  return db.collection("bookings").add({
    uid, email, room,
    checkIn: firebase.firestore.Timestamp.now(),
    checkOut: null,
    status: "paid"
  });
}

// Call this for a future reservation made from the form (no payment yet)
function createReservation(uid, email, room, checkInDate, checkOutDate, guests) {
  return db.collection("bookings").add({
    uid, email, room,
    checkIn: firebase.firestore.Timestamp.fromDate(new Date(checkInDate)),
    checkOut: firebase.firestore.Timestamp.fromDate(new Date(checkOutDate)),
    guests: Number(guests) || 1,
    status: "reserved"
  });
}

// Days spent: if checkOut is set, count check-in to check-out; otherwise count to today
function daysSince(checkInTimestamp, checkOutTimestamp) {
  const start = checkInTimestamp.toDate().getTime();
  const end = checkOutTimestamp ? checkOutTimestamp.toDate().getTime() : Date.now();
  return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
}
