import Editor from "@monaco-editor/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { emmetCSS, emmetHTML } from "emmet-monaco-es";
// @ts-expect-error - Monaco types are complex and handled by @monaco-editor/react
import * as monaco from "monaco-editor";
import { CiSaveUp2 } from "react-icons/ci";
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiMaximize, FiMinimize } from "react-icons/fi";
import {
  ImperativePanelHandle,
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from "react-resizable-panels";
import { useTheme } from "../../context";
import { useScrollPosition, useMediaQuery } from "../../hooks";
import { DesignEditorProps } from "../../types";
import { Modal, Tooltip } from "../common";
import { MdComputer, MdSmartphone, MdTabletMac } from "react-icons/md";

// Extend Window interface for Monaco
declare global {
  interface Window {
    monaco: typeof monaco;
  }
}

// Custom resize handle component
const ResizeHandle = () => {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <PanelResizeHandle
      className={`w-0.5 hover:bg-indigo-400 bg-gray-300 dark:bg-gray-600 transition-colors duration-150 cursor-col-resize flex items-center justify-center ${
        isDragging ? "bg-indigo-500 dark:bg-indigo-600" : ""
      }`}
      onDragging={setIsDragging}
    >
      <div className="w-0 h-8 rounded-full bg-gray-400 dark:bg-gray-500" />
    </PanelResizeHandle>
  );
};

// Performance monitoring hook
const usePanelPerformance = () => {
  const [performanceMetrics, setMetrics] = useState({
    lastResizeTime: 0,
    averageResizeTime: 0,
    resizeCount: 0,
  });

  const updateMetrics = (startTime: number) => {
    const endTime = performance.now();
    const duration = endTime - startTime;
    setMetrics((prev) => ({
      lastResizeTime: duration,
      averageResizeTime:
        (prev.averageResizeTime * prev.resizeCount + duration) /
        (prev.resizeCount + 1),
      resizeCount: prev.resizeCount + 1,
    }));
  };

  return { performanceMetrics, updateMetrics };
};

