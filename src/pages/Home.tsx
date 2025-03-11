import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../hooks';

const Home = () => {
  const { currentUser, loading } = useAuth();
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !currentUser) {
      navigate('/login');
    } else if (!loading && currentUser) {
      // Redirect authenticated users to dashboard
      navigate('/dashboard');
    }
  }, [currentUser, loading, navigate]);

  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${
        isDarkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'
      }`}>
        Loading...
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col ${
      isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="flex-grow flex items-center justify-center p-4 mt-16">
        <div className={`max-w-md w-full rounded-lg shadow-md p-8 ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        }`}>
          <h1 className={`text-2xl font-bold text-center mb-6 ${
            isDarkMode ? 'text-gray-100' : 'text-gray-900'
          }`}>Welcome to Portfolio Builder</h1>
          <p className={`text-center ${
            isDarkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>
            You are being redirected to the dashboard...
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home; 