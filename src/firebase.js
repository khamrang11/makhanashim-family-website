import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

// Your Firebase web app configuration
// Project: makhanashim
const firebaseConfig = {
    apiKey: "AIzaSyBOJ3k0xhovVPZLuDiAFj4WkX23jFFg7WE",
    authDomain: "makhanashim.firebaseapp.com",
    projectId: "makhanashim",
    storageBucket: "makhanashim.firebasestorage.app",
    messagingSenderId: "133899744554",
    appId: "1:133899744554:android:0b39555800b4d75dec9a53"
};

const app = initializeApp(firebaseConfig);

export const storage = getStorage(app);

// Increase retry limits to handle slow/unreliable connections
// Allows up to 10 minutes of retrying before failing
storage.maxUploadRetryTime = 600000;
storage.maxOperationRetryTime = 600000;

export default app;
