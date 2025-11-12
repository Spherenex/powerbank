import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import UserDashboard from './components/dashboard/UserDashboard';
import AdminDashboard from './components/dashboard/AdminDashboard';
import NavBar from './components/NavBar';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        if (user.email === "admin@powerbank.com") {
          setUserType('admin');
        } else {
          setUserType('user');
        }
      } else {
        setUser(null);
        setUserType(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const checkUserType = async (uid) => {
    const currentUser = auth.currentUser;
    if (currentUser && currentUser.email === "admin@powerbank.com") {
      return 'admin';
    }
    return 'user';
  };

  const handleLogin = ({ user, userType }) => {
    setUser(user);
    setUserType(userType);
  };

  const handleRegister = ({ user, userType }) => {
    setUser(user);
    setUserType(userType);
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setUser(null);
      setUserType(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <div className="app">
        {user && <NavBar user={user} onLogout={handleLogout} />}
        <div className={user ? 'main-content' : ''}>
          <Routes>
            <Route path="/" element={
              !user ? (
                <div className="auth-wrapper">
                  <div className="auth-options">
                    <h1>Welcome to Charging Monitor</h1>
                    <div className="auth-buttons">
                      <Login onLogin={handleLogin} userType="User" />
                      <Register onRegister={handleRegister} userType="User" />
                    </div>
                    <div className="admin-auth-buttons">
                      <Login onLogin={handleLogin} userType="Admin" />
                    </div>
                  </div>
                </div>
              ) : (
                <Navigate to={userType === 'admin' ? '/admin' : '/dashboard'} />
              )
            } />
            <Route path="/dashboard" element={
              user && userType === 'user' ? (
                <UserDashboard user={user} />
              ) : (
                <Navigate to="/" />
              )
            } />
            <Route path="/admin" element={
              user && userType === 'admin' ? (
                <AdminDashboard user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" />
              )
            } />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;