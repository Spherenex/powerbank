import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import './NavBar.css';

const NavBar = ({ user }) => {
    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    return (
        <nav className="navbar">
            <a href="/" className="navbar-brand">
                Charging Monitor
            </a>
            <div className="navbar-right">
                <span className="user-email">{user?.email}</span>
                <button onClick={handleLogout} className="logout-button">
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default NavBar;