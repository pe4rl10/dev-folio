import { Draggable, Droppable } from "@hello-pangea/dnd";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { FaChevronDown, FaGripVertical } from "react-icons/fa";
import { FiX } from "react-icons/fi";
import { PiPalette } from "react-icons/pi";
import { useNavigate } from "react-router-dom";
import { Section } from "../../../types";
import { useDesigns } from "../../../context/DesignContext";

interface DesignsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
  activeSections: Section[];
}

const DesignsSidebar = ({
  isOpen,
  onClose,
  isMobile,
  activeSections
}: DesignsSidebarProps) => {
  const navigate = useNavigate();
  const { getDesignsBySectionName } = useDesigns();
  const initializedRef = useRef<Record<number, boolean>>({});
  const [collapsedSections, setCollapsedSections] = useState<Record<number, boolean>>({});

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
    // If we haven't seen this section before, mark it as initialized and return true (collapsed)
    if (initializedRef.current[sectionId] === undefined) {
      initializedRef.current[sectionId] = true;
      
      // Update the state to match our ref (but this won't cause a re-render during the current render)
      setCollapsedSections(prev => ({
        ...prev,
        [sectionId]: true
      }));
      
      return true;
    }
    
    // Otherwise return the current state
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

  if (!isOpen) return null;

  return (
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
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
          aria-label="Close sidebar"
        >
          <FiX size={23} />
        </button>
      </div>
      <div className="p-4 h-full overflow-y-auto pb-23 lg:pb-35">
        {activeSections.length === 0 ? (
          <div className="p-4 font-proxima-nova text-lg text-center rounded-lg border border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
            <p>No active sections found</p>
            <button
              type="button"
              onClick={() => navigate("/sections")}
              className="mt-2 px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
            >
              Go to Sections
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {activeSections.map((section) => {
              const sectionDesigns = getDesignsBySectionName(section.name);
              const collapsed = isCollapsed(section.id);

              return (
                <div
                  key={section.id}
                  className={`bg-white dark:bg-gray-700 rounded-lg shadow transition-all duration-300 ease-in-out ${
                    collapsed ? "p-3 pb-1.5" : "p-4"
                  }`}
                >
                  <div
                    className="flex items-center justify-between cursor-pointer mb-2 p-2 rounded-md group transition-all duration-200 ease-in-out hover:bg-gray-50 dark:hover:bg-gray-600"
                    onClick={() => toggleSection(section.id)}
                  >
                    <h3 className="font-proxima-nova font-semibold text-gray-800 dark:text-white group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-200">
                      {section.name}
                    </h3>
                    <div
                      className={`transform transition-transform duration-200 ${
                        !collapsed ? "rotate-180" : ""
                      }`}
                    >
                      <FaChevronDown className="text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300" />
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
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default DesignsSidebar; 