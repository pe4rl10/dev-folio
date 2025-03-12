import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionContext';
import { useDesigns } from '../context/DesignContext';
import { AddDesignForm, DesignCard } from '../components';
import { Design } from '../services/designService';

const Designs = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { sections, isLoading: sectionsLoading } = useSections();
  const { designs, isLoading: designsLoading, getDesignsBySectionId } = useDesigns();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [filteredDesigns, setFilteredDesigns] = useState<Design[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, authLoading, navigate]);

  useEffect(() => {
    if (activeTab === 'all') {
      setFilteredDesigns(designs);
    } else {
      const sectionId = Number(activeTab);
      const sectionDesigns = getDesignsBySectionId(sectionId);
      setFilteredDesigns(sectionDesigns);
    }
  }, [activeTab, designs, getDesignsBySectionId]);

  const loading = authLoading || sectionsLoading || designsLoading;

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div>
      <div className="max-container p-6 mt-16 padding-x">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Designs</h1>
          <button
            type='button'
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Add New Design
          </button>
        </div>
        
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Browse and manage design templates for different sections of your portfolio.
        </p>
        
        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
          <nav className="flex flex-wrap -mb-px">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`mr-4 py-2 px-4 text-sm font-medium ${
                activeTab === 'all'
                  ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              All Designs
            </button>
            
            {sections.map(section => (
              <button
                key={section.id}
                type='button'
                onClick={() => setActiveTab(section.id.toString())}
                className={`mr-4 py-2 px-4 text-sm font-medium ${
                  activeTab === section.id.toString()
                    ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                {section.name}
              </button>
            ))}
          </nav>
        </div>
        
        {/* Design Cards */}
        {filteredDesigns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDesigns.map(design => (
              <DesignCard key={design.docId} design={design} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-gray-600 dark:text-gray-400">
              {activeTab === 'all' 
                ? 'No designs found. Click "Add New Design" to create one.' 
                : `No designs found for this section. Click "Add New Design" to create one.`}
            </p>
          </div>
        )}
      </div>
      
      {/* Add Design Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <AddDesignForm 
            onClose={() => setShowAddModal(false)} 
            selectedSectionId={activeTab !== 'all' ? Number(activeTab) : undefined}
          />
        </div>
      )}
    </div>
  );
};

export default Designs; 