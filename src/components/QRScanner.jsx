import { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeScanType } from 'html5-qrcode';
import { speak, speakAsync, cancelSpeech } from '../utils/voice';
import './QRScanner.css';

const QRScanner = ({ onScanSuccess }) => {
    const html5QrCode = useRef(null);
    const [isScanning, setIsScanning] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const hasScanned = useRef(false);

    const handleQrCodeSuccess = useCallback(async (decodedText) => {
        console.log('QR Code detected:', decodedText);

        if (!isScanning || !isInitialized || hasScanned.current) {
            return;
        }

        try {
            // Mark as scanned and update state
            hasScanned.current = true;
            setIsScanning(false);

            // Stop the scanner first
            if (html5QrCode.current) {
                try {
                    await html5QrCode.current.stop();
                } catch (stopError) {
                    console.warn('Non-critical stop error:', stopError);
                    // Continue with the process even if stop fails
                }
            }

            // Play success sound and navigate
            let speechPromise = speakAsync('Login successful').catch(error => {
                console.warn('Speech error:', error);
            });

            // Trigger navigation immediately without waiting for speech
            onScanSuccess(decodedText);

            // Optionally wait for speech to complete (but navigation already happened)
            try {
                await speechPromise;
            } catch (error) {
                // Already handled in the catch above
            }
        } catch (error) {
            console.error('Error during scan success handling:', error);
            hasScanned.current = false;
            setIsScanning(true);
            try {
                await speakAsync('Error processing QR code');
            } catch (speechError) {
                console.warn('Speech error:', speechError);
            }
        }
    }, [isScanning, isInitialized, onScanSuccess]);

    const handleQrCodeError = useCallback((error) => {
        // Only handle errors if we're still scanning and haven't successfully scanned yet
        if (isScanning && !hasScanned.current) {
            // Only log "NotFoundException" errors in debug
            if (error.includes('NotFoundException')) {
                console.debug('QR Scanner still searching...');
            } else {
                console.warn('QR Scanner error:', error);
            }
        }
    }, [isScanning]);

    useEffect(() => {
        let mounted = true;

        const cleanupScanner = async () => {
            try {
                // Cancel any ongoing speech
                cancelSpeech();
            } catch (error) {
                console.warn('Error canceling speech:', error);
            }

            // Clean up scanner instance
            if (html5QrCode.current) {
                const element = document.getElementById('qr-reader');

                try {
                    // Only attempt to stop if we're in a scanning state
                    if (isInitialized && isScanning) {
                        await html5QrCode.current.stop();
                    }
                } catch (error) {
                    console.warn('Non-critical stop error during cleanup:', error);
                }

                // Clear the instance and DOM
                html5QrCode.current = null;
                if (element) {
                    element.innerHTML = '';
                }

                // Reset states if component is still mounted
                if (mounted) {
                    setIsInitialized(false);
                    setIsScanning(false);
                    hasScanned.current = false;
                }
            }
        };

        const initializeScanner = async () => {
            // Clean up any existing scanner first
            await cleanupScanner();

            if (!mounted) return;

            try {
                const container = document.getElementById('qr-reader');
                if (!container) return;

                // Create new scanner instance
                html5QrCode.current = new Html5Qrcode('qr-reader');

                // Start scanning
                await html5QrCode.current.start(
                    { facingMode: "environment" },
                    {
                        fps: 10,
                        qrbox: { width: 250, height: 250 },
                        aspectRatio: 1.0,
                        experimentalFeatures: {
                            useBarCodeDetectorIfSupported: true
                        },
                        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA]
                    },
                    handleQrCodeSuccess,
                    handleQrCodeError
                );

                // Update states if component is still mounted
                if (mounted) {
                    setIsInitialized(true);
                    setIsScanning(true);
                    hasScanned.current = false;
                }
            } catch (error) {
                console.error('Error initializing scanner:', error);
                if (mounted) {
                    setIsScanning(false);
                    setIsInitialized(false);
                    hasScanned.current = false;
                }
                await cleanupScanner();
            }
        };

        initializeScanner();

        // Cleanup when component unmounts
        return () => {
            mounted = false;
            cleanupScanner().catch(error => {
                console.warn('Cleanup error during unmount:', error);
            });
        };
    }, [handleQrCodeSuccess, handleQrCodeError]);

    return (
        <div className="qr-scanner-container">
            <div className="qr-scanner-header">
                <h1>Charging Monitoring System</h1>
                <p>Scan QR Code to Continue</p>
            </div>
            <div id="qr-reader" style={{ width: '100%', maxWidth: '500px', margin: '0 auto' }}></div>
            <div className="qr-scanner-footer">
                <p>Please position the QR code within the scanning area</p>
                {!isScanning && <p>Processing...</p>}
            </div>
        </div>
    );
};

export default QRScanner;