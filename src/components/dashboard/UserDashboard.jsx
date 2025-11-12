// import { useState, useEffect, useCallback } from 'react';
// import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
// import { getUserPayments } from '../../config/firebase';
// import { speak, cancelSpeech } from '../../utils/voice';
// import QRScanner from '../QRScanner';
// import FastCharging from '../FastCharging';
// import TakeAway from '../TakeAway';
// import './UserDashboard.css';

// const libraries = ['places'];
// const mapContainerStyle = { width: '100%', height: '400px' };
// const defaultCenter = { lat: 12.9716, lng: 77.5946 };

// const UserDashboard = ({ user }) => {
//     const [currentLocation, setCurrentLocation] = useState(defaultCenter);
//     const [selectedStation, setSelectedStation] = useState(null);
//     const [currentScreen, setCurrentScreen] = useState('map');
//     const [paymentHistory, setPaymentHistory] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [map, setMap] = useState(null);

//     const { isLoaded, loadError } = useJsApiLoader({
//         googleMapsApiKey: "AIzaSyCseX7e7t3cWnc5wq5NRkZtWtcnyG0QKD4",
//         libraries,
//     });

//     // Mock charging stations - replace with real data from Firebase
//     const chargingStations = [
//         { id: 1, lat: 12.9716, lng: 77.5946, name: "Station 1" },
//         { id: 2, lat: 12.9796, lng: 77.5907, name: "Station 2" },
//     ];

//     useEffect(() => {
//         // Get user's current location
//         navigator.geolocation.getCurrentPosition(
//             (position) => {
//                 setCurrentLocation({
//                     lat: position.coords.latitude,
//                     lng: position.coords.longitude
//                 });
//             },
//             (error) => {
//                 console.error(error);
//                 // Keep default location if geolocation fails
//             }
//         );

//         // Fetch payment history
//         const fetchPaymentHistory = async () => {
//             try {
//                 const payments = await getUserPayments(user.uid);
//                 setPaymentHistory(payments);
//             } catch (error) {
//                 console.error('Error fetching payment history:', error);
//             } finally {
//                 setIsLoading(false);
//             }
//         };

//         fetchPaymentHistory();

//         // Cleanup
//         return () => {
//             cancelSpeech(); // Cancel any ongoing speech
//             if (map) {
//                 // Clean up map instance if needed
//                 setMap(null);
//             }
//         };
//     }, [user.uid]);

//     const handleStationSelect = useCallback((station) => {
//         console.log('Station selected:', station);
//         setSelectedStation(station);
//         setCurrentScreen('qr-scanner');
//         speak('Please scan the QR code to proceed');
//     }, []);

//     const onMapLoad = useCallback((map) => {
//         setMap(map);
//     }, []);

//     const renderMap = () => {
//         if (loadError) {
//             return <div className="map-error">Error loading maps</div>;
//         }

//         if (!isLoaded) {
//             return <div className="map-loading">Loading Maps...</div>;
//         }

//         return (
//             <div className="map-container">
//                 <GoogleMap
//                     mapContainerStyle={mapContainerStyle}
//                     center={currentLocation}
//                     zoom={14}
//                     onLoad={onMapLoad}
//                     options={{
//                         clickableIcons: false,
//                         fullscreenControl: false,
//                         gestureHandling: 'cooperative'
//                     }}
//                 >
//                     {chargingStations.map(station => (
//                         <Marker
//                             key={station.id}
//                             position={{ lat: station.lat, lng: station.lng }}
//                             onClick={() => handleStationSelect(station)}
//                             options={{
//                                 clickable: true,
//                                 cursor: 'pointer'
//                             }}
//                         />
//                     ))}
//                 </GoogleMap>
//                 <div className="map-instructions">
//                     Click on a marker to select a charging station
//                 </div>
//             </div>
//         );
//     };

