import { Draggable, Droppable } from "@hello-pangea/dnd";
import { motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { FaChevronDown, FaGripVertical, FaTrash } from "react-icons/fa";
import { FiX, FiPlus } from "react-icons/fi";
import { PiPalette } from "react-icons/pi";
import { RiDragMove2Fill } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import { Section, CanvasDesigns } from "../../../types";
import { useDesigns, useSections } from "../../../context";
import { Modal, SectionForm, Tooltip } from "../../../components";
import { DesignCanvasRef } from "../DesignCanvas";
import { MdReorder } from "react-icons/md";

interface DesignsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
  activeSections: Section[];
  modifiedActiveSections: Section[];
  setModifiedActiveSections: (sections: Section[]) => void;
  canvasRef?: React.RefObject<DesignCanvasRef | null>;
  hasSectionsOrderChanged: boolean;
  setHasSectionsOrderChanged: (hasSectionsOrderChanged: boolean) => void;
  saveDesigns: (showToast: boolean) => void;
  canvasDesigns: CanvasDesigns;
  setCanvasDesigns: (canvasDesigns: CanvasDesigns) => void;
}

const DesignsSidebar = ({
  isOpen,
  onClose,
  isMobile,
  activeSections,
  modifiedActiveSections,
  setModifiedActiveSections,
  canvasRef,
  hasSectionsOrderChanged,
  setHasSectionsOrderChanged,
  saveDesigns,
  canvasDesigns,
  setCanvasDesigns,
}: DesignsSidebarProps) => {
  const navigate = useNavigate();
  const { getDesignsBySectionName } = useDesigns();
  const { 
    addSection, 
    deleteSectionById,
    reorderSections
  } = useSections();
  
  const initializedRef = useRef<Record<number, boolean>>({});
  const [collapsedSections, setCollapsedSections] = useState<Record<number, boolean>>({});
  
  // Section management state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSectionReordering, setIsSectionReordering] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<Section | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Use effect to initialize collapsedSections when modifiedActiveSections change
  useEffect(() => {
    const newCollapsedSections = { ...collapsedSections };
    let hasChanges = false;

    modifiedActiveSections.forEach(section => {
      if (initializedRef.current[section.id] === undefined) {
        initializedRef.current[section.id] = true;
        newCollapsedSections[section.id] = true;
        hasChanges = true;
      }
    });

    if (hasChanges) {
      setCollapsedSections(newCollapsedSections);
    }
  }, [modifiedActiveSections, collapsedSections]);

  // Function to check if a section has designs in canvas
  const sectionHasDesignsInCanvas = (sectionName: string): boolean => {
    return canvasDesigns[sectionName] !== null && canvasDesigns[sectionName] !== undefined;
  };

  // Animation variants for mobile vs desktop
  const variants = isMobile
  ? {
      open: { y: 0, opacity: 1 },
      closed: { y: "100%", opacity: 0 },
    }
  : {
      open: { x: 0 },
      closed: { x: -336 }, // 84 * 4 (Tailwind's `w-84` = 21rem = 336px)
    };

  // Function to get the collapsed state, ensuring sections are collapsed by default
  const isCollapsed = (sectionId: number): boolean => {
    // Simply return the current state, initialization is handled by useEffect
    return collapsedSections[sectionId] !== false;
  };

  const toggleSection = (sectionId: number) => {
    const newValue = !isCollapsed(sectionId);
    initializedRef.current[sectionId] = true;
    setCollapsedSections(prev => ({
      ...prev,
      [sectionId]: newValue,
    }));
  };

  // Section management handlers
  const handleCreateSection = async (sectionData: Omit<Section, 'id'>) => {
    try {
      setIsSubmitting(true);
      await addSection(sectionData);
      setIsAddModalOpen(false);
      // Reapply editability to canvas elements after reordering
      if (canvasRef?.current) {
        // Use requestAnimationFrame to ensure DOM updates are complete
        requestAnimationFrame(async () => {
          if (canvasRef.current) {
            // First reload saved designs to ensure the canvas reflects the new order
            await canvasRef.current.reloadSavedDesigns();
            // Then reapply editability to the reloaded designs
            canvasRef.current.reapplyEditability();
          }
        });
      }
    } catch (err) {
      console.error('Failed to create section:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSection = async () => {
    if (!sectionToDelete) return;
    
    try {
      const sectionName = sectionToDelete.name;
      // Delete the section from the canvas designs
      const newCanvasDesigns = { ...canvasDesigns };
      delete newCanvasDesigns[sectionName];
      setCanvasDesigns(newCanvasDesigns);
      await deleteSectionById(sectionToDelete.id);
      
      // After successful deletion, update the order of remaining sections
      const remainingSections = modifiedActiveSections
        .filter(section => section.id !== sectionToDelete.id)
        .sort((a, b) => a.order - b.order)
        .map((section, index) => ({
          ...section,
          order: index + 1
        }));
      
      // Update the orders in the backend
      if (remainingSections.length > 0) {
        await reorderSections(remainingSections);
      }
      
      // Update state via props
      setModifiedActiveSections(remainingSections);
      setHasSectionsOrderChanged(false);
      setIsDeleteModalOpen(false);
      setSectionToDelete(null);
      // Reapply editability to canvas elements after reordering
      if (canvasRef?.current) {
        // Use requestAnimationFrame to ensure DOM updates are complete
        requestAnimationFrame(async () => {
          if (canvasRef.current) {
            // First reload saved designs to ensure the canvas reflects the new order
            await canvasRef.current.reloadSavedDesigns();
            // Then reapply editability to the reloaded designs
            canvasRef.current.reapplyEditability();
          }
        });
      }
    } catch (error) {
      console.error('Failed to delete section or reorder:', error);
    }
  };

  const handleSaveReordering = async () => {
    if (!hasSectionsOrderChanged) return;
    
    try {
      setIsSectionReordering(true);
      
      // Now make the API call to update all sections at once
      await reorderSections(modifiedActiveSections);
      saveDesigns(false);
      
      // Reset change tracking
      setHasSectionsOrderChanged(false);
      
      // Reapply editability to canvas elements after reordering
      if (canvasRef?.current) {
        // Use requestAnimationFrame to ensure DOM updates are complete
        requestAnimationFrame(async () => {
          if (canvasRef.current) {
            // First reload saved designs to ensure the canvas reflects the new order
            await canvasRef.current.reloadSavedDesigns();
            // Then reapply editability to the reloaded designs
            canvasRef.current.reapplyEditability();
          }
        });
      }

    } catch (error) {
      console.error('Failed to reorder sections:', error);
      // Revert to original order on error
      setModifiedActiveSections([...activeSections]);
    } finally {
      setIsSectionReordering(false);
    }
  };
  
  const handleCancelReordering = () => {
    // Restore original order
    setModifiedActiveSections([...activeSections]);
    setHasSectionsOrderChanged(false);
    
    // If there's a canvas ref, reload the original designs
    if (canvasRef?.current) {
      requestAnimationFrame(async () => {
        if (canvasRef.current) {
          await canvasRef.current.reloadSavedDesigns();
          canvasRef.current.reapplyEditability();
        }
      });
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial="closed"
        animate="open"
        exit="closed"
        variants={variants}
        transition={{ type: "tween", duration: 0.3 }}
        className={`
          ${
            isMobile
              ? "fixed bottom-20 w-full h-[35vh] left-0 right-0"
              : "h-full w-84"
          }
          bg-gray-100 dark:bg-gray-800 shadow-xl z-40 flex flex-col
        `}
      >
        <div className="flex items-center justify-between sticky top-0 bg-gray-100 dark:bg-gray-800 px-4 py-3 z-10 shadow-3xl">
          <div className="flex items-center space-x-3">
              <PiPalette className="text-indigo-600 dark:text-indigo-400" size={28} />
              <h2 className="text-xl font-montserrat font-bold text-gray-800 dark:text-white">
                Design Elements
              </h2>
          </div>
          <div className="flex items-center">
            <Tooltip content="Add new section">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="p-2 max-lg:mr-2 rounded-lg text-indigo-600 hover:text-indigo-700 hover:bg-gray-200 dark:text-indigo-400 dark:hover:text-indigo-300 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
                aria-label="Add new section"
              >
                <FiPlus size={20} />
              </button>
            </Tooltip>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
              aria-label="Close sidebar"
            >
              <FiX size={23} />
            </button>
          </div>
        </div>
        
        {/* Save/Cancel buttons for reordering */}
        {hasSectionsOrderChanged && (
          <div className="sticky top-14 z-10 flex justify-end gap-2 p-2 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={handleSaveReordering}
              disabled={isSectionReordering}
              className="flex items-center px-3 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 font-proxima-nova text-sm text-white rounded-md focus:outline-none transition-all duration-200 disabled:opacity-70"
            >
              <MdReorder className="mr-2" />
              {isSectionReordering ? "Saving..." : "Save Order to Database"}
            </button>
            <button
              type="button"
              onClick={handleCancelReordering}
              disabled={isSectionReordering}
              className="flex items-center px-3 py-1.5 bg-gray-500 hover:bg-gray-600 font-proxima-nova text-sm text-white rounded-md focus:outline-none transition-all duration-200 disabled:opacity-70"
            >
              Cancel
            </button>
          </div>
        )}
        
        <div className="p-4 h-full overflow-y-auto pb-23 lg:pb-35">
          {modifiedActiveSections.length === 0 ? (
            <div className="p-4 font-proxima-nova text-lg text-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
              <p>No active sections found</p>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="mt-2 px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
              >
                Add New Section
              </button>
            </div>
          ) : (
            <Droppable droppableId="sidebar-sections" type="sections">
              {(provided, snapshot) => (
                <div 
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`space-y-6 transition-colors duration-150 ${
                    snapshot.isDraggingOver ? 'bg-blue-50 dark:bg-gray-700/30 rounded-lg p-2' : ''
                  }`}
                >
                  {modifiedActiveSections
                    .sort((a, b) => a.order - b.order)
                    .map((section, index) => {
                      const sectionDesigns = getDesignsBySectionName(section.name);
                      const collapsed = isCollapsed(section.id);

                      return (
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
                              <div className={`bg-white dark:bg-gray-700 rounded-lg shadow transition-all duration-300 ease-in-out ${
                                collapsed ? "p-3 pb-1.5" : "p-4"
                              } ${snapshot.isDragging && 'ring-2 ring-blue-500 dark:ring-blue-400'}`}>
                                <div className="flex items-center">
                                  <div 
                                    {...provided.dragHandleProps}
                                    className="mr-2 mb-2 p-1 rounded-md cursor-grab active:cursor-grabbing text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600"
                                    title="Drag to reorder"
                                  >
                                    <RiDragMove2Fill size={18} />
                                  </div>
                                  
                                  <div
                                    className="flex-1 flex items-center justify-between cursor-pointer mb-2 p-2 rounded-md group transition-all duration-200 ease-in-out hover:bg-gray-50 dark:hover:bg-gray-600"
                                    onClick={() => toggleSection(section.id)}
                                  >
                                    <h3 className="font-proxima-nova font-semibold text-gray-800 dark:text-white group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-200">
                                      {section.name}
                                    </h3>
                                    
                                    <div className="flex items-center">
                                      <Tooltip content="Delete section">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setSectionToDelete(section);
                                            setIsDeleteModalOpen(true);
                                          }}
                                          className="p-1 text-gray-500 hover:text-red-500 dark:text-gray-400 rounded-md hover:bg-gray-100 dark:hover:bg-gray-600 mr-1 transition-colors duration-200 cursor-pointer"
                                          aria-label="Delete section"
                                        >
                                          <FaTrash size={14} />
                                        </button>
                                      </Tooltip>
                                      
                                      <div
                                        className={`transform transition-transform duration-200 ${
                                          !collapsed ? "rotate-180" : ""
                                        }`}
                                      >
                                        <FaChevronDown className="text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300" />
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                <div
                                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                                    collapsed ? "max-h-0 opacity-0" : "max-h-[1500px] opacity-100"
                                  }`}
                                >
                                  {sectionDesigns.length === 0 ? (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 p-2">
                                      No designs available
                                    </p>
                                  ) : (
                                    <Droppable droppableId={`sidebar-${section.name}`} isDropDisabled={true}>
                                      {(provided) => (
                                        <div
                                          ref={provided.innerRef}
                                          {...provided.droppableProps}
                                          className="space-y-2"
                                        >
                                          {sectionDesigns.map((design, index) => (
                                            <Draggable
                                              key={design.docId}
                                              draggableId={design.docId || `design-${design.id}`}
                                              index={index}
                                            >
                                              {(provided) => (
                                                <div
                                                  ref={provided.innerRef}
                                                  {...provided.draggableProps}
                                                  {...provided.dragHandleProps}
                                                  className="bg-gray-50 dark:bg-gray-600 p-2 rounded border border-gray-200 dark:border-gray-500 flex items-center"
                                                >
                                                  <FaGripVertical className="text-gray-400 mr-2" />
                                                  <span className="font-proxima-nova text-gray-700 dark:text-gray-200">
                                                    {design.name}
                                                  </span>
                                                </div>
                                              )}
                                            </Draggable>
                                          ))}
                                          {provided.placeholder}
                                        </div>
                                      )}
                                    </Droppable>
                                  )}
                                  
                                  <div className="mt-3 text-center">
                                    <button
                                      type="button"
                                      onClick={() => navigate('/designs', { state: { selectedSection: section.id.toString() } })}
                                      className="inline-flex items-center gap-1 text-sm font-proxima-nova text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                                    >
                                      <FiPlus size={14} />
                                      <span>
                                        {sectionDesigns.length === 0 ? "Create a design" : "Not enough designs? Create more"}
                                      </span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          )}
        </div>
      </motion.div>
      
      {/* Add Section Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Section"
      >
        <SectionForm
          onSubmit={handleCreateSection}
          onCancel={() => setIsAddModalOpen(false)}
          isSubmitting={isSubmitting}
          existingSections={modifiedActiveSections}
        />
      </Modal>
      
      {/* Delete Section Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSectionToDelete(null);
        }}
        title="Confirm Delete"
      >
        <div className="p-4">
          <p className="text-gray-600 dark:text-gray-400 mb-6 font-proxima-nova">
            Are you sure you want to delete the section "{sectionToDelete?.name}"? 
            {sectionToDelete && sectionHasDesignsInCanvas(sectionToDelete.name) && (
              <span className="block mt-2 text-red-500 font-semibold">
                Warning: This will also remove all designs in this section from the canvas.
              </span>
            )}
          </p>
          
          <div className="flex justify-end space-x-2 font-proxima-nova text-lg">
            <button
              type="button"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setSectionToDelete(null);
              }}
              className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteSection}
              className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default DesignsSidebar; 