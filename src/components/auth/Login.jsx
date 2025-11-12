import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, isAdmin, ADMIN_CREDENTIALS } from '../../config/firebase';
import './Auth.css';

const Login = ({ onLogin, userType }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (userType === 'Admin') {
            // Check if credentials match admin
            if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
                // For admin, create a mock user object without Firebase authentication
                const mockAdminUser = {
                    email: ADMIN_CREDENTIALS.email,
                    uid: 'admin-user',
                    isAdmin: true
                };
                onLogin({ user: mockAdminUser, userType: 'admin' });
            } else {
                setError('Invalid admin credentials');
            }
        } else {
            // Regular user login
            try {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                if (isAdmin(email)) {
                    setError('This is an admin account. Please use admin login.');
                    return;
                }
                onLogin({ user: userCredential.user, userType: 'user' });
            } catch (error) {
                setError('Invalid email or password');
            }
        }
    };

    return (
        <div className="auth-container">
            <h2>{userType} Login</h2>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <button type="submit">Login</button>
            </form>
        </div>
    );
};

export default Login;