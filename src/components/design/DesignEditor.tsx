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
}: DesignEditorProps) => {
  // const [isEditorReady, setIsEditorReady] = useState(false);
  const [isEditorCollapsed, setIsEditorCollapsed] = useState(false);
  const [isPreviewCollapsed, setIsPreviewCollapsed] = useState(false);
  const editorPanelRef = useRef<ImperativePanelHandle>(null);
  const previewPanelRef = useRef<ImperativePanelHandle>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery("(max-width: 768px)");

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
        setShowForm(true);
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
  }, [handleToggleEditor, handleTogglePreview, toggleFullScreen]);

  return (
    <div className={`${isFullScreen ? 'mt-3' : 'mt-16'} bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full h-full`}>
      <div>
        <div className="flex justify-between items-center mb-4">
          <button type="button" onClick={onCancel} aria-label="Back to Designs">
            <FiArrowLeft className="mr-2 text-2xl cursor-pointer" />
          </button>
          <h2 className="text-xl font-montserrat font-semibold text-gray-800 dark:text-white">
            Edit HTML Content
          </h2>
        </div>

        <div className="border border-gray-300 dark:border-gray-600 rounded-md overflow-hidden">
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
                        className={`mx-2 mb-2 h-5 p-1 py-3 rounded-sm transition-all duration-200 cursor-pointer ${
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
                        className={`mx-1 mb-2 h-5 p-1 py-3 rounded-sm transition-all duration-200 cursor-pointer ${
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
                        onClick={() => setShowForm(true)}
                        disabled={!html.trim()}
                        className={`h-5 p-5 py-4 mx-1 rounded-sm bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white transition-all duration-800
                            ${
                              !html.trim()
                                ? "cursor-not-allowed opacity-50"
                                : "cursor-pointer"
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
                {/* Preview Content */}
                <div className="flex justify-end items-center bg-gray-100 dark:bg-gray-700 h-10 sticky top-0 z-10">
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
                      className={`mx-2 mb-2 h-5 p-1 py-3 rounded-sm transition-all duration-200 cursor-pointer ${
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
                <div
                  className="preview-content"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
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
        <form onSubmit={onSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 dark:text-gray-300 mb-2">
              Design Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3 py-2 border bg-gray-50 text-gray-900 ${
                fieldErrors.name
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white`}
              placeholder="Enter design name"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-red-500 text-sm">{fieldErrors.name}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 dark:text-gray-300 mb-2">
              Section
            </label>
            <select
              value={sectionId || ""}
              onChange={(e) =>
                setSectionId(
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              className={`w-full px-3 py-2 border bg-gray-50 text-gray-900 ${
                fieldErrors.section
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
              } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white`}
            >
              <option value="">Select a section</option>
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.name}
                </option>
              ))}
            </select>
            {fieldErrors.section && (
              <p className="mt-1 text-red-500 text-sm">{fieldErrors.section}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="flex items-center text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="mr-2"
              />
              Active
            </label>
          </div>

          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onBackToEditor}
              className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500 cursor-pointer"
            >
              Back to Editor
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 cursor-pointer"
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
