import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, get, push, update, serverTimestamp } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyBi4imuMT5imCT-8IBULdyFqj-ZZtl68Do",
    authDomain: "regal-welder-453313-d6.firebaseapp.com",
    databaseURL: "https://regal-welder-453313-d6-default-rtdb.firebaseio.com",
    projectId: "regal-welder-453313-d6",
    storageBucket: "regal-welder-453313-d6.firebasestorage.app",
    messagingSenderId: "981360128010",
    appId: "1:981360128010:web:5176a72c013f26b8dbeff3",
    measurementId: "G-T67CCEJ8LW"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

// Admin credentials
export const ADMIN_CREDENTIALS = {
    email: "admin@powerbank.com",
    password: "admin123"
};

// Function to check if user is admin
export const isAdmin = (email) => {
    return email === ADMIN_CREDENTIALS.email;
};



export const updateServoValue = async (value) => {
    try {
        // Write the servo numeric value and also write an update timestamp in a single update
        // Some listeners/devices may not react if the value is unchanged; writing a timestamp
        // ensures a distinct change event occurs.
        const updates = {};
        updates['/Power_bank/Servo'] = value;
        updates['/Power_bank/Servo_updatedAt'] = serverTimestamp();

        await update(ref(database), updates);
        console.log(`Servo value updated to: ${value}`);
        return true;
    } catch (error) {
        console.error('Error updating servo value:', error);
        throw error;
    }
};

export const getPowerBankData = async () => {
    try {
        const powerBankRef = ref(database, 'Power_bank');
        const snapshot = await get(powerBankRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return null;
    } catch (error) {
        console.error('Error fetching power bank data:', error);
        throw error;
    }
};

export const createPayment = async (paymentData) => {
    try {
        const paymentsRef = ref(database, `payments/${paymentData.userId}`);
        const newPaymentRef = push(paymentsRef);
        const userEmail = auth.currentUser?.email || paymentData.userId;

        await set(newPaymentRef, {
            ...paymentData,
            userEmail,
            timestamp: serverTimestamp(),
            status: 'completed'
        });
        return newPaymentRef.key;
    } catch (error) {
        console.error('Error creating payment:', error);
        throw error;
    }
};

export const getUserPayments = async (userId) => {
    try {
        const paymentsRef = ref(database, `payments/${userId}`);
        const snapshot = await get(paymentsRef);
        if (snapshot.exists()) {
            return Object.entries(snapshot.val()).map(([key, value]) => ({
                id: key,
                ...value
            }));
        }
        return [];
    } catch (error) {
        console.error('Error fetching user payments:', error);
        throw error;
    }
};

export const getAllPayments = async () => {
    try {
        const paymentsRef = ref(database, 'payments');
        const snapshot = await get(paymentsRef);
        if (snapshot.exists()) {
            const payments = [];

            // Process each payment directly using stored email
            snapshot.forEach(userSnapshot => {
                const userId = userSnapshot.key;
                Object.entries(userSnapshot.val()).forEach(([paymentId, payment]) => {
                    payments.push({
                        id: paymentId,
                        userId: payment.userEmail || userId, // Use stored email or fall back to userId
                        ...payment
                    });
                });
            });

            return payments;
        }
        return [];
    } catch (error) {
        console.error('Error fetching all payments:', error);
        throw error;
    }
};

export { database, auth };