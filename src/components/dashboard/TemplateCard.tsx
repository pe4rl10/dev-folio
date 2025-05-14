import { Template } from "../../types";
import { FaLayerGroup, FaTrash } from "react-icons/fa";
import { Tooltip } from "../common";

interface TemplateCardProps {
  template: Template;
  index: number;
  isUserTemplate?: boolean;
  onDelete?: (template: Template) => void;
  onUseTemplate: (templateId: string) => void;
}

const TemplateCard = ({ template, index, isUserTemplate, onDelete, onUseTemplate }: TemplateCardProps) => (
  <div
    className="group bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700 group animate-fade-in-up [animation-fill-mode:forwards] opacity-0"
    style={{
      animationDelay: `${index * 100}ms`,
    }}
  >
    {template.previewImageUrl && (
      <div className="relative w-full h-43 overflow-hidden">
        <img
          src={template.previewImageUrl}
          alt={template.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-all duration-300"
        />
      </div>
    )}
    {!template.previewImageUrl && (
      <div className="aspect-video bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
        <div className="flex items-center justify-center h-full opacity-100 group-hover:opacity-0 transition-opacity duration-300">
          <FaLayerGroup size={36} className="text-gray-400"/>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" >
          <div className="flex items-center justify-center h-full">
            <p className="text-white font-proxima-nova text-lg select-none">No Preview Available</p>
          </div>
        </div>
      </div>
    )}
    <div className="p-4">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-proxima-nova font-bold leading-5 text-gray-900 dark:text-white">{template.name}</h3>
        {isUserTemplate && onDelete && (
          <Tooltip content="Delete template">
            <button
              type="button"
              onClick={() => onDelete(template)}
              className="text-gray-400 hover:text-gray-500 hover:scale-115 transition-all duration-200 cursor-pointer"
            >
              <FaTrash className="h-4 w-4 mt-0.5" />
            </button>
          </Tooltip>
        )}
      </div>
      <p className="leading-6 font-proxima-nova font-medium text-md text-gray-500 dark:text-gray-400 mb-3">
        Created: {template.createdAt.toLocaleDateString('en-GB')}
      </p>
      {template.displayName && (
        <p className="leading-1 font-proxima-nova text-sm text-gray-500 dark:text-gray-400 mb-5">By: {template.displayName}</p>
      )}
      <button
        type="button"
        onClick={() => onUseTemplate(template.id)}
        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 font-proxima-nova font-semibold text-white py-2 px-4 rounded-lg transition-colors duration-300 cursor-pointer"
      >
        Use Template
      </button>
    </div>
  </div>
);

export default TemplateCard; 