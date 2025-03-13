import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSections } from "../context/SectionContext";
import { useDesigns } from "../context/DesignContext";
import { Section, Design, CanvasDesigns } from "../types";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { DesignSidebar, DesignCanvas } from "../components/builder";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { generateHTML } from "../utils/generator";

const Builder = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { sections, isLoading: sectionsLoading } = useSections();
  const { designs, isLoading: designsLoading } = useDesigns();
  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width: 768px)");

  const [activeSections, setActiveSections] = useState<Section[]>([]);
  const [canvasDesigns, setCanvasDesigns] = useState<CanvasDesigns>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [previewHTML, setPreviewHTML] = useState("");

  const handleCanvasClick = useCallback(() => {
    if (isMobile && sidebarOpen) {
      setSidebarOpen(false);
    }
  }, [isMobile, sidebarOpen]);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate("/login");
    }
  }, [currentUser, authLoading, navigate]);

  // Filter active sections and sort by order
  useEffect(() => {
    const filtered = sections
      .filter((section) => section.active)
      .sort((a, b) => a.order - b.order);

    setActiveSections(filtered);

    // Initialize canvas designs with empty arrays for each section
    const initialCanvasDesigns: CanvasDesigns = {};
    filtered.forEach((section) => {
      initialCanvasDesigns[section.name] = [];
    });
    setCanvasDesigns(initialCanvasDesigns);
  }, [sections]);

  const getDesignsBySectionId = (sectionId: number): Design[] => {
    return designs.filter(
      (design) => design.active && design.pageSection.id === sectionId
    );
  };

  const handleDragEnd = (result: DropResult) => {
    const { source, destination } = result;

    // Dropped outside a valid dropzone
    if (!destination) return;

    const sourceId = source.droppableId;
    const destId = destination.droppableId;

    // If source is from sidebar (starts with 'sidebar-')
    if (sourceId.startsWith("sidebar-")) {
      const sectionName = sourceId.replace("sidebar-", "");
      const sectionWithName = activeSections.find(
        (section) => section.name === sectionName
      );
      if (!sectionWithName) return;

      const designIndex = source.index;
      const sectionDesigns = getDesignsBySectionId(sectionWithName.id);

      // If destination is a canvas dropzone (starts with 'canvas-')
      if (destId.startsWith("canvas-")) {
        const canvasSectionName = destId.replace("canvas-", "");

        // Only allow dropping if section names match
        if (sectionName === canvasSectionName) {
          const designToAdd = sectionDesigns[designIndex];

          // Check if the design already exists in the canvas
          const designExists =
            canvasDesigns[canvasSectionName] &&
            canvasDesigns[canvasSectionName].some(
              (existingDesign) =>
                (existingDesign.docId &&
                  existingDesign.docId === designToAdd.docId) ||
                existingDesign.id === designToAdd.id
            );

          // Only add the design if it doesn't already exist in the canvas
          if (!designExists) {
            setCanvasDesigns((prev) => {
              const updatedDesigns = { ...prev };
              // Initialize the array if it doesn't exist
              if (!updatedDesigns[canvasSectionName]) {
                updatedDesigns[canvasSectionName] = [];
              }
              updatedDesigns[canvasSectionName] = [
                ...updatedDesigns[canvasSectionName],
                designToAdd,
              ];
              return updatedDesigns;
            });
          }
        }
      }
    }
    // If source is from canvas (starts with 'canvas-')
    else if (sourceId.startsWith("canvas-")) {
      const sourceSectionName = sourceId.replace("canvas-", "");

      // If destination is also canvas
      if (destId.startsWith("canvas-")) {
        const destSectionName = destId.replace("canvas-", "");

        // If reordering within the same section
        if (
          sourceSectionName === destSectionName &&
          canvasDesigns[sourceSectionName]
        ) {
          const copiedItems = [...canvasDesigns[sourceSectionName]];
          const [removed] = copiedItems.splice(source.index, 1);
          copiedItems.splice(destination.index, 0, removed);

          setCanvasDesigns((prev) => ({
            ...prev,
            [sourceSectionName]: copiedItems,
          }));
        }
      }
    }
  };

  const removeDesignFromCanvas = (sectionName: string, index: number) => {
    setCanvasDesigns((prev) => {
      const updatedDesigns = { ...prev };
      // Only proceed if the section exists in canvasDesigns
      if (updatedDesigns[sectionName]) {
        updatedDesigns[sectionName] = [
          ...updatedDesigns[sectionName].slice(0, index),
          ...updatedDesigns[sectionName].slice(index + 1),
        ];
      }
      return updatedDesigns;
    });
  };

  const handleGenerateHTML = () => {
    const html = generateHTML(canvasDesigns);
    setPreviewHTML(html);
    setIsPreview(true);
    console.log(html);
  };

  const closePreview = () => {
    setIsPreview(false);
  };

  const downloadHTML = () => {
    // Create a blob with the HTML content
    const blob = new Blob([previewHTML], { type: "text/html" });

    // Create a URL for the blob
    const url = URL.createObjectURL(blob);

    // Create a temporary anchor element
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.html";

    // Trigger the download
    document.body.appendChild(a);
    a.click();

    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const loading = authLoading || sectionsLoading || designsLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div
        className={`flex flex-col h-screen ${
          isMobile ? "pt-16 pb-14" : "pt-16"
        }`}
      >
        <div className="flex-1 flex overflow-hidden relative">
          {/* Canvas Component */}
          <div
            onClick={handleCanvasClick}
            className={`flex-1 transition-all duration-300 ${
              sidebarOpen
                ? isMobile
                  ? "h-[55vh]"
                  : "ml-[25rem]"
                : isMobile
                ? "h-full"
                : "ml-14"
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

          {/* Generate HTML Button */}
          <button
            type="button"
            onClick={handleGenerateHTML}
            className="fixed bottom-4 right-4 max-md:bottom-24 max-md:right-4 max-md:py-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-3 px-5 rounded-lg shadow-lg z-50 transition-all duration-300 transform hover:scale-105 flex items-center gap-2 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span className="hidden md:inline">Preview Portfolio</span>
          </button>
        </div>

        {/* Preview Modal */}
        {isPreview && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
            {/* Floating action buttons - Horizontal for mobile and tablet */}
            <div className="absolute flex flex-row gap-2 top-4 right-4 lg:flex-col lg:gap-3 lg:top-10 lg:right-10 z-20 animate-float-in transition-delay-500 opacity-0 animation-fill-mode-forwards ">
              <button
                type="button"
                onClick={closePreview}
                className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
                aria-label="Close Preview"
                title="Close Preview"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 lg:h-6 lg:w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={downloadHTML}
                className="bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
                aria-label="Download HTML"
                title="Download HTML"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 lg:h-6 lg:w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              </button>
            </div>

            {/* Full-size iframe without header padding */}
            <div className="relative w-[95%] md:w-[90%] lg:w-[85%] h-[90%] bg-white dark:bg-gray-900 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 animate-scale-in">
              <iframe
                srcDoc={previewHTML}
                title="Portfolio Preview"
                className="w-full h-full border-0 bg-white"
                sandbox="allow-scripts"
              />
            </div>
          </div>
        )}
      </div>
    </DragDropContext>
  );
};

export default Builder;