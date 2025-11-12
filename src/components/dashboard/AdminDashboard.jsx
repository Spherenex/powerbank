import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { getAllPayments, getPowerBankData, database } from '../../config/firebase';
import { ref, onValue } from 'firebase/database';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';
import './AdminDashboard.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const AdminDashboard = () => {
    const [allPayments, setAllPayments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [revenueByType, setRevenueByType] = useState({
        'fast-charging': 0,
        'take-away': 0
    });
    const [powerBankData, setPowerBankData] = useState({
        Current: 0,
        Voltage: 0,
        history: []
    });
    const [chartData, setChartData] = useState({
        labels: [],
        datasets: []
    });

    useEffect(() => {
        fetchPayments();

        // Set up real-time listener for power bank data
        const powerBankRef = ref(database, 'Power_bank');
        const unsubscribe = onValue(powerBankRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                setPowerBankData(prevData => ({
                    ...prevData,
                    Current: data.Current || 0,
                    Voltage: data.Voltage || 0,
                    history: [...(prevData.history || []), {
                        time: new Date().toLocaleTimeString(),
                        Current: data.Current || 0,
                        Voltage: data.Voltage || 0
                    }].slice(-20) // Keep last 20 readings
                }));
            }
        });

        return () => unsubscribe();
    }, []);

    const fetchPayments = async () => {
        try {
            const payments = await getAllPayments();
            setAllPayments(payments);

            // Calculate totals
            const total = payments.reduce((sum, payment) => sum + payment.amount, 0);
            setTotalRevenue(total);

            // Calculate revenue by type
            const byType = payments.reduce((acc, payment) => {
                acc[payment.type] = (acc[payment.type] || 0) + payment.amount;
                return acc;
            }, {});
            setRevenueByType(byType);
        } catch (error) {
            console.error('Error fetching payments:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchUsers = async () => {
        // Implement Firebase fetching logic
        // setUsers(data from firebase);
    };

    const fetchTransactions = async () => {
        // Implement Firebase fetching logic
        // setTransactions(data from firebase);
    };

    const fetchSolarData = async () => {
        // Implement Firebase fetching logic
        // setSolarData(data from firebase);
    };

    useEffect(() => {
        // Update chart data whenever powerBankData changes
        const newChartData = {
            labels: powerBankData.history.map(item => item.time),
            datasets: [
                {
                    label: 'Current (A)',
                    data: powerBankData.history.map(item => item.Current),
                    borderColor: 'rgb(75, 192, 192)',
                    tension: 0.1
                },
                {
                    label: 'Voltage (V)',
                    data: powerBankData.history.map(item => item.Voltage),
                    borderColor: 'rgb(255, 99, 132)',
                    tension: 0.1
                }
            ]
        };
        setChartData(newChartData);
    }, [powerBankData]);

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Power Bank Monitoring',
            },
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        return new Date(timestamp).toLocaleString();
    };

    return (
        <div className="admin-dashboard">
            <div className="dashboard-header">
                <h2>Admin Dashboard</h2>
            </div>

            <section className="dashboard-stats">
                <div className="stat-card">
                    <h3>Total Revenue</h3>
                    <p className="stat-value">₹{totalRevenue}</p>
                </div>
                <div className="stat-card">
                    <h3>Fast Charging Revenue</h3>
                    <p className="stat-value">₹{revenueByType['fast-charging'] || 0}</p>
                </div>
                <div className="stat-card">
                    <h3>Take Away Revenue</h3>
                    <p className="stat-value">₹{revenueByType['take-away'] || 0}</p>
                </div>
            </section>

            <section className="power-bank-stats">
                <div className="stat-card current">
                    <h3>Current</h3>
                    <p className="stat-value">{powerBankData.Current.toFixed(2)} A</p>
                </div>
                <div className="stat-card voltage">
                    <h3>Voltage</h3>
                    <p className="stat-value">{powerBankData.Voltage.toFixed(2)} V</p>
                </div>
            </section>

            <section className="chart-section">
                <h3>Power Bank Monitoring</h3>
                <div className="chart-container">
                    <Line data={chartData} options={chartOptions} />
                </div>
            </section>

            <section className="transactions-section">
                <h3>Payment History</h3>
                {isLoading ? (
                    <div className="loading">Loading payment history...</div>
                ) : (
                    <table className="transactions-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>User Email</th>
                                <th>Type</th>
                                <th>Details</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allPayments.map(payment => (
                                <tr key={payment.id}>
                                    <td>{formatDate(payment.timestamp)}</td>
                                    <td>{payment.userEmail || payment.userId}</td>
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
                )}
            </section>
        </div>
    );
};

export default AdminDashboard;