const DesignEditor = ({
  name,
  setName,
  html,
  setHtml,
  sectionId,
  setSectionId,
  active,
  setActive,
  sections,
  onSubmit,
  isSubmitting,
  submitButtonText,
  onCancel,
  onBackToEditor,
  fieldErrors,
  showForm,
  setShowForm,
  isEdit = false,
}: DesignEditorProps) => {
  // const [isEditorReady, setIsEditorReady] = useState(false);
  const [isEditorCollapsed, setIsEditorCollapsed] = useState(false);
  const [isPreviewCollapsed, setIsPreviewCollapsed] = useState(false);
  const [responsiveMode, setResponsiveMode] = useState<"desktop" | "tablet" | "mobile" | "custom">("desktop");
  const [previewWidth, setPreviewWidth] = useState<number | null>(null);
  const editorPanelRef = useRef<ImperativePanelHandle>(null);
  const previewPanelRef = useRef<ImperativePanelHandle>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery("(max-width: 768px)");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [iframeError, setIframeError] = useState<string | null>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [actualPreviewWidth, setActualPreviewWidth] = useState<number>(0);

  const { theme, toggleTheme } = useTheme();
  const [isDarkMode, setIsDarkMode] = useState(theme === "dark");

  // Track scroll position for the preview panel
  const previewScrollPosition = useScrollPosition(
    previewRef as React.RefObject<HTMLElement>
  );

  useEffect(() => {
    if (isMobile) {
      // Set the editor to be maximized on mobile
      if (editorPanelRef.current && previewPanelRef.current) {
        editorPanelRef.current.resize(100);
        previewPanelRef.current.resize(0);
        setIsEditorCollapsed(false);
        setIsPreviewCollapsed(true);
      }
    }
  }, [isMobile]);

  // Log scroll positions (optional, for debugging)
  useEffect(() => {
    console.log("Preview scroll position:", previewScrollPosition);
  }, [previewScrollPosition]);

  useEffect(() => {
    if (theme === "dark") {
      setIsDarkMode(true);
    } else {
      setIsDarkMode(false);
    }
  }, [theme, toggleTheme]);

  const editorOptions: monaco.editor.IStandaloneEditorConstructionOptions = {
    minimap: { enabled: false },
    fontSize: 14,
    fontFamily: "font-mono",
    wordWrap: "on",
    automaticLayout: true,
    scrollBeyondLastLine: false,
    lineNumbers: "on",
    renderWhitespace: "selection",
    tabSize: 2,
    formatOnPaste: true,
    formatOnType: true,
    quickSuggestions: {
      other: true,
      comments: true,
      strings: true,
      snippets: true,
      selectors: true,
      whitespace: true,
    },
    autoDetectHighContrast: true,
    suggestOnTriggerCharacters: true,
    acceptSuggestionOnEnter: "on",
    tabCompletion: "on",
    snippetSuggestions: "top",
    wordBasedSuggestions: "matchingDocuments",
    parameterHints: {
      enabled: true,
    },
    bracketPairColorization: {
      enabled: true,
    },
    guides: {
      indentation: true,
      bracketPairs: true,
    },
    wrappingStrategy: "advanced",
  };

  const handleEditorDidMount = (
    editor: monaco.editor.IStandaloneCodeEditor
  ) => {
    editorRef.current = editor;
    emmetHTML(window.monaco);
    emmetCSS(window.monaco);
    // setIsEditorReady(true);

    // Set up scroll tracking for the editor
    const editorDom = editor.getDomNode();
    if (editorDom) {
      editorDom.addEventListener(
        "scroll",
        () => {
          console.log("Editor scroll position:", {
            x: editorDom.scrollLeft,
            y: editorDom.scrollTop,
          });
        },
        { passive: true }
      );
    }
  };

  // Toggle functions for the panels
  const [lastLayout, setLastLayout] = useState<number[] | null>(null);
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);
  const [isEditorMaximized, setIsEditorMaximized] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const maximizeEditor = () => {
    if (editorPanelRef.current && previewPanelRef.current) {
      // Store current layout before maximizing
      setLastLayout([
        editorPanelRef.current.getSize(),
        previewPanelRef.current.getSize(),
      ]);
      editorPanelRef.current.resize(100);
      previewPanelRef.current.resize(0);
      setIsEditorCollapsed(false);
      setIsPreviewCollapsed(true);
    }
  };

  const maximizePreview = useCallback(() => {
    if (editorPanelRef.current && previewPanelRef.current) {
      // Store current layout before maximizing
      setLastLayout([
        editorPanelRef.current.getSize(),
        previewPanelRef.current.getSize(),
      ]);
      editorPanelRef.current.resize(0);
      previewPanelRef.current.resize(100);
      setIsEditorCollapsed(true);
      setIsPreviewCollapsed(false);
    }
  }, []);
  const resetPanels = useCallback(() => {
    if (editorPanelRef.current && previewPanelRef.current) {
      if (lastLayout) {
        // Restore previous layout
        editorPanelRef.current.resize(lastLayout[0]);
        previewPanelRef.current.resize(lastLayout[1]);
      } else {
        // Default to 50/50 split
        editorPanelRef.current.resize(50);
        previewPanelRef.current.resize(50);
      }
      setIsEditorMaximized(false);
      setIsPreviewMaximized(false);
      setIsEditorCollapsed(false);
      setIsPreviewCollapsed(false);
    }
  }, [lastLayout]);

  const handleTogglePreview = useCallback(() => {
    if (isPreviewMaximized) {
      resetPanels(); // Restore both panels
    } else {
      maximizePreview(); // Maximize preview
    }
    setIsPreviewMaximized(!isPreviewMaximized);
  }, [isPreviewMaximized, maximizePreview, resetPanels]);

  const handleToggleEditor = useCallback(() => {
    if (isEditorMaximized) {
      resetPanels(); // Restore both panels
    } else {
      maximizeEditor(); // Maximize Editor
    }
    setIsEditorMaximized(!isEditorMaximized);
  }, [isEditorMaximized, resetPanels]);

  const { updateMetrics } = usePanelPerformance();

  // Add keyboard shortcuts
  const toggleFullScreen = useCallback(() => {
    const navBar = document.querySelector("nav");
    if (!document.fullscreenElement) {
      // Enter full screen
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable full-screen: ${err.message}`);
      });
      setTimeout(() => {
        setIsFullScreen(true);
      }, 100);
      // Hide navbar with transition
      if (navBar) {
        navBar.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        navBar.style.opacity = "0";
        navBar.style.transform = "translateY(-100%)";
        navBar.style.pointerEvents = "none";
      }
    } else {
      // Exit full screen
      if (document.exitFullscreen) {
        setTimeout(() => {
          document.exitFullscreen();
          setIsFullScreen(false);
          // Show navbar with transition
          if (navBar) {
            navBar.style.transition = "opacity 0.3s ease, transform 0.3s ease";
            navBar.style.opacity = "1";
            navBar.style.transform = "translateY(0)";
            navBar.style.pointerEvents = "auto";
          }
        }, 100)
      }
    }
  }, []);

  // Function to handle save button click
  const handleSaveClick = useCallback(() => {
    if (isEdit) {
      // If it's an edit, call onSubmit directly
      const event = {
        preventDefault: () => {},
      } as React.FormEvent;
      onSubmit(event);
    } else {
      // Otherwise open the modal form
      setShowForm(true);
    }
  }, [isEdit, onSubmit, setShowForm]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "e") {
        e.preventDefault();
        handleToggleEditor();
      } else if (e.ctrlKey && e.key === "p") {
        e.preventDefault();
        handleTogglePreview();
      } else if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        handleSaveClick();
      } else if (e.key === "F11") {
        e.preventDefault();
        toggleFullScreen();
      } else if (e.key === "Escape" && document.fullscreenElement) {
        e.preventDefault();
        document.exitFullscreen();
      }
    };

    const handleFullScreenChange = () => {
      const navBar = document.querySelector("nav");
      const isFullScreenNow = !!document.fullscreenElement;
      setIsFullScreen(isFullScreenNow);

      if (navBar) {
        navBar.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        if (isFullScreenNow) {
          navBar.style.opacity = "0";
          navBar.style.transform = "translateY(-100%)";
          navBar.style.pointerEvents = "none";
        } else {
          navBar.style.opacity = "1";
          navBar.style.transform = "translateY(0)";
          navBar.style.pointerEvents = "auto";
        }
      }
    };

    const restoreNavbar = () => {
      const navBar = document.querySelector("nav");
      if (navBar) {
        navBar.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        navBar.style.opacity = "1";
        navBar.style.transform = "translateY(0)";
        navBar.style.pointerEvents = "auto";
      }
      document.exitFullscreen();
      setIsFullScreen(false);
    };

    document.addEventListener("fullscreenchange", handleFullScreenChange);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      restoreNavbar();
      document.removeEventListener("fullscreenchange", handleFullScreenChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleToggleEditor, handleTogglePreview, toggleFullScreen, handleSaveClick]);

  // Use ResizeObserver to track the actual width of the preview container
  useEffect(() => {
    if (!previewContainerRef.current) return;
    
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = Math.round(entry.contentRect.width);
        setActualPreviewWidth(width);
      }
    });
    
    resizeObserver.observe(previewContainerRef.current);
    
    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Handle responsive mode changes
  const handleResponsiveChange = (mode: "desktop" | "tablet" | "mobile") => {
    setResponsiveMode(mode);
    switch(mode) {
      case "mobile":
        setPreviewWidth(375);
        break;
      case "tablet":
        setPreviewWidth(768);
        break;
      case "desktop":
        setPreviewWidth(null);
        break;
    }
  };

  // Get display width for the input field
  const getDisplayWidth = useCallback(() => {
    if (responsiveMode === "desktop") {
      return actualPreviewWidth;
    }
    return previewWidth || "";
  }, [responsiveMode, previewWidth, actualPreviewWidth]);

  const handleCustomWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const width = parseInt(e.target.value);
    if (!isNaN(width) && width > 0) {
      setPreviewWidth(width);
      setResponsiveMode("custom");
    }
  };

  // Update iframe content when HTML changes
  useEffect(() => {
    if (iframeRef.current) {
      setIsIframeLoading(true);
      setIframeError(null);
      
      const iframe = iframeRef.current;
      const iframeDocument = iframe.contentDocument || iframe.contentWindow?.document;
      
      if (iframeDocument) {
        try {
          // Write the HTML content to the iframe
          iframeDocument.open();
          
          // Create complete HTML document with Tailwind CSS
          const completeHtml = `
            <!DOCTYPE html>
            <html lang="en" class="${isDarkMode ? 'dark' : ''}">
              <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
                <style>
                  body {
                    margin: 0;
                    padding: 0;
                  }
                  
                  .dark {
                    color-scheme: dark;
                  }
                  
                  .dark body {
                    background-color: #1f2937;
                    color: #f3f4f6;
                  }
                  
                  /* Loading animation */
                  @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                  }
                  
                  body {
                    animation: fadeIn 0.3s ease-in-out;
                  }
                </style>
                <script>
                  // Notify parent when iframe is fully loaded
                  window.onload = function() {
                    window.parent.postMessage('iframe-loaded', '*');
                  };
                </script>
              </head>
              <body>
                ${html}
              </body>
            </html>
          `;
          
          iframeDocument.write(completeHtml);
          iframeDocument.close();
        } catch (error) {
          console.error("Error updating iframe:", error);
          setIframeError("Failed to render preview");
        }
      }
    }
  }, [html, isDarkMode]);
  
  // Listen for iframe load events
  useEffect(() => {
    const handleIframeLoaded = (event: MessageEvent) => {
      if (event.data === 'iframe-loaded') {
        setIsIframeLoading(false);
      }
    };
    
    window.addEventListener('message', handleIframeLoaded);
    
    // Set a timeout to stop showing loading state even if the event doesn't fire
    const timeout = setTimeout(() => {
      setIsIframeLoading(false);
    }, 1000);
    
    return () => {
      window.removeEventListener('message', handleIframeLoaded);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div className={`${isFullScreen ? 'mt-3' : 'mt-16'} bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full h-full`}>
      <div>
        <div className="flex justify-between items-center mb-4">
          <button type="button" onClick={onCancel} aria-label="Back to Designs" className="hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-full transition-colors">
            <FiArrowLeft className="text-2xl cursor-pointer text-gray-600 dark:text-gray-300" />
          </button>
          <h2 className="text-xl font-montserrat font-semibold text-gray-800 dark:text-white">
            Edit HTML Content
          </h2>
        </div>

        <div className="border border-gray-300 dark:border-gray-600 rounded-md overflow-hidden shadow-md">
          <PanelGroup
            direction="horizontal"
            className="h-full"
            onLayout={(sizes: number[]) => {
              const startTime = performance.now();
              requestAnimationFrame(() => {
                updateMetrics(startTime);
                // Local debounce implementation
                const container = document.querySelector(
                  ".react-resizable-panels"
                );
                if (container) {
                  // Use CSS transforms for performance
                  container.querySelectorAll(".panel").forEach((panel, i) => {
                    (panel as HTMLElement).style.transform = `translateX(${
                      i > 0 ? sizes.slice(0, i).reduce((a, b) => a + b, 0) : 0
                    }%)`;
                  });
                }
              });
            }}
          >
            {/* Editor Panel */}
            <Panel
              ref={editorPanelRef}
              defaultSize={50}
              minSize={20}
              collapsible={true}
              onCollapse={() => setIsEditorCollapsed(true)}
              onExpand={() => setIsEditorCollapsed(false)}
              className="transition-all duration-300"
            >
              <div className={`relative bg-white dark:bg-gray-800`}>
                <div className="flex justify-between bg-gray-100 dark:bg-gray-700 h-10 sticky top-0 z-10">
                  <div className="flex flex-row justify-start items-center">
                    {name && (
                      <h2 className="h-full p-2 px-4 text-neutral-600 dark:text-gray-200 font-sans italic bg-gray-200 dark:bg-gray-600 border-r-2 rounded-e border-gray-300 dark:border-gray-500 max-lg:hidden text-nowrap">
                        {name}.html
                      </h2>
                    )}
                    <Tooltip
                      content={
                        isEditorMaximized
                          ? "Restore Editor (Ctrl + E)"
                          : "Maximize Editor (Ctrl + E)"
                      }
                      direction={name ? "bottom" : "right"}
                    >
                      <button
                        type="button"
                        onClick={handleToggleEditor}
                        className={`mx-2 mb-2 h-5 p-1 py-3 rounded-md transition-all duration-200 cursor-pointer ${
                          isEditorMaximized
                            ? "bg-indigo-100 dark:bg-gray-600 hover:bg-indigo-200 dark:hover:bg-gray-500"
                            : "hover:bg-gray-300 dark:hover:bg-gray-600"
                        }`}
                        aria-label={`${
                          isEditorMaximized
                            ? "Restore Editor (Ctrl+E)"
                            : "Maximize Editor (Ctrl+E)"
                        }`}
                      >
                        {isEditorMaximized ? (
                          <FiChevronLeft
                            size={18}
                            className="-mt-2 text-indigo-600 dark:text-indigo-200"
                          />
                        ) : (
                          <FiChevronRight size={18} className="-mt-2" />
                        )}
                      </button>
                    </Tooltip>
                  </div>
                  <div className="flex flex-row justify-end items-center gap-1">
                    <Tooltip
                      content={
                        isFullScreen
                          ? "Exit Full Screen (F11)"
                          : "Enter Full Screen (F11)"
                      }
                      direction="bottom"
                    >
                      <button
                        type="button"
                        onClick={toggleFullScreen}
                        className={`mx-1 mb-2 h-5 p-1 py-3 rounded-md transition-all duration-200 cursor-pointer ${
                          isFullScreen
                            ? "bg-indigo-100 dark:bg-gray-600 hover:bg-indigo-200 dark:hover:bg-gray-500"
                            : "hover:bg-gray-300 dark:hover:bg-gray-600"
                        }`}
                        aria-label={`${
                          isFullScreen
                            ? "Exit Full Screen (F11)"
                            : "Enter Full Screen (F11)"
                        }`}
                      >
                        {isFullScreen ? (
                          <FiMinimize
                            size={18}
                            className="-mt-2 text-indigo-600 dark:text-indigo-200"
                          />
                        ) : (
                          <FiMaximize size={18} className="-mt-2" />
                        )}
                      </button>
                    </Tooltip>
                    <Tooltip
                      content="Save Design (Ctrl + S)"
                      direction="bottom"
                    >
                      <button
                        type="button"
                        onClick={handleSaveClick}
                        disabled={!html.trim()}
                        className={`h-5 p-5 py-4 mx-1 rounded-md bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white transition-all duration-300
                            ${
                              !html.trim()
                                ? "cursor-not-allowed opacity-50"
                                : "cursor-pointer shadow-md hover:shadow-lg"
                            } text-center flex flex-row items-center justify-center`}
                      >
                        <CiSaveUp2 size={25} className="-ms-2 me-2" />
                        <p className="dark:text-white-500 font-semibold -me-1.5">
                          Save
                        </p>
                      </button>
                    </Tooltip>
                  </div>
                </div>
                <div className="h-full">
                  <Editor
                    height={
                      isFullScreen
                        ? "calc(100vh - 9.5rem)"
                        : "calc(100vh - 12.7rem)"
                    }
                    defaultLanguage="html"
                    value={html}
                    onChange={(value) => setHtml(value || "")}
                    theme={isDarkMode ? "vs-dark" : "light"}
                    options={editorOptions}
                    onMount={handleEditorDidMount}
                  />
                </div>
              </div>
            </Panel>
            <ResizeHandle />

            {/* Collapsed Editor State */}
            {isEditorCollapsed && (
              <div
                className="w-[5%] flex items-center justify-center bg-gray-50 dark:bg-gray-800 border-r border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
                onClick={resetPanels}
                role="button"
                tabIndex={0}
              >
                <div className="transform -rotate-90 text-gray-500 dark:text-gray-400 whitespace-nowrap font-medium flex items-center gap-2">
                  Editor
                </div>
              </div>
            )}

            {/* Preview Panel */}
            <Panel
              ref={previewPanelRef}
              defaultSize={50}
              minSize={5}
              collapsible={true}
              onCollapse={() => setIsPreviewCollapsed(true)}
              onExpand={() => setIsPreviewCollapsed(false)}
              className={`transition-all duration-300 ${
                isFullScreen
                  ? "max-h-[calc(100vh-7rem)]"
                  : "max-h-[calc(100vh-10.2rem)]"
              }`}
            >
              <div ref={previewRef} className="h-full relative overflow-auto">
                {/* Preview Header */}
                <div className="flex justify-between items-center bg-gray-100 dark:bg-gray-700 h-10 sticky top-0 z-10">
                  {/* Responsive Controls */}
                  <div className="flex items-center gap-2 ml-2">
                    <Tooltip
                      content="Mobile View (375px)"
                      direction="bottom"
                    >
                      <button
                        type="button"
                        onClick={() => handleResponsiveChange("mobile")}
                        className={`p-1.5 rounded-md transition-all duration-200 cursor-pointer ${
                          responsiveMode === "mobile"
                            ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-400 dark:ring-indigo-500/30"
                            : "hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                        aria-label="Mobile View"
                      >
                        <MdSmartphone size={18} />
                      </button>
                    </Tooltip>
                    
                    <Tooltip
                      content="Tablet View (768px)"
                      direction="bottom"
                    >
                      <button
                        type="button"
                        onClick={() => handleResponsiveChange("tablet")}
                        className={`p-1.5 rounded-md transition-all duration-200 cursor-pointer ${
                          responsiveMode === "tablet"
                            ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-400 dark:ring-indigo-500/30"
                            : "hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                        aria-label="Tablet View"
                      >
                        <MdTabletMac size={18} />
                      </button>
                    </Tooltip>
                    
                    <Tooltip
                      content="Desktop View (Full Width)"
                      direction="bottom"
                    >
                      <button
                        type="button"
                        onClick={() => handleResponsiveChange("desktop")}
                        className={`p-1.5 rounded-md transition-all duration-200 cursor-pointer ${
                          responsiveMode === "desktop"
                            ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-400 dark:ring-indigo-500/30"
                            : "hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                        aria-label="Desktop View"
                      >
                        <MdComputer size={18} />
                      </button>
                    </Tooltip>
                    
                    <div className="flex items-center px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm">
                      <input
                        type="number"
                        value={getDisplayWidth()}
                        onChange={handleCustomWidthChange}
                        className="w-16 h-6 px-2 text-sm bg-transparent border-none focus:outline-none focus:ring-0"
                        placeholder="Width"
                        aria-label="Custom Width"
                        readOnly={responsiveMode === "desktop"}
                      />
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">px</span>
                    </div>
                  </div>
                  
                  {/* Maximize Preview Button */}
                  <Tooltip
                    content={
                      isPreviewMaximized
                        ? "Restore Preview (Ctrl + P)"
                        : "Maximize Preview (Ctrl + P)"
                    }
                    direction="left"
                    isActive={false}
                  >
                    <button
                      type="button"
                      onClick={handleTogglePreview}
                      className={`mx-2 mb-2 h-5 p-1 py-3 rounded-md transition-all duration-200 cursor-pointer ${
                        isPreviewMaximized
                          ? "bg-indigo-100 dark:bg-gray-600 hover:bg-indigo-200 dark:hover:bg-gray-500"
                          : "hover:bg-gray-300 dark:hover:bg-gray-600"
                      }`}
                      aria-label={`${
                        isPreviewMaximized
                          ? "Restore Preview (Ctrl+P)"
                          : "Maximize Preview (Ctrl+P)"
                      }`}
                    >
                      {isPreviewMaximized ? (
                        <FiChevronRight
                          size={18}
                          className="-mt-2 text-indigo-600 dark:text-indigo-200"
                        />
                      ) : (
                        <FiChevronLeft size={18} className="-mt-2" />
                      )}
                    </button>
                  </Tooltip>
                </div>
                
                {/* Preview Content with Responsive Width */}
                <div className="flex justify-center overflow-auto">
                  <div
                    ref={previewContainerRef}
                    className={`preview-content ${previewWidth ? 'border-x border-gray-300 dark:border-gray-600' : 'w-full'}`}
                    style={{ 
                      width: previewWidth ? `${previewWidth}px` : '100%',
                      minHeight: '100%',
                      transition: 'width 0.3s ease'
                    }}
                  >
                    {/* Loading Overlay */}
                    {isIframeLoading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 z-10 backdrop-blur-sm">
                        <div className="flex flex-col items-center">
                          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">Loading preview...</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Error Message */}
                    {iframeError && (
                      <div className="absolute inset-0 flex items-center justify-center bg-red-50 dark:bg-red-900/20 z-10 backdrop-blur-sm">
                        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-lg border border-red-300 dark:border-red-700 max-w-md">
                          <p className="text-red-600 dark:text-red-400 mb-3 font-medium">{iframeError}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">The preview couldn't be loaded. Please check your HTML for errors and try again later.</p>
                        </div>
                      </div>
                    )}
                    
                    <iframe
                      ref={iframeRef}
                      className="w-full h-full"
                      style={{ 
                        height: isFullScreen ? 'calc(100vh - 9.5rem)' : 'calc(100vh - 12.7rem)',
                        border: 'none',
                        backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff'
                      }}
                      title="Preview"
                      sandbox="allow-scripts allow-same-origin"
                      onLoad={() => setIsIframeLoading(false)}
                      onError={() => {
                        setIsIframeLoading(false);
                        setIframeError("Failed to load preview");
                      }}
                    />
                  </div>
                </div>
              </div>
            </Panel>

            {/* Collapsed Preview State */}
            {isPreviewCollapsed && (
              <div
                className="w-[5%] flex items-center justify-center bg-gray-50 dark:bg-gray-800 border-l border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
                onClick={resetPanels}
                role="button"
                tabIndex={0}
              >
                <div className="transform -rotate-90 text-gray-500 dark:text-gray-400 whitespace-nowrap font-medium flex items-center gap-2">
                  Preview
                </div>
              </div>
            )}
          </PanelGroup>
        </div>
      </div>
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
        }}
        title="Save as Template"
      >
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="mb-4">
            <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
              Design Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-4 py-2.5 border bg-gray-50 text-gray-900 ${
                fieldErrors.name
                  ? "border-red-500 ring-1 ring-red-500"
                  : "border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
              } rounded-lg shadow-sm focus:outline-none dark:bg-gray-800 dark:text-white transition-all duration-200`}
              placeholder="Enter design name"
            />
            {fieldErrors.name && (
              <p className="mt-1.5 text-red-500 text-sm">{fieldErrors.name}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 dark:text-gray-300 mb-2 font-medium">
              Section
            </label>
            <select
              value={sectionId || ""}
              onChange={(e) =>
                setSectionId(
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              className={`w-full px-4 py-2.5 border bg-gray-50 text-gray-900 ${
                fieldErrors.section
                  ? "border-red-500 ring-1 ring-red-500"
                  : "border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
              } rounded-lg shadow-sm focus:outline-none dark:bg-gray-800 dark:text-white appearance-none transition-all duration-200`}
            >
              <option value="">Select a section</option>
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.name}
                </option>
              ))}
            </select>
            {fieldErrors.section && (
              <p className="mt-1.5 text-red-500 text-sm">{fieldErrors.section}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="flex items-center text-gray-700 dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 transition-colors"
              />
              <span className="ml-2 font-medium">Active</span>
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onBackToEditor}
              className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-500 cursor-pointer font-medium transition-all duration-200 shadow-sm"
            >
              Back to Editor
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 cursor-pointer font-medium transition-all duration-200 shadow-md hover:shadow-lg"
            >
              {isSubmitting ? "Saving..." : submitButtonText}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DesignEditor;
