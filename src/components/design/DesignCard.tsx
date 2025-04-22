import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { FaExpand, FaPencilAlt, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useDesigns, useTheme } from "../../context";
import { Design } from "../../types";
import { Modal, Tooltip } from "../common";

interface DesignCardProps {
  design: Design;
  animationDelay?: number;
}

const DesignCard = ({ design, animationDelay = 0 }: DesignCardProps) => {
  const navigate = useNavigate();
  const { deleteDesignById, updateDesignById } = useDesigns();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { theme } = useTheme();
  const cardIframeRef = useRef<HTMLIFrameElement>(null);
  const modalIframeRef = useRef<HTMLIFrameElement>(null);

  // Add effect to handle body scroll lock
  useEffect(() => {
    if (showPreviewModal || showDeleteConfirm) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showPreviewModal, showDeleteConfirm]);

  // Update iframe content when design changes or theme changes
  useEffect(() => {
    const updateIframeContent = (iframe: HTMLIFrameElement | null) => {
      if (iframe) {
        const iframeWindow = iframe.contentWindow;
        if (!iframeWindow) return;

        try {
          // Write the HTML content to the iframe
          iframeWindow.document.open();

          // Create complete HTML document with Tailwind CSS
          const completeHtml = `
            <!DOCTYPE html>
            <html lang="en" class="${theme}">
              <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
                  <style type="text/tailwindcss">
                    @import "tailwindcss";
                    @custom-variant dark (&:where(.dark, .dark *));
                    body {
                      margin: 0;
                      padding: 0;
                      height: 100%;
                      overflow: ${iframe === cardIframeRef.current ? 'hidden' : 'auto'};
                    }
                    
                    html.dark {
                      color-scheme: dark;
                    }
                    
                    .dark body {
                      background-color: #1f2937;
                      color: #f3f4f6;
                    }
                    
                    ${iframe === cardIframeRef.current ? `
                    ::-webkit-scrollbar {
                      display: none;
                    }
                    
                    * {
                      -ms-overflow-style: none;
                      scrollbar-width: none;
                    }
                    ` : ''}
                  </style>
              </head>
              <body>
                ${design.html}
              </body>
            </html>
          `;

          iframeWindow.document.write(completeHtml);
          iframeWindow.document.close();
        } catch (error) {
          console.error("Error updating iframe:", error);
        }
      }
    };

    // Update both iframes with a small delay to ensure they're mounted
    const timeoutId = setTimeout(() => {
      updateIframeContent(cardIframeRef.current);
      if (showPreviewModal) {
        updateIframeContent(modalIframeRef.current);
      }
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [design.html, theme, showPreviewModal]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteDesignById(design.docId!);
    } catch (error) {
      console.error("Failed to delete design:", error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleToggleActive = async () => {
    try {
      setIsTogglingActive(true);
      
      // Optimistically update UI first (to prevent full context refresh)
      const newActiveState = !design.active;
      
      // Update the design object reference directly for the local component state
      design.active = newActiveState;
      
      // Now update in backend/context
      await updateDesignById(design.docId!, { active: newActiveState });
    } catch (error) {
      console.error("Failed to toggle design active state:", error);
      // Revert optimistic update on error
      design.active = !design.active;
    } finally {
      setIsTogglingActive(false);
    }
  };

  const handleEdit = () => {
    navigate(`/designs/edit/${design.docId}`, { state: { design } });
  };

  return (
    <>
      <div
        className="relative overflow-hidden rounded-xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 w-full md:w-[calc(50%-0.75rem)] hover:scale-[1.04] transition-all duration-300 animate-fade-in-up [animation-fill-mode:forwards] opacity-0"
        style={{
          animationDelay: `${animationDelay}ms`,
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Preview Section (always visible) */}
        <div className="w-full overflow-hidden bg-white dark:bg-gray-800 relative">
          <motion.div
            className="absolute inset-0 z-10 bg-gradient-to-t from-gray-900/60 to-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          />
          <motion.iframe
            ref={cardIframeRef}
            className="preview-content w-full scrollbar-hide"
            style={{
              height: "50vh",
              border: "none",
              backgroundColor: theme === "dark" ? "#1f2937" : "#ffffff",
              overflow: "hidden"
            }}
            animate={{
              filter: isHovered ? "brightness(0.7)" : "brightness(1)",
            }}
            transition={{ duration: 0.3 }}
            title="Preview"
            sandbox="allow-scripts allow-same-origin"
          />
        </div>

        {/* Info Section (appears on hover) */}
        <motion.div 
          className="absolute bottom-0 left-0 right-0 bg-gray-100 dark:bg-gray-800 p-4 z-20"
          initial={{ y: "100%" }}
          animate={{ y: isHovered ? "0%" : "100%" }}
          transition={{ 
            duration: 0.4, 
            ease: "easeOut",
            type: "spring",
            stiffness: 300,
            damping: 30
          }}
        >
          {/* Header with title and status */}
          <div className="flex justify-between items-center mb-3">
            <motion.h3 
              className="text-lg font-montserrat font-semibold text-gray-800 dark:text-white"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : -10 }}
              transition={{ delay: 0.1, duration: 0.3 }}
            >
              {design.name}
            </motion.h3>
            {/* Section tag */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : 10 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              <span className="font-proxima-nova text-sm text-gray-600 dark:text-gray-400 px-2 py-1 bg-white dark:bg-gray-700/50 rounded-full inline-flex items-center">
                {design.pageSection.name}
              </span>
            </motion.div>
          </div>

          {/* Controls */}
          <motion.div 
            className="flex justify-end items-center space-x-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            transition={{ delay: 0.3, duration: 0.3 }}
          >
            <Tooltip content="Full Preview" direction="top">
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                aria-label="Full preview"
              >
                <FaExpand size={15} />
              </button>
            </Tooltip>
            <Tooltip content="Edit Design" direction="top">
              <button
                type="button"
                onClick={handleEdit}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <FaPencilAlt size={15} />
              </button>
            </Tooltip>
            <Tooltip content="Delete Design" direction="top">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(true);
                }}
                aria-label="Delete Design"
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <FaTrash size={15} />
              </button>
            </Tooltip>
            <Tooltip content="Active Status" direction="bottom">
              <button
                type="button"
                onClick={handleToggleActive}
                disabled={isTogglingActive}
                className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                style={{
                  backgroundColor: design.active ? "#3b82f6" : "#d1d5db",
                }}
                role="switch"
                aria-checked={design.active}
              >
                <span
                  className={`${
                    design.active ? "translate-x-5" : "translate-x-0"
                  } pointer-events-none relative inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                >
                  <span
                    className={`${
                      design.active
                        ? "opacity-0 duration-100 ease-out"
                        : "opacity-100 duration-200 ease-in"
                    } absolute inset-0 flex h-full w-full items-center justify-center transition-opacity`}
                    aria-hidden="true"
                  >
                    <svg
                      className="h-3 w-3 text-gray-400"
                      fill="none"
                      viewBox="0 0 12 12"
                    >
                      <path
                        d="M4 8l2-2m0 0l2-2M6 6L4 4m2 2l2 2"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span
                    className={`${
                      design.active
                        ? "opacity-100 duration-200 ease-in"
                        : "opacity-0 duration-100 ease-out"
                    } absolute inset-0 flex h-full w-full items-center justify-center transition-opacity`}
                    aria-hidden="true"
                  >
                    <svg
                      className="h-3 w-3 text-blue-600"
                      fill="currentColor"
                      viewBox="0 0 12 12"
                    >
                      <path d="M3.707 5.293a1 1 0 00-1.414 1.414l1.414-1.414zM5 8l-.707.707a1 1 0 001.414 0L5 8zm4.707-3.293a1 1 0 00-1.414-1.414l1.414 1.414zm-7.414 2l2 2 1.414-1.414-2-2-1.414 1.414zm3.414 2l4-4-1.414-1.414-4 4 1.414 1.414z" />
                    </svg>
                  </span>
                </span>
              </button>
            </Tooltip>
          </motion.div>
        </motion.div>
        
        {/* Mobile touch hint (only visible on small screens) */}
        <div className="md:hidden absolute top-2 right-2 bg-black/20 dark:bg-white/20 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs">
          Tap for options
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Confirm Delete"
      >
        <div className="p-4">
          <p className="font-proxima-nova text-gray-600 dark:text-gray-400 mb-6">
            Are you sure you want to delete the design "{design.name}"?
          </p>

          <div className="flex justify-end space-x-2 font-proxima-nova text-lg">
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(false)}
              className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Preview Modal */}
      {showPreviewModal && (
        <Modal
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          title={`${design.name} - Full Preview`}
          className="max-w-[90vw]!"
        >
            <iframe
              ref={modalIframeRef}
              className="preview-content w-full"
              style={{
                height: "75vh",
                border: "none",
                backgroundColor: theme === "dark" ? "#1f2937" : "#ffffff"
              }}
              title="Full Preview"
              sandbox="allow-scripts allow-same-origin"
            />
        </Modal>
      )}
    </>
  );
};

export default DesignCard;
