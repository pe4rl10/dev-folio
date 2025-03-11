import { useEffect, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import SectionCard from '../components/SectionCard';
import SectionForm from '../components/SectionForm';
import { useAuth } from '../context/AuthContext';
import { Section, createSection, getSections } from '../services/sectionService';
import AOS from 'aos';

// Extend Window interface to include AOS
declare global {
  interface Window {
    AOS: typeof AOS;
  }
}

const Sections = () => {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();
  
  const [sections, setSections] = useState<Section[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0); // Used to trigger animation refresh

  useEffect(() => {
    if (!loading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, loading, navigate]);

  // Fetch sections when component mounts
  useEffect(() => {
    const fetchSections = async () => {
      try {
        setIsLoading(true);
        const fetchedSections = await getSections();
        setSections(fetchedSections);
      } catch (err) {
        console.error('Failed to fetch sections:', err);
        setError('Failed to load sections. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSections();
  }, []);

  const handleCreateSection = async (sectionData: Omit<Section, 'id' | 'docId'>) => {
    try {
      setIsSubmitting(true);
      
      const newSection = await createSection(sectionData);
      
      setSections(prevSections => [...prevSections, newSection]);
      setIsModalOpen(false);
      // Trigger animation refresh
      setRefreshKey(prev => prev + 1);
    } catch (err) {
      console.error('Failed to create section:', err);
      setError('Failed to create section. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateSection = (docId: string, data: Partial<Omit<Section, 'id' | 'docId'>>) => {
    setSections(prevSections => 
      prevSections.map(section => 
        section.docId === docId ? { ...section, ...data } : section
      )
    );
  };

  const handleDeleteSection = (docId: string) => {
    setSections(prevSections => prevSections.filter(section => section.docId !== docId));
  };

  if (loading || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin text-blue-600 mb-4">
          <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <p className="text-lg text-gray-700 dark:text-gray-300">Loading sections...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[88vh] mt-21">
      <div className="max-container padding-x">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 sm:gap-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">
            Sections Manager
          </h1>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105"
          >
            <FiPlus className="mr-2" />
            Add New Section
          </button>
        </div>
        
        <p className="mb-8 text-gray-600 dark:text-gray-400">
          Manage the different sections of your portfolio here.
        </p>
        
        {error && (
          <div 
            className="p-4 mb-6 rounded-md bg-red-50 text-red-800 dark:bg-red-900 dark:text-red-200"
            data-aos="fade-in"
            data-aos-duration="600"
          >
            {error}
          </div>
        )}
        
        {sections.length === 0 ? (
          <div 
            className="p-8 text-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
            data-aos="fade-up"
            data-aos-duration="800"
          >
            <p className="text-lg mb-4">No sections found</p>
            <p>Click the "Add New Section" button to create your first section.</p>
          </div>
        ) : (
          <div key={refreshKey} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {sections.map((section, index) => (
              <SectionCard
                key={section.docId}
                section={section}
                onDelete={handleDeleteSection}
                onUpdate={handleUpdateSection}
                animationDelay={index * 100} // Staggered animation
                existingSections={sections}
              />
            ))}
          </div>
        )}
      </div>
      
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Section"
      >
        <SectionForm
          onSubmit={handleCreateSection}
          onCancel={() => setIsModalOpen(false)}
          isSubmitting={isSubmitting}
          existingSections={sections}
        />
      </Modal>
    </div>
  );
};

export default Sections; 