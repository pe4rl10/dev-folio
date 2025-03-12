import { useEffect } from 'react';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Designs = () => {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, loading, navigate]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  // If a nested route (like /designs/crud) is active, show only the Outlet content
  const isNestedRoute = location.pathname !== '/designs';

  return (
    <div className="max-container p-6 mt-16">
      {isNestedRoute ? (
        <Outlet /> // Shows the nested component (like Crud)
      ) : (
        <>
          <h1 className="text-3xl font-bold text-gray-800 mb-6 dark:text-white">Designs</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Header Component */}
            <div className="p-4 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-100">Header Component</h3>
              <Link to="./customize">
                <p className="mt-1 cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                  Choose your own style
                </p>
              </Link>
            </div>

            {/* Navbar Component */}
            <div className="p-4 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-100">Navbar Component</h3>
              <p className="mt-1 cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                Choose your own style
              </p>
            </div>

            {/* Hero Component */}
            <div className="p-4 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-100">Hero Component</h3>
              <p className="mt-1 cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                Choose your own style
              </p>
            </div>

            {/* About Component */}
            <div className="p-4 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-100">About Component</h3>
              <p className="mt-1 cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                Choose your own style
              </p>
            </div>

            {/* Service Component */}
            <div className="p-4 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-100">Service Component</h3>
              <p className="mt-1 cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                Choose your own style
              </p>
            </div>

            {/* Product Component */}
            <div className="p-4 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-100">Product Component</h3>
              <p className="mt-1 cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                Choose your own style
              </p>
            </div>

            {/* Contact Component */}
            <div className="p-4 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-100">Contact Component</h3>
              <p className="mt-1 cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                Choose your own style
              </p>
            </div>

            {/* Footer Component */}
            <div className="p-4 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-100">Footer Component</h3>
              <p className="mt-1 cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400">
                Choose your own style
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Designs;
