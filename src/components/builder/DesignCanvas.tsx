import { Droppable } from '@hello-pangea/dnd';
import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { FiEdit, FiX } from 'react-icons/fi';
import { IoMdCloudDone } from 'react-icons/io';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { hints } from '../../constants';
import { ColorProvider, useAuth, useDesigns, useSections, useTemplates } from '../../context';
import { getCanvasDesigns } from '../../services';
import { CanvasDesigns, Design, Section } from '../../types';
import { makeImagesDroppable, makeTextElementsEditable, removeEditability, updateImageSrc } from '../../utils';
import { HintIcon, Loading, Modal, Tooltip } from '../common';
import { DesignEditor } from '../design';
import EditableToolbar from './EditableToolbar';

interface DesignCanvasProps {
  activeSections: Section[];
  canvasDesigns: CanvasDesigns;
  removeDesignFromCanvas: (sectionName: string) => void;
  setCanvasDesigns: (designs: CanvasDesigns) => void;
  setGlobalStyles?: (styles: string) => void;
  setGlobalScript?: (script: string) => void;
  ref?: React.RefObject<DesignCanvasRef | null>;
  isSidebarOpen: boolean;
}

export interface DesignCanvasRef {
  reapplyEditability: () => void;
  updateImageSrc: (imgId: string, imageUrl: string) => void;
  reloadSavedDesigns: () => Promise<void>;
}

