import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Builder = () => {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, loading, navigate]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div>
      <div className="max-container p-6 mt-16 padding-x">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 dark:text-white">Portfolio Builder</h1>
        <p className="text-gray-600 dark:text-gray-400">Build and customize your portfolio with our interactive builder.</p>
      </div>
    </div>
  );
};

export default Builder; 