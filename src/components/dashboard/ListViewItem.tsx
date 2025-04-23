import { FaLayerGroup, FaTrash } from "react-icons/fa";
import { Template } from "../../types";
import { Tooltip } from "../common";

const ListViewItem = ({
  template,
  isUserTemplate = false,
  onDelete,
  onUseTemplate,
}: {
  template: Template;
  isUserTemplate?: boolean;
  onDelete?: (template: Template) => void;
  onUseTemplate: (templateId: string, isUserTemplate: boolean) => void;
}) => (
  <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150">
    {/* Thumbnail */}
    <td className="py-2 px-4 w-25 max-lg:hidden">
      <div className="w-25 h-15 rounded-xs overflow-hidden">
        {template.previewImageUrl ? (
          <img
            src={template.previewImageUrl}
            alt={template.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center">
            <FaLayerGroup
              className="text-gray-400 dark:text-gray-500"
              size={18}
            />
          </div>
        )}
      </div>
    </td>

    {/* Template Name */}
    <td className="py-4 px-4 max-lg:max-w-50">
      <h3 className="font-proxima-nova font-semibold text-gray-900 dark:text-white truncate">
        {template.name}
      </h3>
      <p className="text-sm font-proxima-nova text-gray-500 dark:text-gray-400 mt-1">
        {template.description || "No description available"}
      </p>
    </td>

    {/* Creation Date */}
    <td className="py-4 px-4 hidden sm:table-cell">
      <p className="text-sm font-proxima-nova text-gray-500 dark:text-gray-400">
        {new Date(template.createdAt).toLocaleDateString("en-GB", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}
      </p>
    </td>

    {/* Author/Owner */}
    <td className="py-4 px-4 hidden md:table-cell">
      <p className="text-sm font-proxima-nova text-gray-500 dark:text-gray-400 truncate">
        {template.displayName || "Unknown"}
      </p>
    </td>

    {/* Actions */}
    <td className="py-4 px-4 text-right">
      <div className="flex items-center justify-end gap-2">
        <Tooltip content="Use Template">
          <button
            type="button"
            onClick={() => onUseTemplate(template.id, isUserTemplate)}
            aria-label="Use template"
            className="inline-flex items-center justify-center bg-indigo-50 dark:bg-indigo-800/30 hover:bg-indigo-100 dark:hover:bg-indigo-700/50 text-indigo-600 dark:text-indigo-400 font-proxima-nova text-sm font-medium py-2 px-3 rounded-md transition-colors duration-200 cursor-pointer"
          >
            Use
          </button>
        </Tooltip>
        {isUserTemplate && onDelete && (
          <Tooltip content="Delete Template">
            <button
              type="button"
              onClick={() => onDelete(template)}
              aria-label="Delete template"
              className="inline-flex items-center justify-center p-2 text-gray-400 hover:text-gray-500 hover:scale-110 rounded-md transition-all duration-200 cursor-pointer"
            >
              <FaTrash size={16} />
            </button>
          </Tooltip>
        )}
      </div>
    </td>
  </tr>
);

export default ListViewItem;