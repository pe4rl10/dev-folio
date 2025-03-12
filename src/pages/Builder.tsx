import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionContext';
import { Section } from '../services/sectionService';

const Builder = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { sections, isLoading: sectionsLoading } = useSections();
  const navigate = useNavigate();
  const [activeSections, setActiveSections] = useState<Section[]>([]);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, authLoading, navigate]);

  // Filter active sections and sort by order
  useEffect(() => {
    const filtered = sections
      .filter(section => section.active)
      .sort((a, b) => a.order - b.order);
    
    setActiveSections(filtered);
  }, [sections]);

  const loading = authLoading || sectionsLoading;

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div>
      <div className="max-container p-6 mt-16 padding-x">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 dark:text-white">Portfolio Builder</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">Build and customize your portfolio with our interactive builder.</p>
        
        {activeSections.length === 0 ? (
          <div className="p-8 text-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
            <p className="text-lg mb-4">No active sections found</p>
            <p>Go to the Sections page to create and activate sections for your portfolio.</p>
            <button 
              onClick={() => navigate('/sections')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
            >
              Go to Sections
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Active Sections</h2>
            
            <div className="space-y-6">
              {activeSections.map(section => (
                <div 
                  key={section.docId}
                  className="p-6 border border-gray-200 rounded-lg bg-white shadow-md dark:bg-gray-800 dark:border-gray-700"
                >
                  <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-2">{section.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Order: {section.order}
                  </p>
                  <div className="p-4 border border-dashed border-gray-300 rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600 text-center">
                    <p className="text-gray-500 dark:text-gray-400">Content for {section.name} section will be built here</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Builder; 






