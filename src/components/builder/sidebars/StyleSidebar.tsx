import Editor from "@monaco-editor/react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { RiCss3Line } from "react-icons/ri";
import { useTheme } from "../../../context";
import type { editor } from "monaco-editor";

interface StyleSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  globalStyles: string;
  onGlobalStylesChange: (styles: string) => void;
  isMobile: boolean;
}

export const StyleSidebar = ({
  isOpen,
  onClose,
  globalStyles,
  onGlobalStylesChange,
  isMobile,
}: StyleSidebarProps) => {
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

  // Animation variants for mobile vs desktop
  const variants = isMobile
    ? {
        open: { y: "0", opacity: 1 },
        closed: { y: "100%", opacity: 0 },
      }
    : {
        open: { x: "0", opacity: 1 },
        closed: { x: "-100%", opacity: 0 },
      };

  // Editor options
  const editorOptions : editor.IStandaloneEditorConstructionOptions = {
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
            ? "fixed bottom-20 w-full h-[35vh] left-0 right-0 bg-white dark:bg-gray-900"
            : "h-full w-120 bg-white dark:bg-gray-900"
        }
        overflow-hidden shadow-xl z-40 flex flex-col
      `}
    >
      <div className="p-2 px-4 bg-gray-100 dark:bg-gray-800 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <RiCss3Line className="text-indigo-600 dark:text-indigo-400" size={28} />
          <h2 className="text-xl font-montserrat font-bold text-gray-800 dark:text-white">
            Global CSS Styles
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
          aria-label="Close Style Editor"
        >
          <FiX size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language="css"
          theme={isDarkMode ? "vs-dark" : "vs-light"}
          value={globalStyles}
          onChange={(value) => onGlobalStylesChange(value || "")}
          options={editorOptions}
          className="w-full h-full"
        />
      </div>
      
      <div className="p-3 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-2 max-md:w-[60%]">
          Your CSS styles will be added to the final HTML output.
        </div>
        <div className="md:flex justify-between hidden">
          <div className="text-xs text-gray-500 dark:text-gray-500">
            <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded text-xs">Ctrl+Space</kbd> for suggestions
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            CSS Editor
          </div>
        </div>
      </div>
    </motion.div>
  );
}; 