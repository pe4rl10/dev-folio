import { FaThLarge, FaList } from "react-icons/fa";
import { Tooltip } from "../common";

const ViewToggle = ({
  currentView,
  onToggle,
}: {
  currentView: "grid" | "list";
  onToggle: (view: "grid" | "list") => void;
}) => (
  <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
    <Tooltip content="Grid View">
      <button
        type="button"
        onClick={() => onToggle("grid")}
        className={`flex items-center justify-center p-2 rounded-md transition-all duration-200 cursor-pointer ${
          currentView === "grid"
            ? "bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
            : "text-gray-500 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-300"
        }`}
        aria-label="Grid view"
      >
        <FaThLarge size={16} />
      </button>
    </Tooltip>
    <Tooltip content="List View">
      <button
        type="button"
        onClick={() => onToggle("list")}
        className={`flex items-center justify-center p-2 rounded-md ml-1 transition-all duration-200 cursor-pointer ${
          currentView === "list"
            ? "bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm"
            : "text-gray-500 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-300"
        }`}
        aria-label="List view"
      >
        <FaList size={16} />
      </button>
    </Tooltip>
  </div>
);

export default ViewToggle;