//     const renderContent = () => {
//         switch (currentScreen) {
//             case 'map':
//                 return renderMap();
//             case 'qr-scanner':
//                 return <QRScanner onScanSuccess={(decodedText) => {
//                     console.log('QR code scanned:', decodedText);
//                     setCurrentScreen('mode-selection');
//                 }} />;
//             case 'mode-selection':
//                 return (
//                     <div className="mode-selection">
//                         <h3>Select Charging Mode</h3>
//                         <div className="mode-buttons">
//                             <button onClick={() => setCurrentScreen('fast-charging')}>
//                                 Fast Charging
//                             </button>
//                             <button onClick={() => setCurrentScreen('take-away')}>
//                                 Take Away
//                             </button>
//                         </div>
//                     </div>
//                 );
//             case 'fast-charging':
//                 return (
//                     <FastCharging
//                         user={user}
//                         onComplete={() => setCurrentScreen('map')}
//                     />
//                 );
//             case 'take-away':
//                 return (
//                     <TakeAway
//                         user={user}
//                         onLogout={() => setCurrentScreen('map')}
//                         initialTime={0}
//                     />
//                 );
//             default:
//                 return null;
//         }
//     };

//     const formatDate = (timestamp) => {
//         if (!timestamp) return '';
//         return new Date(timestamp).toLocaleString();
//     };

//     return (
//         <div className="user-dashboard">
//             <div className="dashboard-header">
//                 <h2>Welcome, {user.email}</h2>
//             </div>

//             <div className="dashboard-content">
//                 {renderContent()}

