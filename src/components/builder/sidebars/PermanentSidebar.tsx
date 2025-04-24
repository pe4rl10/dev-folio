import { FaCode, FaCss3, FaImage, FaPalette } from "react-icons/fa";
import { MdTipsAndUpdates } from "react-icons/md";

interface PermanentSidebarProps {
  sidebarOpen: boolean;
  imagesSidebarOpen: boolean;
  scriptSidebarOpen: boolean;
  styleSidebarOpen: boolean;
  hintsSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onToggleImagesSidebar: () => void;
  onToggleScriptSidebar: () => void;
  onToggleStyleSidebar: () => void;
  onToggleHintsSidebar: () => void;
  isMobile: boolean;
}

const PermanentSidebar = ({
  sidebarOpen,
  imagesSidebarOpen,
  scriptSidebarOpen,
  styleSidebarOpen,
  hintsSidebarOpen,
  onToggleSidebar,
  onToggleImagesSidebar,
  onToggleScriptSidebar,
  onToggleStyleSidebar,
  onToggleHintsSidebar,
  isMobile,
}: PermanentSidebarProps) => {
  return (
    <div
      className={`
        ${
          isMobile
            ? "h-20 w-full bg-gray-800 dark:bg-gray-950 flex justify-center items-center gap-6 shadow-lg z-50"
            : "w-16 bg-gray-800 dark:bg-gray-950 flex flex-col gap-4 items-center py-4 shadow-lg z-50"
        }
      `}
    >
      <div className="flex flex-col items-center pb-2 font-proxima-nova">
        <button
          type="button"
          onClick={() => {
            if (imagesSidebarOpen || scriptSidebarOpen || styleSidebarOpen) {
              onToggleImagesSidebar(); // Close all sidebars
              onToggleScriptSidebar();
              onToggleStyleSidebar();
              onToggleSidebar();
            } else {
              onToggleSidebar();
            }
          }}
          className={`p-3 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200 cursor-pointer ${
            sidebarOpen ? "text-white bg-gray-700" : ""
          }`}
          aria-label="Toggle Design Sidebar"
        >
          <FaPalette size={20} />
        </button>
        <span className="text-xs text-gray-400 min-lg:mt-1">Designs</span>
      </div>
      
      <div className="flex flex-col items-center pb-2">
        <button
          type="button"
          onClick={() => {
            if (sidebarOpen || scriptSidebarOpen || styleSidebarOpen) {
              onToggleSidebar();
              onToggleScriptSidebar();
              onToggleStyleSidebar();
              onToggleImagesSidebar();
            } else {
              onToggleImagesSidebar();
            }
          }}
          className={`p-3 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200 cursor-pointer ${
            imagesSidebarOpen ? "text-white bg-gray-700" : ""
          }`}
          aria-label="Toggle Images Sidebar"
        >
          <FaImage size={20} />
        </button>
        <span className="text-xs text-gray-400 min-lg:mt-1">Images</span>
      </div>
      
      <div className="flex flex-col items-center pb-2">
        <button
          type="button"
          onClick={() => {
            if (sidebarOpen || imagesSidebarOpen || styleSidebarOpen) {
              onToggleSidebar();
              onToggleImagesSidebar();
              onToggleStyleSidebar();
              onToggleScriptSidebar();
            } else {
              onToggleScriptSidebar();
            }
          }}
          className={`p-3 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200 cursor-pointer ${
            scriptSidebarOpen ? "text-white bg-gray-700" : ""
          }`}
          aria-label="Toggle Script Editor"
        >
          <FaCode size={20} />
        </button>
        <span className="text-xs text-gray-400 min-lg:mt-1">Script</span>
      </div>
      
      <div className="flex flex-col items-center pb-2">
        <button
          type="button"
          onClick={() => {
            if (sidebarOpen || imagesSidebarOpen || scriptSidebarOpen) {
              onToggleSidebar();
              onToggleImagesSidebar();
              onToggleScriptSidebar();
              onToggleStyleSidebar();
            } else {
              onToggleStyleSidebar();
            }
          }}
          className={`p-3 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200 cursor-pointer ${
            styleSidebarOpen ? "text-white bg-gray-700" : ""
          }`}
          aria-label="Toggle Style Editor"
        >
          <FaCss3 size={20} />
        </button>
        <span className="text-xs text-gray-400 min-lg:mt-1">Styles</span>
      </div>
      
      <div className="flex flex-col items-center pb-2">
        <button
          type="button"
          onClick={() => {
            if (sidebarOpen || imagesSidebarOpen || scriptSidebarOpen || styleSidebarOpen) {
              onToggleSidebar();
              onToggleImagesSidebar();
              onToggleScriptSidebar();
              onToggleStyleSidebar();
              onToggleHintsSidebar();
            } else {
              onToggleHintsSidebar();
            }
          }}
          className={`p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200 cursor-pointer ${
            hintsSidebarOpen ? "text-white bg-gray-700" : ""
          }`}
          aria-label="Toggle Hints"
        >
          <MdTipsAndUpdates size={25} />
        </button>
        <span className="text-xs text-gray-400 min-lg:mt-1">Hints</span>
      </div>
    </div>
  );
};

export default PermanentSidebar; 