import { speak } from '../utils/voice';
import './Home.css';

const Home = ({ onFastChargingSelect, onTakeAwaySelect, userName }) => {
    const handleFastCharging = () => {
        speak('Fast charging is selected');
        onFastChargingSelect();
    };

    const handleTakeAway = () => {
        speak('Take away has been selected. Please take the power bank.');
        onTakeAwaySelect();
    };

    return (
        <div className="home-container">
            <div className="home-content">
                <h1>Charging Station</h1>
                <p className="subtitle">Please select an option</p>

                <div className="button-group">
                    <button
                        className="action-button fast-charging"
                        onClick={handleFastCharging}
                    >
                        <div className="button-icon">⚡</div>
                        <div className="button-text">Fast Charging</div>
                    </button>

                    <button
                        className="action-button take-away"
                        onClick={handleTakeAway}
                    >
                        <div className="button-icon">📦</div>
                        <div className="button-text">Take Away</div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Home;