//                 <div className="payment-history">
//                     <h2>Payment History</h2>
//                     {isLoading ? (
//                         <div className="loading">Loading payment history...</div>
//                     ) : paymentHistory.length > 0 ? (
//                         <table className="payment-table">
//                             <thead>
//                                 <tr>
//                                     <th>Date</th>
//                                     <th>Type</th>
//                                     <th>Details</th>
//                                     <th>Amount</th>
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {paymentHistory.map(payment => (
//                                     <tr key={payment.id}>
//                                         <td>{formatDate(payment.timestamp)}</td>
//                                         <td>
//                                             <span className={`payment-type ${payment.type}`}>
//                                                 {payment.type === 'fast-charging' ? 'Fast Charging' : 'Take Away'}
//                                             </span>
//                                         </td>
//                                         <td>
//                                             {payment.type === 'fast-charging'
//                                                 ? `${payment.units} units, ${payment.voltage}V, ${payment.amperage}A`
//                                                 : `${Math.floor(payment.duration / 60)} minutes`}
//                                         </td>
//                                         <td className="payment-amount">₹{payment.amount}</td>
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>
//                     ) : (
//                         <div className="empty-history">
//                             No payment history available
//                         </div>
//                     )}
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default UserDashboard;







import { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { getUserPayments } from '../../config/firebase';
import { speak, cancelSpeech } from '../../utils/voice';
import QRScanner from '../QRScanner';
import FastCharging from '../FastCharging';
import TakeAway from '../TakeAway';
import './UserDashboard.css';

const libraries = ['places'];
const mapContainerStyle = { width: '100%', height: '400px' };
const defaultCenter = { lat: 12.9716, lng: 77.5946 };

const UserDashboard = ({ user }) => {
    const [currentLocation, setCurrentLocation] = useState(defaultCenter);
    const [selectedStation, setSelectedStation] = useState(null);
    const [currentScreen, setCurrentScreen] = useState('map');
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [map, setMap] = useState(null);
    const [chargingStations, setChargingStations] = useState([]);

    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: "AIzaSyCseX7e7t3cWnc5wq5NRkZtWtcnyG0QKD4",
        libraries,
    });

    useEffect(() => {
        // Get user's current location
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                setCurrentLocation(userLocation);

                // Set charging stations at current location with slight offsets
                setChargingStations([
                    { id: 1, lat: userLocation.lat, lng: userLocation.lng, name: "Station 1" },
                    { id: 2, lat: userLocation.lat + 0.0005, lng: userLocation.lng + 0.0005, name: "Station 2" },
                ]);
            },
            (error) => {
                console.error(error);
                // Keep default location if geolocation fails
                setChargingStations([
                    { id: 1, lat: defaultCenter.lat, lng: defaultCenter.lng, name: "Station 1" },
                    { id: 2, lat: defaultCenter.lat + 0.0005, lng: defaultCenter.lng + 0.0005, name: "Station 2" },
                ]);
            }
        );

        // Fetch payment history
        const fetchPaymentHistory = async () => {
            try {
                const payments = await getUserPayments(user.uid);
                setPaymentHistory(payments);
            } catch (error) {
                console.error('Error fetching payment history:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPaymentHistory();

        // Cleanup
        return () => {
            cancelSpeech(); // Cancel any ongoing speech
            if (map) {
                // Clean up map instance if needed
                setMap(null);
            }
        };
    }, [user.uid]);

    const handleStationSelect = useCallback((station) => {
        console.log('Station selected:', station);
        setSelectedStation(station);
        setCurrentScreen('qr-scanner');
        speak('Please scan the QR code to proceed');
    }, []);

    const onMapLoad = useCallback((map) => {
        setMap(map);
    }, []);

    const renderMap = () => {
        if (loadError) {
            return <div className="map-error">Error loading maps</div>;
        }

        if (!isLoaded) {
            return <div className="map-loading">Loading Maps...</div>;
        }

        return (
            <div className="map-container">
                <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={currentLocation}
                    zoom={14}
                    onLoad={onMapLoad}
                    options={{
                        clickableIcons: false,
                        fullscreenControl: false,
                        gestureHandling: 'cooperative'
                    }}
                >
                    {chargingStations.map(station => (
                        <Marker
                            key={station.id}
                            position={{ lat: station.lat, lng: station.lng }}
                            onClick={() => handleStationSelect(station)}
                            options={{
                                clickable: true,
                                cursor: 'pointer'
                            }}
                        />
                    ))}
                </GoogleMap>
                <div className="map-instructions">
                    Click on a marker to select a charging station
                </div>
            </div>
        );
    };

    const renderContent = () => {
        switch (currentScreen) {
            case 'map':
                return renderMap();
            case 'qr-scanner':
                return <QRScanner onScanSuccess={(decodedText) => {
                    console.log('QR code scanned:', decodedText);
                    setCurrentScreen('mode-selection');
                }} />;
            case 'mode-selection':
                return (
                    <div className="mode-selection">
                        <h3>Select Charging Mode</h3>
                        <div className="mode-buttons">
                            <button onClick={() => setCurrentScreen('fast-charging')}>
                                Fast Charging
                            </button>
                            <button onClick={() => setCurrentScreen('take-away')}>
                                Take Away
                            </button>
                        </div>
                    </div>
                );
            case 'fast-charging':
                return (
                    <FastCharging
                        user={user}
                        onComplete={() => setCurrentScreen('map')}
                    />
                );
            case 'take-away':
                return (
                    <TakeAway
                        user={user}
                        onLogout={() => setCurrentScreen('map')}
                        initialTime={0}
                    />
                );
            default:
                return null;
        }
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        return new Date(timestamp).toLocaleString();
    };

    return (
        <div className="user-dashboard">
            <div className="dashboard-header">
                <h2>Welcome, {user.email}</h2>
            </div>

            <div className="dashboard-content">
                {renderContent()}

                <div className="payment-history">
                    <h2>Payment History</h2>
                    {isLoading ? (
                        <div className="loading">Loading payment history...</div>
                    ) : paymentHistory.length > 0 ? (
                        <table className="payment-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Details</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paymentHistory.map(payment => (
                                    <tr key={payment.id}>
                                        <td>{formatDate(payment.timestamp)}</td>
                                        <td>
                                            <span className={`payment-type ${payment.type}`}>
                                                {payment.type === 'fast-charging' ? 'Fast Charging' : 'Take Away'}
                                            </span>
                                        </td>
                                        <td>
                                            {payment.type === 'fast-charging'
                                                ? `${payment.units} units, ${payment.voltage}V, ${payment.amperage}A`
                                                : `${Math.floor(payment.duration / 60)} minutes`}
                                        </td>
                                        <td className="payment-amount">₹{payment.amount}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="empty-history">
                            No payment history available
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;