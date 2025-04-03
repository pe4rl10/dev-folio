import { Template } from "../../types";
import { FaTrash } from "react-icons/fa";

interface TemplateCardProps {
  template: Template;
  index: number;
  isUserTemplate?: boolean;
  onDelete?: (template: Template) => void;
  onUseTemplate: (templateId: string) => void;
}

const TemplateCard = ({ template, index, isUserTemplate, onDelete, onUseTemplate }: TemplateCardProps) => (
  <div
    data-aos="fade-up"
    data-aos-delay={100 * index}
    className="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700 group"
  >
    {template.previewImageUrl && (
      <img
        src={template.previewImageUrl}
        alt={template.name}
        className="w-full h-43 object-cover object-center"
      />
    )}
    {!template.previewImageUrl && (
      <div className="aspect-video bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
    )}
    <div className="p-4">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900 dark:text-white">{template.name}</h3>
        {isUserTemplate && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(template)}
            className="text-red-500 hover:text-red-600 transition-colors duration-200 cursor-pointer"
          >
            <FaTrash className="h-4 w-4" />
          </button>
        )}
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
        Created: {template.createdAt.toLocaleDateString('en-GB')}
      </p>
      {template.displayName && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">By: {template.displayName}</p>
      )}
      <button
        type="button"
        onClick={() => onUseTemplate(template.id)}
        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-2 px-4 rounded-lg transition-colors duration-300 cursor-pointer"
      >
        Use Template
      </button>
    </div>
  </div>
);

export default TemplateCard; 