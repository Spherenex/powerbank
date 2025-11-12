import { useState, useEffect } from 'react';
import { speak, cancelSpeech } from '../utils/voice';
import { updateServoValue, createPayment } from '../config/firebase';
import './TakeAway.css';

const TakeAway = ({ onLogout, initialTime = 0, user }) => {
    const [elapsedTime, setElapsedTime] = useState(initialTime);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [showPayment, setShowPayment] = useState(false);
    const [isPaying, setIsPaying] = useState(false);

    useEffect(() => {
        // Send 1 to Firebase when component mounts (only if initialTime is 0)
        if (initialTime === 0) {
            updateServoValue(1);
        }

        // Start timer
        const interval = setInterval(() => {
            setElapsedTime(prev => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [initialTime]);

    const formatTime = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleCancel = () => {
        setShowPayment(true);
    };

    const handlePayment = async () => {
        try {
            setIsPaying(true);
            // Calculate amount (10 Rs per second)
            const amount = elapsedTime * 10;

            // Create payment record with user email
            await createPayment({
                userId: user.uid,
                userEmail: user.email, // Include user email
                amount,
                type: 'take-away',
                duration: elapsedTime,
                ratePerSecond: 10 // Updated to rate per second
            });

            // Simulate payment processing
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Update servo value to 2 to indicate return mode
            await updateServoValue(2);

            speak("Please place the power bank back in the slot.");

            setIsPaying(false);
            setShowPayment(false);
            setShowCancelConfirm(true);

            // Redirect after countdown
            setTimeout(() => {
                updateServoValue(0); // Reset servo
                cancelSpeech(); // Cancel any ongoing speech
                onLogout(); // Navigate back to login
            }, 10000);
        } catch (error) {
            setIsPaying(false);
            console.error('Payment failed:', error);
            alert('Payment processing failed. Please try again.');
        }
    };

    const confirmCancel = async () => {
        // Wait 10 seconds
        setTimeout(async () => {
            // Send 2 to Firebase
            await updateServoValue(2);
            onLogout();
        }, 10000);
    };

    const cancelCancel = () => {
        setShowCancelConfirm(false);
    };

    useEffect(() => {
        if (showCancelConfirm) {
            confirmCancel();
        }
    }, [showCancelConfirm]);

    return (
        <div className="takeaway-container">
            {!showPayment && !showCancelConfirm && (
                <div className="takeaway-content">
                    <h1>Take Away Mode</h1>
                    <div className="powerbank-icon">📦</div>
                    <p className="subtitle">Power bank is with you</p>

                    <div className="timer-display">
                        <div className="timer-value">{formatTime(elapsedTime)}</div>
                        <div className="timer-label">Time Elapsed</div>
                    </div>

                    <div className="loading-spinner">
                        <div className="spinner"></div>
                    </div>

                    <button className="cancel-button" onClick={handleCancel}>
                        Return Power Bank
                    </button>
                </div>
            )}

            {showPayment && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Payment Details</h2>
                        <div className="payment-details">
                            <div className="detail-row">
                                <span>Time Used:</span>
                                <span>{formatTime(elapsedTime)}</span>
                            </div>
                            <div className="detail-row">
                                <span>Rate per Second:</span>
                                <span>₹10</span>
                            </div>
                            <div className="detail-row total">
                                <span>Total Amount:</span>
                                <span>₹{elapsedTime * 10}</span>
                            </div>
                        </div>
                        <div className="modal-buttons">
                            {!isPaying ? (
                                <>
                                    <button
                                        className="modal-btn proceed-btn"
                                        onClick={handlePayment}
                                    >
                                        Pay Now
                                    </button>
                                    <button
                                        className="modal-btn cancel-btn"
                                        onClick={() => setShowPayment(false)}
                                    >
                                        Back
                                    </button>
                                </>
                            ) : (
                                <div className="processing-payment">
                                    <div className="spinner"></div>
                                    <p>Processing Payment...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showCancelConfirm && (
                <div className="return-screen">
                    <h1>Returning Power Bank</h1>
                    <div className="return-icon">🔄</div>
                    <p className="return-message">Please place the power bank back</p>
                    <p className="countdown-text">Redirecting in 10 seconds...</p>
                    <div className="loading-bar">
                        <div className="loading-progress"></div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TakeAway;