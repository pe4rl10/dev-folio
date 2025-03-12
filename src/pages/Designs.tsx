import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionContext';

const Designs = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { sections, isLoading: sectionsLoading } = useSections();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, authLoading, navigate]);

  const loading = authLoading || sectionsLoading;

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div>
      <div className="max-container p-6 mt-16 padding-x">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 dark:text-white">Designs</h1>
        <p className="text-gray-600 dark:text-gray-400">Browse and select from various design templates for your portfolio.</p>
        
        {sections.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-700 mb-4 dark:text-gray-300">Available Sections</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sections.map(section => (
                <div 
                  key={section.docId}
                  className="p-4 border border-gray-200 rounded-lg bg-white shadow-sm dark:bg-gray-800 dark:border-gray-700"
                >
                  <h3 className="font-medium text-gray-800 dark:text-white">{section.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Order: {section.order} | Status: {section.active ? 'Active' : 'Inactive'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Designs; 