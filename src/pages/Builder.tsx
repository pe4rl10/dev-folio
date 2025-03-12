import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSections } from '../context/SectionContext';
import { useDesigns } from '../context/DesignContext';
import { Section } from '../services/sectionService';
import { Design } from '../services/designService';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { DesignSidebar, DesignCanvas } from '../components/builder';
import { useMediaQuery } from '../hooks/useMediaQuery';

const Builder = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { sections, isLoading: sectionsLoading } = useSections();
  const { designs, isLoading: designsLoading } = useDesigns();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  const [activeSections, setActiveSections] = useState<Section[]>([]);
  const [canvasDesigns, setCanvasDesigns] = useState<{ [key: number]: Design[] }>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleCanvasClick = useCallback(() => {
    if (isMobile && sidebarOpen) {
      setSidebarOpen(false);
    }
  }, [isMobile, sidebarOpen]);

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
    
    // Initialize canvas designs with empty arrays for each section
    const initialCanvasDesigns: { [key: number]: Design[] } = {};
    filtered.forEach(section => {
      initialCanvasDesigns[section.id] = [];
    });
    setCanvasDesigns(initialCanvasDesigns);
  }, [sections]);

  const getDesignsBySectionId = (sectionId: number): Design[] => {
    return designs.filter(design => 
      design.active && design.pageSection.id === sectionId
    );
  };

  const handleDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    
    // Dropped outside a valid dropzone
    if (!destination) return;
    
    const sourceId = source.droppableId;
    const destId = destination.droppableId;
    
    // If source is from sidebar (starts with 'sidebar-')
    if (sourceId.startsWith('sidebar-')) {
      const sectionId = parseInt(sourceId.replace('sidebar-', ''));
      const designIndex = source.index;
      const sectionDesigns = getDesignsBySectionId(sectionId);
      
      // If destination is a canvas dropzone (starts with 'canvas-')
      if (destId.startsWith('canvas-')) {
        const canvasSectionId = parseInt(destId.replace('canvas-', ''));
        
        // Only allow dropping if section IDs match
        if (sectionId === canvasSectionId) {
          const designToAdd = sectionDesigns[designIndex];
          
          // Check if the design already exists in the canvas
          const designExists = canvasDesigns[canvasSectionId].some(
            existingDesign => 
              (existingDesign.docId && existingDesign.docId === designToAdd.docId) || 
              (existingDesign.id === designToAdd.id)
          );
          
          // Only add the design if it doesn't already exist in the canvas
          if (!designExists) {
            setCanvasDesigns(prev => {
              const updatedDesigns = { ...prev };
              updatedDesigns[canvasSectionId] = [
                ...updatedDesigns[canvasSectionId],
                designToAdd
              ];
              return updatedDesigns;
            });
          }
        }
      }
    } 
    // If source is from canvas (starts with 'canvas-')
    else if (sourceId.startsWith('canvas-')) {
      const sourceSectionId = parseInt(sourceId.replace('canvas-', ''));
      
      // If destination is also canvas
      if (destId.startsWith('canvas-')) {
        const destSectionId = parseInt(destId.replace('canvas-', ''));
        
        // If reordering within the same section
        if (sourceSectionId === destSectionId) {
          const copiedItems = [...canvasDesigns[sourceSectionId]];
          const [removed] = copiedItems.splice(source.index, 1);
          copiedItems.splice(destination.index, 0, removed);
          
          setCanvasDesigns(prev => ({
            ...prev,
            [sourceSectionId]: copiedItems
          }));
        }
      }
    }
  };

  const removeDesignFromCanvas = (sectionId: number, index: number) => {
    setCanvasDesigns(prev => {
      const updatedDesigns = { ...prev };
      updatedDesigns[sectionId] = [
        ...updatedDesigns[sectionId].slice(0, index),
        ...updatedDesigns[sectionId].slice(index + 1)
      ];
      return updatedDesigns;
    });
  };

  const loading = authLoading || sectionsLoading || designsLoading;

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className={`flex flex-col h-screen ${isMobile ? 'pt-16 pb-14' : 'pt-16'}`}>
        <div className="flex-1 flex overflow-hidden relative">
          {/* Canvas Component */}
          <div 
            onClick={handleCanvasClick}
            className={`flex-1 transition-all duration-300 ${
              sidebarOpen 
                ? isMobile 
                  ? 'h-[50vh]' 
                  : 'ml-[25rem]' 
                : isMobile 
                  ? 'h-full'
                  : 'ml-14'
            }`}
          >
            <DesignCanvas 
              activeSections={activeSections}
              canvasDesigns={canvasDesigns}
              removeDesignFromCanvas={removeDesignFromCanvas}
            />
          </div>

          {/* Sidebar Component */}
          <DesignSidebar 
            activeSections={activeSections}
            sidebarOpen={sidebarOpen}
            getDesignsBySectionId={getDesignsBySectionId}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            isMobile={isMobile}
          />
        </div>
      </div>
    </DragDropContext>
  );
};

export default Builder; 