const DesignCanvas = ({ 
  activeSections, 
  canvasDesigns, 
  removeDesignFromCanvas,
  setCanvasDesigns,
  setGlobalStyles,
  setGlobalScript,
  ref,
  isSidebarOpen
}: DesignCanvasProps) => {
  const { currentUser } = useAuth();
  const { designs } = useDesigns();
  const designRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const { currentTemplate } = useTemplates();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isLoading: sectionsLoading } = useSections();
  
  // State for modal editor
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [currentEditSection, setCurrentEditSection] = useState<string | null>(null);
  const [editHtml, setEditHtml] = useState('');
  const [showDraftLoaded, setShowDraftLoaded] = useState(false);

  // Get the canvas formatting hint
  const canvasFormattingHint = hints.find(hint => hint.id === 'canvas-right-click')?.content;

  // Function to get clean HTML for saving/exporting
  const getCleanHtml = useCallback((sectionName: string): string => {
    const container = designRefs.current[sectionName];
    if (!container) return canvasDesigns[sectionName]?.html || '';
    
    // Clean HTML directly
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = container.innerHTML;
    
    // Remove contenteditable attributes
    const editableElements = tempDiv.querySelectorAll('[contenteditable]');
    editableElements.forEach(element => {
      element.removeAttribute('contenteditable');
    });
    
    // Remove data attributes and inline styles related to interactivity
    const elementsWithDataAttrs = tempDiv.querySelectorAll(
      '[data-original-pointer-events], [data-original-text], [data-original-cursor], [data-color-selection-enabled], [data-color-selection-handler], [data-color-editing], [data-original-outline], [data-original-outline-offset], [data-droppable-id], [data-dropzone-active]'
    );
    
    elementsWithDataAttrs.forEach(element => {
      element.removeAttribute('data-original-pointer-events');
      element.removeAttribute('data-original-text');
      element.removeAttribute('data-original-cursor');
      element.removeAttribute('data-color-selection-enabled');
      element.removeAttribute('data-color-selection-handler');
      element.removeAttribute('data-color-editing');
      element.removeAttribute('data-original-outline');
      element.removeAttribute('data-original-outline-offset');
      element.removeAttribute('data-droppable-id');
      element.removeAttribute('data-dropzone-active');
      
      (element as HTMLElement).style.pointerEvents = '';
      (element as HTMLElement).style.cursor = '';
      (element as HTMLElement).style.outline = '';
      (element as HTMLElement).style.outlineOffset = '';
    });
    
    return tempDiv.innerHTML;
  }, [canvasDesigns]);

  // Update the canvasDesigns with the edited content before saving
  const updateDesignHtml = useCallback((sectionName: string) => {
    if (!canvasDesigns[sectionName]) return;
    
    const cleanHtml = getCleanHtml(sectionName);
    const updatedDesign = {
      ...canvasDesigns[sectionName],
      html: cleanHtml
    };
    
    setCanvasDesigns({
      ...canvasDesigns,
      [sectionName]: updatedDesign as Design
    });
  }, [canvasDesigns, setCanvasDesigns, getCleanHtml]);

  // Function to update an image's src
  const handleUpdateImageSrc = useCallback((imgId: string, imageUrl: string) => {
    updateImageSrc(imgId, imageUrl, designRefs.current, updateDesignHtml);
  }, [updateDesignHtml]);

  // Apply editability to designs when they're rendered
  useEffect(() => {
    // Capture current refs at the time the effect runs
    const currentRefs = designRefs.current;
    
    // Apply editability to all design containers
    Object.keys(currentRefs).forEach(key => {
      const container = currentRefs[key];
      if (container) {
        makeTextElementsEditable(container);
        makeImagesDroppable(container, handleUpdateImageSrc);
      }
    });

    // Set up event listener for color updates
    const handleColorUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { container } = customEvent.detail;
      
      // Find the section name for this container
      const sectionName = Object.keys(currentRefs).find(key => currentRefs[key] === container);
      
      if (sectionName) {
        // Add a small delay to ensure all DOM updates are complete
        const timeout = setTimeout(() => {
          updateDesignHtml(sectionName);
        }, 100);
        return () => clearTimeout(timeout);
      }
    };

    // Add the color update listener to each container
    Object.keys(currentRefs).forEach(key => {
      const container = currentRefs[key];
      if (container) {
        // Remove any existing listeners to prevent duplicates
        container.removeEventListener('color-update', handleColorUpdate);
        // Add new listener
        container.addEventListener('color-update', handleColorUpdate);
      }
    });

    // Cleanup function to remove editability when component unmounts
    return () => {
      Object.keys(currentRefs).forEach(key => {
        const container = currentRefs[key];
        if (container) {
          removeEditability(container);
          container.removeEventListener('color-update', handleColorUpdate);
        }
      });
    };
  }, [canvasDesigns, updateDesignHtml, handleUpdateImageSrc]);

  // Function to reapply editability to all designs
  const reapplyEditability = useCallback(() => {
    Object.keys(designRefs.current).forEach(key => {
      const container = designRefs.current[key];
      if (container) {
        makeTextElementsEditable(container);
        makeImagesDroppable(container, handleUpdateImageSrc);
      }
    });
  }, [handleUpdateImageSrc]);

  // Expose functions through the ref
  useImperativeHandle(ref, () => ({
    reapplyEditability,
    updateImageSrc: handleUpdateImageSrc,
    reloadSavedDesigns: loadSavedDesigns
  }));

  // When design HTML is injected, add data-design-container attribute
  useEffect(() => {
    // Wait for designs to be rendered
    const timer = setTimeout(() => {
      reapplyEditability();
    }, 500);
    
    return () => clearTimeout(timer);
  }, [reapplyEditability]);

  // Function to load saved designs from Firebase
  const loadSavedDesigns = useCallback(async () => {
    if (!currentUser) return;
    
    // Only load saved designs if we're not creating a new portfolio or loading a template
    const isNewPortfolio = searchParams.get('new') === 'true';
    
    if (!currentTemplate && !isNewPortfolio) {
      try {
        const result = await getCanvasDesigns(currentUser.id, designs);
        if (result.canvasDesigns) {
          setCanvasDesigns(result.canvasDesigns);
          setShowDraftLoaded(true);
          
          // Auto-hide notification after 5 seconds
          setTimeout(() => {
            setShowDraftLoaded(false);
          }, 2000);
        }
        
        // Set global styles and script if available and setters are provided
        if (result.globalStyles && setGlobalStyles) {
          setGlobalStyles(result.globalStyles);
        }
        
        if (result.globalScript && setGlobalScript) {
          setGlobalScript(result.globalScript);
        }
      } catch (error) {
        console.error('Error loading saved designs:', error);
      }
    }
  }, [currentUser, designs, setCanvasDesigns, setGlobalStyles, setGlobalScript, currentTemplate, searchParams]);

  // Load saved designs when component mounts
  useEffect(() => {
    loadSavedDesigns();
  }, [loadSavedDesigns]);

  // Handle edit button click
  const handleEditDesign = (sectionName: string) => {
    setCurrentEditSection(sectionName);
    setEditHtml(canvasDesigns[sectionName]?.html || '');
    setIsEditorOpen(true);
  };

  // Handle save from editor
  const handleSaveHtml = () => {
    if (currentEditSection && editHtml) {
      const updatedDesign = {
        ...canvasDesigns[currentEditSection],
        html: editHtml
      };
      
      setCanvasDesigns({
        ...canvasDesigns,
        [currentEditSection]: updatedDesign as Design
      });
      
      // Close the editor modal
      setIsEditorOpen(false);
      
      // Update the design ref after a small delay to ensure DOM is ready
      setTimeout(() => {
        if (designRefs.current[currentEditSection]) {
          // Apply editability to the updated HTML 
          makeTextElementsEditable(designRefs.current[currentEditSection]!);
          makeImagesDroppable(designRefs.current[currentEditSection]!, handleUpdateImageSrc);
        }
      }, 300);
    }
  };

  // Add a useEffect to update the HTML when canvasDesigns changes
  useEffect(() => {
    Object.keys(canvasDesigns).forEach(sectionName => {
      if (designRefs.current[sectionName] && canvasDesigns[sectionName]) {
        // Update the HTML content
        designRefs.current[sectionName]!.innerHTML = canvasDesigns[sectionName]?.html || '';
        
        // Reapply editability
        makeTextElementsEditable(designRefs.current[sectionName]!);
        makeImagesDroppable(designRefs.current[sectionName]!, handleUpdateImageSrc);
      }
    });
  }, [canvasDesigns, handleUpdateImageSrc]);

  // Add this function for closing the editor
  const handleCloseEditor = () => {
    setIsEditorOpen(false);
    // Use a layout effect to ensure contenteditable is preserved
    // This runs synchronously after DOM mutations but before browser paint
    requestAnimationFrame(() => {
      if (ref?.current) {
        ref.current.reapplyEditability();
      }
    });
  };

  if (sectionsLoading) {
    return <Loading message='Loading sections...' />
  }

  return (
    <ColorProvider>
      <div className="flex-1 overflow-y-auto bg-transparent dark:bg-gray-900 p-6 h-full relative">
        <EditableToolbar isSidebarOpen={isSidebarOpen}/>
        
        {/* Draft Loaded Notification */}
        {showDraftLoaded && (
          <div className="fixed top-23 right-1/3 bg-white dark:bg-gray-700 shadow-md rounded-md p-3 z-50 flex items-center space-x-2 border border-gray-200 dark:border-gray-700 animate-fade-in-down">
            <IoMdCloudDone className="text-green-500" size={18} />
            <span className="text-xs text-gray-700 dark:text-gray-300">Loaded Saved Draft</span>
          </div>
        )}
        
        <div className="max-w-screen max-lg:max-w-[88vw] mx-auto min-h-full">
          {activeSections.length === 0 ? (
            <div className="p-8 text-center font-proxima-nova rounded-lg border border-gray-200 bg-white text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
              <h1 className="text-2xl font-montserrat font-bold text-gray-800 dark:text-white mb-6">Portfolio Builder</h1>
              <p className="text-lg mb-4">No active sections found</p>
              <p>Go to the Sections page to create and activate sections for your portfolio.</p>
              <button 
                type="button"
                onClick={() => navigate('/sections')}
                className="mt-4 px-4 py-2 text-lg bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 cursor-pointer"
              >
                Go to Sections
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {activeSections.map(section => (
                <div 
                  key={section.id}
                  className="bg-white dark:bg-gray-800 rounded-md shadow-md p-6 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center">
                      <h3 className="text-lg font-montserrat font-bold text-gray-800 dark:text-white">{section.name}</h3>
                      <HintIcon 
                        content={canvasFormattingHint} 
                        direction="right" 
                        iconSize={16} 
                        className="ml-2"
                      />
                    </div>
                  </div>
  
                  <Droppable droppableId={`canvas-${section.name}`}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`min-h-[150px] rounded-lg ${
                          canvasDesigns[section.name] 
                            ? 'border-0' // No border when design exists
                            : snapshot.isDraggingOver
                              ? 'border-2 border-blue-400 bg-blue-50 dark:border-blue-600 dark:bg-blue-900/20' 
                              : 'border-2 border-dashed border-gray-300 dark:border-gray-600'
                        } transition-colors duration-200`}
                      >
                        {canvasDesigns[section.name] ? (
                          <div>
                            <div className="relative flex justify-between items-center z-10 w-full bg-gray-50 dark:bg-gray-700 rounded-t-md p-2 border border-gray-200 dark:border-gray-600">
                              <Tooltip content="Remove Design" direction='bottom'>
                                <button
                                  type="button"
                                  onClick={() => {
                                    removeDesignFromCanvas(section.name);
                                  }}
                                  className="text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all p-2 rounded-md cursor-pointer"
                                >
                                  <FiX size={23}/>
                                </button>
                              </Tooltip>
                              <Tooltip content="Edit Section HTML" direction='bottom'>
                                <button
                                  type="button"
                                  onClick={() => handleEditDesign(section.name)}
                                  className="text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:text-indigo-400 dark:hover:bg-indigo-950/30 transition-all p-2 rounded-md cursor-pointer"
                                >
                                  <FiEdit size={23} />
                                </button>
                              </Tooltip>
                            </div>
                            <div 
                              className="bg-white dark:bg-gray-700 shadow border-x border-b border-gray-200 dark:border-gray-600 relative rounded-b-sm"
                              data-design-container="true"
                            >
                              <div className='overflow-auto relative'>
                                <div
                                  className='preview-container'
                                  ref={(el: HTMLDivElement | null) => { designRefs.current[section.name] = el; }}
                                  dangerouslySetInnerHTML={{ __html: canvasDesigns[section.name]?.html || '' }}
                                  onBlur={() => updateDesignHtml(section.name)}
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full py-4 font-proxima-nova text-lg text-center text-gray-500 dark:text-gray-400">
                            <p>Drag and drop a design for the {section.name} section</p>
                            {provided.placeholder}
                          </div>
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Code Editor Modal */}
        <Modal isOpen={isEditorOpen} onClose={handleCloseEditor} title={`Edit ${currentEditSection} HTML`} className='min-w-[95%]'>
          <div className="w-full h-full">
            {currentEditSection && (
              <DesignEditor
                html={editHtml}
                setHtml={setEditHtml}
                name={currentEditSection}
                setName={() => {}}
                sections={[]}
                sectionId={undefined}
                setSectionId={() => {}}
                active={true}
                setActive={() => {}}
                onSubmit={() => {
                  handleSaveHtml();
                  return Promise.resolve();
                }}
                isSubmitting={false}
                submitButtonText="Save Changes"
                onCancel={() => setIsEditorOpen(false)}
                onBackToEditor={() => {}}
                fieldErrors={{ name: '', html: '', section: '' }}
                showForm={false}
                setShowForm={() => {}}
                isEdit={true}
                isFromCanvas={true}
              />
            )}
          </div>
        </Modal>
      </div>
    </ColorProvider>
  );
};

export default DesignCanvas; 