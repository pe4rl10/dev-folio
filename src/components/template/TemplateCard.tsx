import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Template } from '../../types';
import { FaTrash, FaEdit, FaEye } from 'react-icons/fa';
import { generateHTML } from '../../utils/generator';
import { useDesigns } from '../../context/DesignContext';

interface TemplateCardProps {
  template: Template;
  onDelete: (templateId: string) => Promise<void>;
  animationDelay?: number;
}

const TemplateCard: React.FC<TemplateCardProps> = ({ template, onDelete, animationDelay = 0 }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();
  const { designs } = useDesigns();

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await onDelete(template.id);
    } catch (error) {
      console.error('Error deleting template:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleEdit = () => {
    navigate('/builder', { state: { template } });
  };

  const getFullDesigns = () => {
    const fullDesigns: { [key: string]: any } = {};
    Object.entries(template.canvasDesigns).forEach(([sectionName, storedDesign]) => {
      if (!storedDesign) {
        fullDesigns[sectionName] = null;
        return;
      }

      // Find the full design from the designs array
      const fullDesign = designs.find(d => 
        (storedDesign.docId && d.docId === storedDesign.docId) || 
        d.id === storedDesign.id
      );

      if (!fullDesign) {
        console.warn(`Design not found: ${storedDesign.id}`);
        fullDesigns[sectionName] = null;
        return;
      }

      fullDesigns[sectionName] = {
        ...fullDesign,
        name: storedDesign.name,
        active: storedDesign.active,
        pageSection: storedDesign.pageSection
      };
    });
    return fullDesigns;
  };

  return (
    <>
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 opacity-0 animate-fade-in-up [animation-fill-mode:forwards] hover:shadow-lg transition-shadow duration-300"
        style={{ animationDelay: `${animationDelay}ms` }}
      >
        <div className="p-4">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{template.name}</h3>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                title="Preview Template"
                className="w-8 h-8 flex items-center justify-center rounded-md text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 cursor-pointer"
              >
                <FaEye size={16} />
              </button>
              <button
                type="button"
                onClick={handleEdit}
                title="Edit Template"
                className="w-8 h-8 flex items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 cursor-pointer"
              >
                <FaEdit size={16} />
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                title="Delete Template"
                className="w-8 h-8 flex items-center justify-center rounded-md text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 cursor-pointer"
              >
                <FaTrash size={16} />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Created: {template.createdAt.toLocaleDateString()}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Sections: {Object.keys(template.canvasDesigns).filter(key => template.canvasDesigns[key] !== null).length}
            </p>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          {/* Floating action buttons */}
          <div className="absolute flex flex-row gap-2 top-4 right-4 lg:flex-col lg:gap-3 lg:top-10 lg:right-10 z-20 animate-float-in transition-delay-500">
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white p-2 lg:p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 cursor-pointer"
              aria-label="Close Preview"
              title="Close Preview"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 lg:h-6 lg:w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Full-size iframe */}
          <div className="w-full h-[calc(100vh-2rem)] bg-white rounded-lg shadow-2xl overflow-hidden">
            <iframe
              srcDoc={generateHTML(getFullDesigns(), 
                Object.keys(template.canvasDesigns)
                  .filter(key => template.canvasDesigns[key] !== null)
                  .map(key => ({
                    name: key,
                    id: template.canvasDesigns[key]?.pageSection.id || 0,
                    active: true,
                    order: template.canvasDesigns[key]?.pageSection.order || 0
                  }))
              )}
              title="Template Preview"
              className="w-full h-full border-0"
              sandbox="allow-scripts"
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full m-4">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Confirm Delete</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete the template "{template.name}"?
            </p>
            
            <div className="flex justify-end space-x-2">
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
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TemplateCard; 