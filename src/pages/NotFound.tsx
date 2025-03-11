import { Link } from 'react-router-dom';
import { useTheme } from '../hooks';

const NotFound = () => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  return (
    <div className={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 ${
      isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="max-w-md w-full text-center">
        <h1 className={`text-9xl font-bold ${
          isDarkMode ? 'text-gray-600' : 'text-gray-200'
        }`}>404</h1>
        <h2 className={`mt-2 text-3xl font-extrabold ${
          isDarkMode ? 'text-gray-100' : 'text-gray-900'
        }`}>Page not found</h2>
        <p className={`mt-2 text-sm ${
          isDarkMode ? 'text-gray-400' : 'text-gray-600'
        }`}>
          Sorry, we couldn't find the page you're looking for.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="text-base font-medium text-indigo-600 hover:text-indigo-500"
          >
            Go back home<span aria-hidden="true"> &rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound; 