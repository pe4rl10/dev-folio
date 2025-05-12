import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { AnimatePresence, motion } from "framer-motion";
import html2canvas from "html2canvas-pro";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaDesktop, FaMobileAlt, FaReact, FaTabletAlt } from "react-icons/fa";
import { FiX } from "react-icons/fi";
import { MdOutlineSave, MdOutlineSystemUpdateAlt } from "react-icons/md";
import { PiFileHtmlDuotone, PiFileZipDuotone } from "react-icons/pi";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { BuilderSidebar, DesignCanvas, HintIcon, Loading, Modal, Tooltip } from "../components";
import { DesignCanvasRef } from "../components/builder/DesignCanvas";
import { hints } from "../constants";
import { useAuth, useDesigns, useSections, useTemplates } from "../context";
import { useMediaQuery } from "../hooks";
import { saveCanvasDesigns } from "../services";
import { toastStyles } from "../styles";
import { CanvasDesigns, Section, StoredTemplateDesign, Template } from "../types";
import { generateHTML, generateReactProjectZip, generateSimpleFilesZip } from "../utils";

const Builder = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { sections, isLoading: sectionsLoading } = useSections();
  const { designs, isLoading: designsLoading, getDesignsBySectionName } = useDesigns();
  const { templates, saveTemplate: saveNewTemplate, updateTemplate, uploadTemplateImage } = useTemplates();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const canvasRef = useRef<DesignCanvasRef | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [activeSections, setActiveSections] = useState<Section[]>([]);
  const [modifiedActiveSections, setModifiedActiveSections] = useState<Section[]>([]);
  const [canvasDesigns, setCanvasDesigns] = useState<CanvasDesigns>({});
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [imagesSidebarOpen, setImagesSidebarOpen] = useState(false);
  const [scriptSidebarOpen, setScriptSidebarOpen] = useState(false);
  const [styleSidebarOpen, setStyleSidebarOpen] = useState(false);
  const [hintsSidebarOpen, setHintsSidebarOpen] = useState(false);
  const [globalScript, setGlobalScript] = useState("");
  const [globalStyles, setGlobalStyles] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const [previewHTML, setPreviewHTML] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);
  const [templateNameError, setTemplateNameError] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [previewMode, setPreviewMode] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [isUserTemplate, setIsUserTemplate] = useState(false);
  const [isUpdatingTemplate, setIsUpdatingTemplate] = useState(false);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [templateNewName, setTemplateNewName] = useState("");
  const [templateDescription, setTemplateDescription] = useState("");
  const [hasSectionsOrderChanged, setHasSectionsOrderChanged] = useState(false);
  const saveDesignsRef = useRef<() => Promise<void>>(null);
  const hasUnsavedChangesRef = useRef<boolean>(false);

  // Get the hints
  const savingWorkHint = hints.find(hint => hint.id === "saving-work")?.content;

  // Toggle sidebar when mobile state changes
  useEffect(() => {
    setSidebarOpen(!isMobile);
    setHintsSidebarOpen(false);
    setImagesSidebarOpen(false);
    setScriptSidebarOpen(false);
    setStyleSidebarOpen(false);
  }, [isMobile]);

  const handleCanvasClick = useCallback(() => {
    if (isMobile && (sidebarOpen || imagesSidebarOpen || scriptSidebarOpen || styleSidebarOpen || hintsSidebarOpen)) {
      setSidebarOpen(false);
      setImagesSidebarOpen(false);
      setScriptSidebarOpen(false);
      setStyleSidebarOpen(false);
      setHintsSidebarOpen(false);
    }
  }, [isMobile, sidebarOpen, imagesSidebarOpen, scriptSidebarOpen, styleSidebarOpen, hintsSidebarOpen]);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate("/login");
    }
  }, [currentUser, authLoading, navigate]);

  // Load template if template ID is in URL
  useEffect(() => {
    const loadTemplate = async () => {
      const templateId = searchParams.get("template");
      if (!templateId || isLoadingTemplate) return;

      try {
        setIsLoadingTemplate(true);
        
        // Find the template in the templates array
        const templateData = templates.find(t => t.id === templateId);
        
        if (!templateData) {
          toast.error("Template not found.", toastStyles.error);
          return;
        }

        // Start with all active sections from the sections context
        const allSections = sections
          .filter((section) => section.active)
          .sort((a, b) => a.order - b.order);

        // Set all sections as active sections
        setActiveSections(allSections);
        setModifiedActiveSections(allSections);

        // Initialize canvas designs with null for all sections
        const loadedDesigns: CanvasDesigns = {};
        allSections.forEach((section) => {
          loadedDesigns[section.name] = null;
        });
        
        if (templateData.canvasDesigns as Template["canvasDesigns"]) {
          Object.entries(templateData.canvasDesigns)
          .filter(([sectionName]) => allSections.some(s => s.name === sectionName))
          .forEach(
            ([sectionName, storedDesign]: [
              string,
              StoredTemplateDesign | null
            ]) => {
              if (storedDesign) {
                // Find the full design from designs array
                const fullDesign = designs.find(
                  (d) => d.id === storedDesign.id
                );
                if (fullDesign) {
                  loadedDesigns[sectionName] = {
                    ...fullDesign,
                    html: storedDesign.html || fullDesign.html,
                    pageSection: storedDesign.pageSection,
                  };
                }
              }
            }
          );
        }

        setCanvasDesigns(loadedDesigns);
        setTemplateName(templateData.name);
        setTemplateDescription(templateData.description || "");
        
        // Set global styles and script from template data if available
        if (templateData.globalStyles) {
          setGlobalStyles(templateData.globalStyles);
        }
        if (templateData.globalScript) {
          setGlobalScript(templateData.globalScript);
        }
        
        // Check if this is the user's template
        if (templateData.userId === currentUser?.id) {
          setIsUserTemplate(true);
        }
      } catch (error) {
        console.error("Error loading template:", error);
        toast.error(
          "Failed to load template. Please try again.",
          toastStyles.error
        );
      } finally {
        setIsLoadingTemplate(false);
      }
    };

    if (sections.length > 0 && designs.length > 0 && templates.length > 0) {
      loadTemplate();
    }
  }, [searchParams, sections, designs, templates, currentUser, isLoadingTemplate]);

  // Only initialize empty canvas if no template is being loaded
  useEffect(() => {
    if (!searchParams.get("template") && sections.length > 0) {
      const filtered = sections
        .filter((section) => section.active)
        .sort((a, b) => a.order - b.order);

      setActiveSections(filtered);
      setModifiedActiveSections(filtered);

      // Initialize canvas designs with null for each section
      const initialCanvasDesigns: CanvasDesigns = {};
      filtered.forEach((section) => {
        initialCanvasDesigns[section.name] = null;
      });
      setCanvasDesigns(initialCanvasDesigns);
    }
  }, [sections, searchParams]);

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, type } = result;

    // Dropped outside a valid dropzone
    if (!destination) return;

    // If dropped outside droppable area or at the same position
    if (!destination || 
      (destination.droppableId === source.droppableId && 
       destination.index === source.index)) {
    return;
  }

    const sourceId = source.droppableId;
    const destId = destination.droppableId;

    // Handle section reordering
    if (type === 'sections' && sourceId === 'sidebar-sections') {
      const reorderedSections = [...modifiedActiveSections].sort((a, b) => a.order - b.order);
      const [removed] = reorderedSections.splice(source.index, 1);
      reorderedSections.splice(destination.index, 0, removed);
      
      // Update orders locally
      const updatedSections = reorderedSections.map((section, index) => ({
        ...section,
        order: index + 1
      }));
      setHasSectionsOrderChanged(true);

      // We're not immediately saving to the backend, that will happen when user confirms
      setModifiedActiveSections(updatedSections);
      // Ensure editability is preserved after reordering
      if (canvasRef.current) {
        // Use requestAnimationFrame to ensure DOM updates are complete
        requestAnimationFrame(() => {
          if (canvasRef.current) {
            canvasRef.current.reapplyEditability();
          }
        });
      }
      
      return;
    } 

    // If source is from sidebar (starts with 'sidebar-')
    if (sourceId.startsWith("sidebar-")) {
      const sectionName = sourceId.replace("sidebar-", "");
      const sectionWithName = activeSections.find(
        (section) => section.name === sectionName
      );
      if (!sectionWithName) return;

      const designIndex = source.index;
      const sectionDesigns = getDesignsBySectionName(sectionWithName.name);

      // If destination is a canvas dropzone (starts with 'canvas-')
      if (destId.startsWith("canvas-")) {
        const canvasSectionName = destId.replace("canvas-", "");

        // Only allow dropping if section names match
        if (sectionName === canvasSectionName) {
          const designToAdd = sectionDesigns[designIndex];

          setCanvasDesigns((prev) => ({
            ...prev,
            [canvasSectionName]: designToAdd,
          }));
          
          // Ensure editability is preserved after adding a design
          if (canvasRef.current) {
            // Use requestAnimationFrame to ensure DOM updates are complete
            requestAnimationFrame(() => {
              if (canvasRef.current) {
                canvasRef.current.reapplyEditability();
              }
            });
          }
        }
      }
    }
  };

  const removeDesignFromCanvas = (sectionName: string) => {
    setCanvasDesigns((prev) => ({
      ...prev,
      [sectionName]: null,
    }));
    
    // Ensure editability is preserved after removing a design
    if (canvasRef.current) {
      // Use requestAnimationFrame to ensure DOM updates are complete
      requestAnimationFrame(() => {
        if (canvasRef.current) {
          canvasRef.current.reapplyEditability();
        }
      });
    }
  };

  const handleGenerateHTML = useCallback(() => {
    // Set loading state to true to show empty modal first
    setIsGeneratingPreview(true);
    setIsPreview(true);

    // Use requestAnimationFrame to prevent blocking the main thread during animation
    requestAnimationFrame(() => {
      // Use setTimeout to allow the modal animation to complete first
      setTimeout(() => {
        // Generate HTML from canvas designs in a separate call stack
        const html = generateHTML(canvasDesigns, modifiedActiveSections, globalStyles, globalScript);
        setPreviewHTML(html);
        setIsGeneratingPreview(false);
      }, 300); // 300ms delay to match the modal fade-in animation
    });
  }, [canvasDesigns, modifiedActiveSections, globalStyles, globalScript]);

  const closePreview = () => {
    setIsPreview(false);
    // Reapply editability after closing preview
    setTimeout(() => {
      if (canvasRef.current) {
        canvasRef.current.reapplyEditability();
      }
    }, 100); // Small delay to ensure DOM is updated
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

  const generatePreviewImage = async () => {
    try {
      if (!iframeRef.current) {
        toast.error("Preview not found. Please try again.", toastStyles.error);
        return;
      }

      const iframe = iframeRef.current;
      setPreviewMode('desktop');
      // Wait for iframe to load
      await new Promise((resolve) => {
        if (iframe.contentDocument?.readyState === "complete") {
          resolve(true);
        } else {
          iframe.onload = () => resolve(true);
        }
      });

      const iframeDocument =
        iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDocument) {
        toast.error(
          "Cannot access preview content. Please try again.",
          toastStyles.error
        );
        return;
      }

      // Add necessary styles
      const style = document.createElement("style");
      style.textContent = `
        body {
          margin: 0 !important;
          padding: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          overflow: hidden !important;
          background-color: rgba(255, 255, 255) !important;
        }
      `;
      iframeDocument.head.appendChild(style);

      // Wait for all images to load
      const images = iframeDocument.getElementsByTagName("img");
      await Promise.all(
        Array.from(images).map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });
        })
      );

      // Add a small delay to ensure everything is rendered
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const options = {
        scale: 0.75,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null, // Transparent background
        width: iframe.clientWidth,
        height: iframe.clientHeight,
        scrollX: 0,
        scrollY: 0,
        windowWidth: iframe.clientWidth,
        windowHeight: iframe.clientHeight,
        x: 0,
        y: 0,
        foreignObjectRendering: false,
        onclone: (clonedDoc: Document) => {
          Array.from(clonedDoc.getElementsByTagName("*")).forEach(
            (element: Element) => {
              if (element instanceof HTMLElement) {
                element.style.opacity = "1";
                element.style.visibility = "visible";
                element.style.color = "rgba(0, 0, 0, 0)";
                element.style.backgroundColor = "rgba(0, 0, 0, 0)";
              }
            }
          );
        },
      };

      try {
        const canvas = await html2canvas(iframeDocument.body, options);
        const dataUrl = canvas.toDataURL("image/png", 1.0);
        setPreviewImage(dataUrl); // Set the preview image state
      } catch (error) {
        console.error("Error during canvas creation:", error);
        toast.error(
          "Failed to create image. Please try again.",
          toastStyles.error
        );
      } finally {
        // Clean up
        if (style.parentNode) {
          style.parentNode.removeChild(style);
        }
      }
    } catch (error) {
      console.error("Error downloading image:", error);
      toast.error(
        "Failed to download image. Please try again.",
        toastStyles.error
      );
    }
  };
  const handleSaveDesigns = useCallback(async (showToast: boolean = true) => {
    if (!currentUser) return;

    try {
      // Set hasUnsavedChanges to false before saving to prevent confirmation dialog
      hasUnsavedChangesRef.current = false;
      
      // Make sure we're saving the latest edited content
      const designsToSave = { ...canvasDesigns };
      // Save the designs
      await saveCanvasDesigns(currentUser.id, designsToSave, globalStyles, globalScript);
      
      if (showToast) {
        toast.success("Designs saved successfully!", toastStyles.success);
      }
    } catch (error) {
      console.error("Error saving designs:", error);
      if (showToast) {
        toast.error(
          "Failed to save designs. Please try again.",
          toastStyles.error
        );
      }
    }
  }, [canvasDesigns, globalStyles, globalScript, currentUser]);
  
  // Add this function to check if all sections are inactive
  const areAllSectionsInactive = useCallback(() => {
    return sections.length > 0 && sections.every((section) => !section.active);
  }, [sections]);

  // Add this function to check if canvas is blank
  const isCanvasBlank = useCallback(() => {
    return Object.values(canvasDesigns).every((design) => design === null);
  }, [canvasDesigns]);

  // Track unsaved changes when canvas designs, global styles, or scripts change
  useEffect(() => {
    if (!isCanvasBlank() && !areAllSectionsInactive()) {
      hasUnsavedChangesRef.current = true;
    }
  }, [canvasDesigns, globalStyles, globalScript, isCanvasBlank, areAllSectionsInactive]);

  // Store the current handleSaveDesigns function in a ref to avoid dependency issues
  useEffect(() => {
    saveDesignsRef.current = () => handleSaveDesigns(true);
  }, [canvasDesigns, globalStyles, globalScript, currentUser, handleSaveDesigns]);

  // Handle browser beforeunload event
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChangesRef.current) {
        // Standard way to show a confirmation dialog when leaving the page
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Handle component unmounting with React Router
  useEffect(() => {
    return () => {
      if (hasUnsavedChangesRef.current) {
        const confirmSave = window.confirm("Canvas might have unsaved changes. Do you want to save?");
        if (confirmSave && saveDesignsRef.current) {
          saveDesignsRef.current();
        }
      }
    };
  }, []);

  const handleGenerateTemplate = async () => {
    if (!currentUser) return;
    await generatePreviewImage();
    setTemplateNameError("");
  };

  const handleSaveTemplate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;

    // Validate template name
    if (!templateNewName.trim()) {
      setTemplateNameError("Please enter a template name");
      return;
    }
    
    // Check if template name already exists
    if (templates.some(template => template.name.toLowerCase() === templateNewName.toLowerCase())) {
      setTemplateNameError("A template with this name already exists");
      return;
    }

    try {
      // Upload the preview image first
      const previewImageUrl = await uploadTemplateImage(
        previewImage!,
        templateNewName
      );
      
      // Then save the template with the image URL
      await saveNewTemplate(
        templateNewName,
        canvasDesigns,
        previewImageUrl,
        templateDescription,
        globalStyles,
        globalScript
      );
      
      setIsUpdatingTemplate(false);
      setIsSavingTemplate(false);
      setTemplateNameError("");
      toast.success("Template saved successfully!", toastStyles.success);
    } catch (error) {
      console.error("Error saving template:", error);
      toast.error(
        "Failed to save template. Please try again.",
        toastStyles.error
      );
      throw new Error("Upload failed");
    }
  };

  // Add this new function to handle downloading React project with global script and styles
  const handleDownloadReactProject = async () => {
    try {
      // Generate the zip file
      const zipBlob = await generateReactProjectZip(
        canvasDesigns,
        modifiedActiveSections,
        globalStyles,
        globalScript
      );

      // Create a URL for the blob
      const url = URL.createObjectURL(zipBlob);

      // Create a temporary anchor element
      const a = document.createElement("a");
      a.href = url;
      a.download = "portfolio-app.zip";

      // Trigger the download
      document.body.appendChild(a);
      a.click();

      // Clean up
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating React project:", error);
      toast.error(
        "Failed to generate React project. Please try again.",
        toastStyles.error
      );
    }
  };

  // Add this new function to handle downloading files zip with global script and styles
  const handleDownloadSeparateFiles = async () => {
    try {
      // Generate the zip file
      const zipBlob = await generateSimpleFilesZip(
        canvasDesigns,
        modifiedActiveSections,
        globalStyles,
        globalScript
      );

      // Create a URL for the blob
      const url = URL.createObjectURL(zipBlob);

      // Create a temporary anchor element
      const a = document.createElement("a");
      a.href = url;
      a.download = "portfolio-files.zip";

      // Trigger the download
      document.body.appendChild(a);
      a.click();

      // Clean up
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating files zip:", error);
      toast.error(
        "Failed to generate files. Please try again.",
        toastStyles.error
      );
    }
  };

  // Add this new function to handle updating existing templates
  const handleUpdateTemplate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;
    
    const templateId = searchParams.get("template");
    if (!templateId || !isUserTemplate) return;
    
    try {
      // Upload preview image if we have one
      let previewImageUrl: string | null = null;
      if (previewImage) {
        previewImageUrl = await uploadTemplateImage(
          previewImage,
          templateName || "updated_template"
        );
      }
      
      // Update the template
      await updateTemplate(
        templateId,
        canvasDesigns,
        previewImageUrl,
        templateDescription,
        globalStyles,
        globalScript
      );
      
      setIsUpdatingTemplate(false);
      setIsSavingTemplate(false);
      
      toast.success("Template updated successfully!", toastStyles.success);
    } catch (error) {
      console.error("Error updating template:", error);
      toast.error(
        "Failed to update template. Please try again.",
        toastStyles.error
      );
    }
  };

  // Add keyboard shortcuts for save (Ctrl+S) and preview (Ctrl+P)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Ctrl+S
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (!areAllSectionsInactive() && !isCanvasBlank()) {
          handleSaveDesigns();
        }
      }
      // Check for Ctrl+P
      else if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        if (!isCanvasBlank() && !areAllSectionsInactive()) {
          handleGenerateHTML();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleSaveDesigns, handleGenerateHTML, areAllSectionsInactive, isCanvasBlank]);

  // Add this useEffect to write content to iframe when previewHTML changes
  useEffect(() => {
    if (iframeRef.current && previewHTML && !isGeneratingPreview) {
      const iframe = iframeRef.current;
      const iframeDocument = iframe.contentWindow?.document;
      
      if (iframeDocument) {
        iframeDocument.open();
        iframeDocument.write(previewHTML);
        iframeDocument.close();
      }
    }
  }, [previewHTML, isGeneratingPreview]);

  const loading = authLoading || sectionsLoading || designsLoading;

  if (loading) {
    return <Loading />;
  }

  return (
    <>
      <title>Builder - Portfolio Builder</title>
      <meta name="description" content="Builder is a place where you can drag and drop your designs and edit them to create your portfolio" />
      <DragDropContext onDragEnd={handleDragEnd}>
        <div
          className={`flex flex-col h-[91dvh] ${
            isMobile ? "pt-16 pb-14 h-[97dvh]" : "mt-14"
          }`}
        >
          <div className="flex-1 flex overflow-y-auto overflow-x-hidden relative">
            {/* Canvas Component */}
            <div
              onClick={handleCanvasClick}
              className={`flex-1 transition-all duration-300 ${
                sidebarOpen || imagesSidebarOpen || scriptSidebarOpen || styleSidebarOpen || hintsSidebarOpen
                  ? isMobile
                    ? "h-[55vh]"
                    : imagesSidebarOpen
                    ? "md:ml-[29rem] max-w-[calc(100vw-29rem)]"
                    : scriptSidebarOpen || styleSidebarOpen
                    ? "md:ml-[34rem] max-w-[calc(100vw-34rem)]"
                    : "md:ml-[25rem] max-w-[calc(100vw-25rem)]"
                  : isMobile
                  ? "h-full"
                  : "ml-14 max-w-[calc(100vw-3.5rem)]"
              }`}
            >
              {/* Use memoized canvas component to prevent re-renders */}
              <DesignCanvas
                ref={canvasRef}
                activeSections={modifiedActiveSections}
                canvasDesigns={canvasDesigns}
                removeDesignFromCanvas={removeDesignFromCanvas}
                setCanvasDesigns={setCanvasDesigns}
                setGlobalStyles={setGlobalStyles}
                setGlobalScript={setGlobalScript}
                isSidebarOpen={sidebarOpen || imagesSidebarOpen || scriptSidebarOpen || styleSidebarOpen || hintsSidebarOpen}
              />
            </div>

            {/* Sidebar Component */}
            <BuilderSidebar
              activeSections={activeSections}
              modifiedActiveSections={modifiedActiveSections}
              setModifiedActiveSections={setModifiedActiveSections}
              sidebarOpen={sidebarOpen}
              imagesSidebarOpen={imagesSidebarOpen}
              scriptSidebarOpen={scriptSidebarOpen}
              styleSidebarOpen={styleSidebarOpen}
              hintsSidebarOpen={hintsSidebarOpen}
              globalScript={globalScript}
              globalStyles={globalStyles}
              canvasRef={canvasRef}
              hasSectionsOrderChanged={hasSectionsOrderChanged}
              setHasSectionsOrderChanged={setHasSectionsOrderChanged}
              saveDesigns={handleSaveDesigns}
              canvasDesigns={canvasDesigns}
              setCanvasDesigns={setCanvasDesigns}
              onToggleHintsSidebar={() => {
                setHintsSidebarOpen(!hintsSidebarOpen);
                if (!hintsSidebarOpen) {
                  setSidebarOpen(false);
                  setImagesSidebarOpen(false);
                  setScriptSidebarOpen(false);
                  setStyleSidebarOpen(false);
                }
                requestAnimationFrame(() => {
                  if (canvasRef.current) {
                    canvasRef.current.reapplyEditability();
                  }
                });
              }}
              onToggleImagesSidebar={() => {
                setImagesSidebarOpen(!imagesSidebarOpen);
                if (!imagesSidebarOpen) {
                  setSidebarOpen(false);
                  setScriptSidebarOpen(false);
                  setStyleSidebarOpen(false);
                  setHintsSidebarOpen(false);
                }
                // Use a layout effect to ensure contenteditable is preserved
                // This runs synchronously after DOM mutations but before browser paint
                requestAnimationFrame(() => {
                  if (canvasRef.current) {
                    canvasRef.current.reapplyEditability();
                  }
                });
              }}
              onToggleSidebar={() => {
                setSidebarOpen(!sidebarOpen);
                if (!sidebarOpen) {
                  setImagesSidebarOpen(false);
                  setScriptSidebarOpen(false);
                  setStyleSidebarOpen(false);
                  setHintsSidebarOpen(false);
                }
                // Use a layout effect to ensure contenteditable is preserved
                // This runs synchronously after DOM mutations but before browser paint
                requestAnimationFrame(() => {
                  if (canvasRef.current) {
                    canvasRef.current.reapplyEditability();
                  }
                });
              }}
              onToggleScriptSidebar={() => {
                setScriptSidebarOpen(!scriptSidebarOpen);
                if (!scriptSidebarOpen) {
                  setSidebarOpen(false);
                  setImagesSidebarOpen(false);
                  setStyleSidebarOpen(false);
                  setHintsSidebarOpen(false);
                }
                requestAnimationFrame(() => {
                  if (canvasRef.current) {
                    canvasRef.current.reapplyEditability();
                  }
                });
              }}
              onToggleStyleSidebar={() => {
                setStyleSidebarOpen(!styleSidebarOpen);
                if (!styleSidebarOpen) {
                  setSidebarOpen(false);
                  setImagesSidebarOpen(false);
                  setScriptSidebarOpen(false);
                  setHintsSidebarOpen(false);
                }
                requestAnimationFrame(() => {
                  if (canvasRef.current) {
                    canvasRef.current.reapplyEditability();
                  }
                });
              }}
              onGlobalScriptChange={setGlobalScript}
              onGlobalStylesChange={setGlobalStyles}
              isMobile={isMobile}
            />

            {/* Action Buttons */}
            {!loading && (
              <div className="fixed bottom-4 right-4 max-md:bottom-24 max-md:right-4 flex gap-2 z-50">
                <div className="relative">
                  <Tooltip content="Save your current design (Ctrl+S)" direction="top">
                    <button
                      type="button"
                      onClick={() => handleSaveDesigns()}
                      disabled={areAllSectionsInactive() || isCanvasBlank()}
                      className={`bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium py-3 px-5 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 ${
                        areAllSectionsInactive() || isCanvasBlank()
                          ? "opacity-50 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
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
                          d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                        />
                      </svg>
                      <span className="hidden md:inline">Save</span>
                    </button>
                  </Tooltip>
                  <div className="absolute -top-2 -left-2">
                    <HintIcon 
                      content={savingWorkHint} 
                      direction="top" 
                      iconSize={16}
                    />
                  </div>
                </div>

                <Tooltip
                  content="Preview your portfolio (Ctrl+P)"
                  direction="top"
                  isActive={isPreview}
                >
                  <button
                    type="button"
                    onClick={handleGenerateHTML}
                    disabled={isCanvasBlank() || areAllSectionsInactive()}
                    className={`bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-3 px-5 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 ${
                      isCanvasBlank() || areAllSectionsInactive()
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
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
                </Tooltip>
              </div>
            )}
          </div>

          {/* Template Name Input Modal */}
          <Modal
            isOpen={isSavingTemplate || isUpdatingTemplate}
            onClose={() => {
              setIsSavingTemplate(false);
              setIsUpdatingTemplate(false);
              setTemplateNameError("");
            }}
            title={isUpdatingTemplate ? "Update Template" : "Save as Template"}
          >
            <form className="p-4" onSubmit={isUpdatingTemplate ? handleUpdateTemplate : handleSaveTemplate}>
              <div className="mb-4 font-proxima-nova">
                {isUserTemplate && isUpdatingTemplate ? (
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-gray-600 dark:text-gray-300">Template name</label>
                    <div className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-md">
                      {templateName}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      You are updating an existing template
                    </p>
                  </div>
                ) : (
                  <>
                    <label className="text-sm text-gray-600 dark:text-gray-300 mb-1 block">Template name</label>
                    <input
                      type="text"
                      value={templateNewName}
                      onChange={(e) => {
                        const newName = e.target.value;
                        setTemplateNewName(newName);
                        
                        // Validate against existing template names
                        if (newName.trim() === "") {
                          setTemplateNameError("Please enter a template name");
                        } else if (templates.some(template => template.name.toLowerCase() === newName.toLowerCase())) {
                          setTemplateNameError("A template with this name already exists");
                        } else {
                          setTemplateNameError("");
                        }
                      }}
                      placeholder="Enter a new template name"
                      className={`w-full px-3 py-2 border bg-gray-50 text-gray-900 ${
                        templateNameError
                          ? "border-red-500 dark:border-red-500"
                          : "border-gray-300 dark:border-gray-600"
                      } rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white`}
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Template name must be unique
                    </p>
                    {templateNameError && (
                      <p className="mt-1 text-sm text-red-500 dark:text-red-400">
                        {templateNameError}
                      </p>
                    )}
                  </>
                )}

                <label className="text-sm text-gray-600 dark:text-gray-300 mb-1 block mt-4">Description</label>
                <input
                  type="text"
                  value={templateDescription}
                  onChange={(e) => {
                    setTemplateDescription(e.target.value);
                  }}
                  placeholder="Enter a description for your template"
                  className="w-full px-3 py-2 border bg-gray-50 text-gray-900 border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="font-proxima-nova mb-4 bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-sm my-2 leading-4">Preview:</p>
                <img
                  src={previewImage!}
                  alt="preview image"
                  className="object-center object-cover"
                />
              </div>
              <div className="flex justify-end gap-2 font-proxima-nova">
                <button
                  type="button"
                  onClick={() => {
                    setIsUpdatingTemplate(false);
                    setIsSavingTemplate(false);
                    setTemplateNameError("");
                  }}
                  className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-lg text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 cursor-pointer"
                >
                  Cancel
                </button>
                {isUserTemplate && isUpdatingTemplate ? (
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-lg text-white rounded-md transition-colors duration-200 cursor-pointer"
                  >
                    Update Template
                  </button>
                ) : isSavingTemplate ? (
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-lg text-white rounded-md transition-colors duration-200 cursor-pointer"
                  >
                    Save Template
                  </button>
                ) : null}
              </div>
            </form>
          </Modal>

          {/* Preview Modal */}
          {!loading && (
            <AnimatePresence>
              {isPreview && (
                <motion.div
                  className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-99998 p-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.2,
                    ease: "easeInOut",
                  }}
                >
                  {/* Floating action buttons - Horizontal for mobile and tablet */}
                  <div className="absolute flex flex-row-reverse gap-2 top-4 right-4 lg:flex-col lg:gap-3 lg:top-14 lg:right-10 z-20 animate-float-in transition-delay-500 opacity-0 animation-fill-mode-forwards">
                    <Tooltip
                      content="Close preview"
                      direction="left"
                      isActive={false}
                    >
                      <button
                        type="button"
                        onClick={closePreview}
                        className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
                        aria-label="Close Preview"
                      >
                        <FiX className="h-5 w-5 lg:h-7 lg:w-7" />
                      </button>
                    </Tooltip>

                    <Tooltip
                      content="Download single HTML file"
                      direction="left"
                      isActive={false}
                    >
                      <button
                        type="button"
                        onClick={downloadHTML}
                        className="bg-gradient-to-tr from-red-700 via-orange-500 to-yellow-400 hover:from-red-800 hover:via-orange-600 hover:to-yellow-500 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
                        aria-label="Download HTML"
                      >
                        <PiFileHtmlDuotone className="h-5 w-5 lg:h-7 lg:w-7" />
                      </button>
                    </Tooltip>

                    <Tooltip
                      content="Download separate HTML, CSS, and JS files"
                      direction="left"
                      isActive={false}
                    >
                      <button
                        type="button"
                        onClick={handleDownloadSeparateFiles}
                        className="bg-gradient-to-tr from-teal-900 via-emerald-600 to-cyan-400 hover:from-teal-950 hover:via-emerald-700 hover:to-cyan-500 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
                        aria-label="Download Separate Files"
                      >
                        <PiFileZipDuotone className="h-5 w-5 lg:h-7 lg:w-7" />
                      </button>
                    </Tooltip>

                    <Tooltip
                      content="Download React v19 + Vite + TS project with Tailwind CSS v4"
                      direction="left"
                      isActive={false}
                    >
                      <button
                        type="button"
                        onClick={handleDownloadReactProject}
                        className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
                        aria-label="Download React Project"
                      >
                        <FaReact className="h-5 w-5 lg:h-7 lg:w-7" />
                      </button>
                    </Tooltip>

                    {isUserTemplate && (
                      <Tooltip
                        content="Update existing template"
                        direction="left"
                        isActive={false}
                      >
                        <button
                          type="button"
                          onClick={async () => {
                            await handleGenerateTemplate();
                            setIsUpdatingTemplate(true);
                          }}
                          className="bg-gradient-to-tr from-emerald-700 via-green-600 to-lime-500 hover:from-emerald-800 hover:via-green-700 hover:to-lime-500 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
                          aria-label="Update Template"
                        >
                          <MdOutlineSystemUpdateAlt className="h-5 w-5 lg:h-7 lg:w-7" />
                        </button>
                      </Tooltip>
                    )}
                    
                    <Tooltip
                      content="Save as new template"
                      direction="left"
                      isActive={false}
                    >
                      <button
                        type="button"
                        onClick={async () => {
                          await handleGenerateTemplate();
                          setIsSavingTemplate(true);
                        }}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
                        aria-label="Save as Template"
                      >
                        <MdOutlineSave className="h-5 w-5 lg:h-7 lg:w-7" />
                      </button>
                    </Tooltip>
                  </div>

                  {/* Full-size iframe without header padding */}
                  <motion.div
                    className="relative w-[95%] md:w-[90%] lg:-left-5 lg:w-[90%] h-[90%] bg-white dark:bg-gray-900 rounded-md shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col"
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: "spring",
                      damping: 30,
                      stiffness: 250,
                      duration: 0.4,
                      delay: 0.1,
                    }}
                    layoutId="preview-container"
                  >
                    {/* Responsive view buttons */}
                    <div className="flex items-center justify-center space-x-3 py-1.5 bg-gray-200 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 max-lg:hidden">
                      <Tooltip content="Mobile view" direction="bottom">
                        <button
                          type="button"
                          onClick={() => setPreviewMode('mobile')}
                          className={`p-1.5 rounded-md transition-all cursor-pointer ${
                            previewMode === 'mobile' 
                              ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-400 dark:ring-indigo-500/30' 
                              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          }`}
                          aria-label="Mobile View"
                        >
                          <FaMobileAlt size={18} />
                        </button>
                      </Tooltip>
                      <Tooltip content="Tablet view" direction="bottom">
                        <button
                          type="button"
                          onClick={() => setPreviewMode('tablet')}
                          className={`p-1.5 rounded-md transition-all cursor-pointer ${
                            previewMode === 'tablet' 
                              ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-400 dark:ring-indigo-500/30' 
                              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          }`}
                          aria-label="Tablet View"
                        >
                          <FaTabletAlt size={18} />
                        </button>
                      </Tooltip>
                      <Tooltip content="Desktop view" direction="bottom">
                        <button
                          type="button"
                          onClick={() => setPreviewMode('desktop')}
                          className={`p-1.5 rounded-md transition-all cursor-pointer ${
                            previewMode === 'desktop' 
                              ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-400 dark:ring-indigo-500/30' 
                              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          }`}
                          aria-label="Desktop View"
                        >
                          <FaDesktop size={18} />
                        </button>
                      </Tooltip>
                    </div>
                    
                    {/* Iframe container with responsive sizing */}
                    <div className="flex-1 overflow-y-auto flex justify-center bg-gray-300 dark:bg-gray-700">
                      <div 
                        className={`h-full transition-all duration-300 ${
                          previewMode === 'mobile' 
                            ? 'w-[375px]' 
                            : previewMode === 'tablet' 
                            ? 'w-[768px]' 
                            : 'w-full'
                        }`}
                      >
                        {isGeneratingPreview ? (
                          <div className="flex items-center justify-center h-full">
                            <Loading message="Generating preview..." />
                          </div>
                        ) : (
                          <iframe
                            ref={iframeRef}
                            title="Portfolio Preview"
                            className="w-full h-full border-0"
                            sandbox="allow-scripts allow-same-origin"
                          />
                        )}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </DragDropContext>
    </>
  );
};

export default Builder;
