import { DragDropContext, Draggable, Droppable, DropResult } from '@hello-pangea/dnd';
import { useEffect, useState } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import { MdReorder } from 'react-icons/md';
import { RiDragMove2Fill } from 'react-icons/ri';
import { useNavigate } from 'react-router-dom';
import { Loading, Modal, SectionCard, SectionForm } from '../components';
import { useAuth, useSections } from '../context';
import { Section } from '../types';

const Sections = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { 
    sections, 
    isLoading: sectionsLoading, 
    error: sectionsError, 
    addSection,
    updateSectionById,
    deleteSectionById,
    reorderSections
  } = useSections();
  const navigate = useNavigate();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); // Used to trigger animation refresh
  const [isDragging, setIsDragging] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  
  // Track original and modified sections for batched updates
  const [originalSections, setOriginalSections] = useState<Section[]>([]);
  const [modifiedSections, setModifiedSections] = useState<Section[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, authLoading, navigate]);
  
  // Store the original sections when they load
  useEffect(() => {
    if (sections.length > 0) {
      setOriginalSections([...sections]);
      setModifiedSections([...sections]);
    }
  }, [sections]);

  const handleCreateSection = async (sectionData: Omit<Section, 'id'>) => {
    try {
      setIsSubmitting(true);
      
      await addSection(sectionData);
      
      setIsModalOpen(false);
      // Trigger animation refresh
      setRefreshKey(prev => prev + 1);
    } catch (err) {
      console.error('Failed to create section:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateSection = (id: number, data: Partial<Omit<Section, 'id'>>) => {
    updateSectionById(id, data);
  };

  const handleDeleteSection = async (id: number) => {
    try {
      await deleteSectionById(id);
      
      // After successful deletion, update the order of remaining sections
      const remainingSections = modifiedSections
        .filter(section => section.id !== id)
        .sort((a, b) => a.order - b.order)
        .map((section, index) => ({
          ...section,
          order: index + 1
        }));
      
      // Update the orders in the backend
      if (remainingSections.length > 0) {
        await reorderSections(remainingSections);
      }
      
      // Update local state
      setModifiedSections(remainingSections);
      setOriginalSections(remainingSections);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to delete section or reorder:', error);
    }
  };

  const handleDragEnd = (result: DropResult) => {
    setIsDragging(false);
    
    const { destination, source } = result;
    
    // If dropped outside droppable area or at the same position
    if (!destination || 
        (destination.droppableId === source.droppableId && 
         destination.index === source.index)) {
      return;
    }
    
    // Reorder sections in local state only
    const reorderedSections = [...modifiedSections].sort((a, b) => a.order - b.order);
    const [removed] = reorderedSections.splice(source.index, 1);
    reorderedSections.splice(destination.index, 0, removed);
    
    // Update orders locally without API call
    const updatedSections = reorderedSections.map((section, index) => ({
      ...section,
      order: index + 1
    }));
    
    setModifiedSections(updatedSections);
    setHasChanges(true);
  };
  
  const handleSaveReordering = async () => {
    if (!hasChanges) return;
    
    try {
      setIsReordering(true);
      
      // Now make the API call to update all sections at once
      await reorderSections(modifiedSections);
      
      // Reset change tracking
      setOriginalSections([...modifiedSections]);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to reorder sections:', error);
      // Revert to original order on error
      setModifiedSections([...originalSections]);
    } finally {
      setIsReordering(false);
    }
  };
  
  const handleCancelReordering = () => {
    // Restore original order
    setModifiedSections([...originalSections]);
    setHasChanges(false);
  };

  const handleDragStart = () => {
    setIsDragging(true);
  };

  if (authLoading || sectionsLoading) {
    return <Loading message="Loading sections..." />;
  }

  return (
    <>
      <title>Sections - Portfolio Builder</title>
      <meta name="description" content="Sections is a place where you can manage different sections of your portfolio" />
      <div className="max-h-[91vh] mt-14 overflow-y-auto">
        <div className="max-container padding-x pt-8 pb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4 sm:gap-0">
            <h1 className="text-2xl sm:text-3xl font-montserrat font-bold text-gray-800 dark:text-white">
              Sections Manager
            </h1>
            <div className="flex gap-2">
              {hasChanges && (
                <>
                  <button
                    type="button"
                    onClick={handleSaveReordering}
                    disabled={isReordering}
                    className="fixed bottom-3 right-35 z-50 flex items-center px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 font-proxima-nova text-lg text-white rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105 disabled:opacity-70 disabled:hover:scale-100"
                  >
                    {isReordering ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <MdReorder className="mr-2" />
                        Save Order
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelReordering}
                    disabled={isReordering}
                    className="absolute bottom-3 right-4 z-50 flex items-center px-4 py-2 bg-gray-500 hover:bg-gray-600 font-proxima-nova text-lg text-white rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105 disabled:opacity-70 disabled:hover:scale-100"
                  >
                    <FiX className="mr-2" />
                    Cancel
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 font-proxima-nova text-lg text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105"
              >
                <FiPlus className="mr-2" />
                Add New Section
              </button>
            </div>
          </div>
          
          <p className="mb-8 font-proxima-nova text-lg text-gray-600 dark:text-gray-400">
            Manage the different sections of your portfolio here.
            {modifiedSections.length > 0 && " Drag and drop sections to reorder them."}
            {hasChanges && " Click 'Save Order' to apply your changes."}
          </p>
          
          {sectionsError && (
            <div 
              className="p-4 mb-6 rounded-md bg-red-50 text-red-800 dark:bg-red-900 dark:text-red-200"
            >
              {sectionsError}
            </div>
          )}
          
          {modifiedSections.length === 0 ? (
            <div 
              className="p-8 font-proxima-nova text-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
            >
              <p className="text-lg mb-4">No sections found</p>
              <p>Click the "Add New Section" button to create your first section.</p>
            </div>
          ) : (
            <DragDropContext 
              onDragEnd={handleDragEnd}
              onDragStart={handleDragStart}
            >
              <Droppable droppableId="sections">
                {(provided, snapshot) => (
                  <div 
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    key={refreshKey} 
                    className={`grid grid-cols-1 gap-4 sm:gap-6 p-2 rounded-lg transition-colors duration-150 ${
                      snapshot.isDraggingOver ? 'bg-blue-50 dark:bg-gray-700/30' : ''
                    }`}
                  >
                    {modifiedSections
                      .sort((a, b) => a.order - b.order)
                      .map((section, index) => (
                        <Draggable 
                          key={`section-${section.id}`} 
                          draggableId={`section-${section.id}`} 
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`relative ${snapshot.isDragging ? 'z-50' : ''}`}
                            >
                              <div className={`relative card-hover rounded-lg ${snapshot.isDragging && 'ring-2 ring-blue-500 dark:ring-blue-400'}`}>
                                <div 
                                  {...provided.dragHandleProps}
                                  className="absolute top-0 h-full w-12 flex items-center justify-center rounded-l-lg cursor-grab active:cursor-grabbing bg-gradient-to-b from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 border-r border-gray-200 dark:border-gray-600"
                                  title="Drag to reorder"
                                >
                                  <RiDragMove2Fill size={22} className="text-gray-500 dark:text-gray-400 transition-transform duration-200 group-hover:scale-110" />
                                </div>
                                <div className="pl-12">
                                  <SectionCard
                                    section={section}
                                    onDelete={handleDeleteSection}
                                    onUpdate={handleUpdateSection}
                                    animationDelay={isDragging ? 0 : index * 100} // No animation delay during dragging
                                    existingSections={modifiedSections}
                                    isDragging={snapshot.isDragging}
                                  />
                                </div>

                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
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
    </>
  );
};

export default Sections; 