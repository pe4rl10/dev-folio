import { FaPalette, FaImage } from "react-icons/fa";

interface PermanentSidebarProps {
  sidebarOpen: boolean;
  imagesSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onToggleImagesSidebar: () => void;
  isMobile: boolean;
}

const PermanentSidebar = ({
  sidebarOpen,
  imagesSidebarOpen,
  onToggleSidebar,
  onToggleImagesSidebar,
  isMobile,
}: PermanentSidebarProps) => {
  return (
    <div
      className={`
        ${
          isMobile
            ? "h-20 w-full bg-gray-800 dark:bg-gray-950 flex justify-center items-center gap-10 shadow-lg z-50"
            : "w-16 bg-gray-800 dark:bg-gray-950 flex flex-col gap-4 items-center py-4 shadow-lg z-50"
        }
      `}
    >
      <div className="flex flex-col items-center pb-2 font-proxima-nova">
        <button
          type="button"
          onClick={() => {
            if (imagesSidebarOpen) {
              onToggleImagesSidebar();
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
        <span className="text-sm text-gray-400 min-lg:mt-1">Designs</span>
      </div>
      <div className="flex flex-col items-center pb-2">
        <button
          type="button"
          onClick={() => {
            if (sidebarOpen) {
              onToggleSidebar();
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
        <span className="text-sm text-gray-400 min-lg:mt-1">Images</span>
      </div>
    </div>
  );
};

export default PermanentSidebar; 