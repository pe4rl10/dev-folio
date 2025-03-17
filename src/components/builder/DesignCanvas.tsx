import { useNavigate } from 'react-router-dom';
import { Section, Design } from '../../types';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { FaGripVertical } from 'react-icons/fa';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDesigns } from '../../context/DesignContext';
import { saveCanvasDesigns, getCanvasDesigns } from '../../services/canvasService';

interface DesignCanvasProps {
  activeSections: Section[];
  canvasDesigns: { [key: string]: Design[] };
  removeDesignFromCanvas: (sectionName: string, index: number) => void;
  setCanvasDesigns: (designs: { [key: string]: Design[] }) => void;
}

const DesignCanvas = ({ 
  activeSections, 
  canvasDesigns, 
  removeDesignFromCanvas,
  setCanvasDesigns 
}: DesignCanvasProps) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { designs } = useDesigns();
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  useEffect(() => {
    const loadSavedDesigns = async () => {
      if (!currentUser) return;
      
      try {
        const savedDesigns = await getCanvasDesigns(currentUser.id, designs);
        if (savedDesigns) {
          setCanvasDesigns(savedDesigns);
        }
      } catch (error) {
        console.error('Error loading saved designs:', error);
      }
    };

    loadSavedDesigns();
  }, [currentUser, designs, setCanvasDesigns]);

  const handleSave = async () => {
    if (!currentUser || isSaving) return;

    setIsSaving(true);
    setSaveStatus('saving');

    try {
      await saveCanvasDesigns(currentUser.id, canvasDesigns);
      setSaveStatus('saved');
      
      // Reset status after 3 seconds
      setTimeout(() => {
        setSaveStatus('idle');
      }, 3000);
    } catch (error) {
      console.error('Error saving canvas:', error);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent dark:bg-gray-900 p-6 h-full">
      <div className="max-w-5xl mx-auto min-h-full">
        {activeSections.length === 0 ? (
          <div className="p-8 text-center rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Portfolio Builder</h1>
            <p className="text-lg mb-4">No active sections found</p>
            <p>Go to the Sections page to create and activate sections for your portfolio.</p>
            <button 
              type="button"
              onClick={() => navigate('/sections')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
            >
              Go to Sections
            </button>
          </div>
        ) : (
          <>
            <div className="flex justify-end mb-4">
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className={`px-4 py-2 rounded-md text-white transition-all duration-200 ${
                  saveStatus === 'saving' 
                    ? 'bg-blue-400 cursor-not-allowed'
                    : saveStatus === 'saved'
                    ? 'bg-green-500 hover:bg-green-600'
                    : saveStatus === 'error'
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-blue-600 hover:bg-blue-700'
                } focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  saveStatus === 'error' ? 'focus:ring-red-500' : 'focus:ring-blue-500'
                }`}
              >
                {saveStatus === 'saving' ? 'Saving...' :
                 saveStatus === 'saved' ? 'Saved!' :
                 saveStatus === 'error' ? 'Error Saving' :
                 'Save Layout'}
              </button>
            </div>
            <div className="space-y-8">
              {activeSections.map(section => (
                <div 
                  key={section.docId}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700"
                >
                  <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-4">{section.name}</h3>
                  
                  <Droppable droppableId={`canvas-${section.name}`}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`min-h-[150px] p-4 rounded-lg border-2 ${
                          snapshot.isDraggingOver && (!canvasDesigns[section.name] || canvasDesigns[section.name].length === 0)
                            ? 'border-blue-400 bg-blue-50 dark:border-blue-600 dark:bg-blue-900/20' 
                            : 'border-dashed border-gray-300 dark:border-gray-600'
                        } transition-colors duration-200`}
                      >
                        {canvasDesigns[section.name] && canvasDesigns[section.name].length > 0 ? (
                          <div className="space-y-3">
                            <Draggable 
                              key={`canvas-${canvasDesigns[section.name][0].docId || `design-${canvasDesigns[section.name][0].id}`}`} 
                              draggableId={`canvas-${canvasDesigns[section.name][0].docId || `design-${canvasDesigns[section.name][0].id}`}`} 
                              index={0}
                            >
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  className="bg-white dark:bg-gray-700 rounded-lg shadow border border-gray-200 dark:border-gray-600 relative"
                                >
                                  <div
                                    {...provided.dragHandleProps}
                                    className="absolute top-3 right-3 cursor-move text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-md hover:bg-gray-100 dark:hover:bg-gray-600 transition-all"
                                  >
                                    <FaGripVertical size={20} />
                                  </div>
                                  
                                  <button
                                    type="button"
                                    onClick={() => removeDesignFromCanvas(section.name, 0)}
                                    className="absolute top-2 left-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all p-2 rounded-md cursor-pointer"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                  </button>
                                  
                                  <div className="pt-13">
                                    <div dangerouslySetInnerHTML={{ __html: canvasDesigns[section.name][0].html }} />
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500 dark:text-gray-400">
                              Drag and drop a {section.name} design here
                            </p>
                          </div>
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DesignCanvas; 