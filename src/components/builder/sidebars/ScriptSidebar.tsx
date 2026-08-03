import Editor from "@monaco-editor/react";
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { IoCodeSlashOutline } from "react-icons/io5";
import { useTheme } from "../../../context";
import type { editor } from "monaco-editor";

interface ScriptSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  globalScript: string;
  onGlobalScriptChange: (script: string) => void;
  isMobile: boolean;
}

export const ScriptSidebar = ({
  isOpen,
  onClose,
  globalScript,
  onGlobalScriptChange,
  isMobile,
}: ScriptSidebarProps) => {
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
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
    wordWrap: "on" as const,
    automaticLayout: true,
    scrollBeyondLastLine: false,
    lineNumbers: "on",
    renderWhitespace: "selection" as const,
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
          <IoCodeSlashOutline className="text-indigo-600 dark:text-indigo-400" size={28} />
          <h2 className="text-xl font-montserrat font-bold text-gray-800 dark:text-white">
            Global JavaScript
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
          aria-label="Close Script Editor"
        >
          <FiX size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language="javascript"
          theme={isDarkMode ? "vs-dark" : "vs-light"}
          value={globalScript}
          onChange={(value) => onGlobalScriptChange(value || "")}
          options={editorOptions}
          className="w-full h-full"
        />
      </div>
      
      <div className="p-3 bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-2 max-md:w-[60%]">
          Your JavaScript will be added to the final HTML output.
        </div>
        <div className="md:flex justify-between items-center hidden">
          <div className="text-xs text-gray-500 dark:text-gray-500">
            <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded text-xs">Ctrl+Space</kbd> for suggestions
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            JavaScript Editor
          </div>
        </div>
      </div>
    </motion.div>
  );
}; 