







import { useState } from 'react';
import { speak } from '../utils/voice';
import { updateServoValue, createPayment } from '../config/firebase';
import './FastCharging.css';

const FastCharging = ({ onComplete, user }) => {
    const [showModal, setShowModal] = useState(true);
    const [selectedUnits, setSelectedUnits] = useState(5);
    const [isCharging, setIsCharging] = useState(false);
    const [progress, setProgress] = useState(0);
    const [showPayment, setShowPayment] = useState(false);
    const [isPaying, setIsPaying] = useState(false);

    // Calculate voltage and amperage based on units (simulating fast charging)
    const calculateChargingParams = (units) => {
        // Base values for Level 2 fast charging
        const baseVoltage = 5;
        const baseAmperage = 2;

        // Voltage increases slightly with more units (240V - 400V range)
        const voltage = Math.min(20, baseVoltage + (units * 8));

        // Amperage increases with more units (32A - 80A range for Level 2)
        const amperage = Math.min(5, baseAmperage + (units * 2.4));

        return {
            voltage: Math.round(voltage),
            amperage: Math.round(amperage)
        };
    };

    const currentParams = calculateChargingParams(selectedUnits);

    const handleProceed = () => {
        setShowPayment(true);
        setShowModal(false);
    };

    const handlePayment = async () => {
        try {
            setIsPaying(true);
            const amount = selectedUnits * 10; // 10 rupees per unit

            // Create payment record with user email
            await createPayment({
                userId: user.uid,
                userEmail: user.email, // Include user email
                amount,
                type: 'fast-charging',
                units: selectedUnits,
                voltage: currentParams.voltage,
                amperage: currentParams.amperage
            });

            speak('Payment successful. Charging is started');
            setShowModal(false);
            setIsCharging(true);

            // Send 3 to Firebase
            await updateServoValue(3);

            // Simulate charging progress
            const totalSeconds = selectedUnits;
            let currentSecond = 0;

            const interval = setInterval(() => {
                currentSecond++;
                const progressPercent = (currentSecond / totalSeconds) * 100;
                setProgress(progressPercent);

                if (currentSecond >= totalSeconds) {
                    clearInterval(interval);
                    completeCharging();
                }
            }, 1000);
        } catch (error) {
            console.error('Error processing payment:', error);
            speak('Payment failed. Please try again.');
            alert('Payment failed. Please try again.');
        }
    };

    const completeCharging = async () => {
        // Send 4 to Firebase
        await updateServoValue(4);

        speak('Charging completed');

        setTimeout(() => {
            onComplete();
        }, 2000);
    };

    const handleCancel = () => {
        setShowModal(false);
        onComplete();
    };

    return (
        <div className="fast-charging-container">
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Select Charging Units</h2>
                        <p>Choose the number of units for fast charging</p>

                        <div className="unit-selector">
                            <button
                                className="unit-button"
                                onClick={() => setSelectedUnits(Math.max(1, selectedUnits - 1))}
                            >
                                -
                            </button>
                            <div className="unit-display">
                                <span className="unit-value">{selectedUnits}</span>
                                <span className="unit-label">units</span>
                            </div>
                            <button
                                className="unit-button"
                                onClick={() => setSelectedUnits(selectedUnits + 1)}
                            >
                                +
                            </button>
                        </div>

                        <div className="charging-specs">
                            <div className="spec-item">
                                <span className="spec-label">Voltage</span>
                                <span className="spec-value">{currentParams.voltage}V</span>
                            </div>
                            <div className="spec-divider"></div>
                            <div className="spec-item">
                                <span className="spec-label">Amperage</span>
                                <span className="spec-value">{currentParams.amperage}A</span>
                            </div>
                        </div>

                        <div className="modal-buttons">
                            <button className="modal-btn proceed-btn" onClick={handleProceed}>
                                Proceed
                            </button>
                            <button className="modal-btn cancel-btn" onClick={handleCancel}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showPayment && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Payment Details</h2>
                        <div className="payment-details">
                            <div className="detail-row">
                                <span>Units:</span>
                                <span>{selectedUnits}</span>
                            </div>
                            <div className="detail-row">
                                <span>Rate per Unit:</span>
                                <span>₹10</span>
                            </div>
                            <div className="detail-row total">
                                <span>Total Amount:</span>
                                <span>₹{selectedUnits * 10}</span>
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
                                        onClick={handleCancel}
                                    >
                                        Cancel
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

            {isCharging && (
                <div className="charging-screen">
                    <h1>Fast Charging in Progress</h1>
                    <div className="charging-animation">
                        <div className="battery">
                            <div className="battery-level" style={{ width: `${progress}%` }}></div>
                        </div>
                        <div className="lightning">⚡</div>
                    </div>
                    <div className="progress-info">
                        <div className="charging-params">
                            <div className="param-box">
                                <span className="param-label">Voltage</span>
                                <span className="param-value">{currentParams.voltage}V</span>
                            </div>
                            <div className="param-box">
                                <span className="param-label">Amperage</span>
                                <span className="param-value">{currentParams.amperage}A</span>
                            </div>
                        </div>
                        <p className="time-text">{Math.ceil((selectedUnits * (100 - progress)) / 100)}s remaining</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FastCharging;
