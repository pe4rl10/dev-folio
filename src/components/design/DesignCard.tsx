import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Design } from '../../services/designService';
import { useDesigns } from '../../context/DesignContext';

interface DesignCardProps {
  design: Design;
}

const DesignCard: React.FC<DesignCardProps> = ({ design }) => {
  const navigate = useNavigate();
  const { deleteDesignById, updateDesignById } = useDesigns();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteDesignById(design.docId!);
    } catch (error) {
      console.error('Failed to delete design:', error);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleToggleActive = async () => {
    try {
      setIsTogglingActive(true);
      await updateDesignById(design.docId!, { active: !design.active });
    } catch (error) {
      console.error('Failed to toggle design active state:', error);
    } finally {
      setIsTogglingActive(false);
    }
  };

  const handleEdit = () => {
    navigate(`/designs/edit/${design.docId}`, { state: { design } });
  };

  const handleCardClick = () => {
    navigate(`/designs/edit/${design.docId}`, { state: { design } });
  };

  return (
    <>
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-lg transition-shadow duration-300"
        onClick={handleCardClick}
      >
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{design.name}</h3>
            <span 
              className={`px-2 py-1 text-xs rounded-full ${
                design.active 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
              }`}
              onClick={(e) => e.stopPropagation()} // Prevent card click when clicking on the status badge
            >
              {design.active ? 'Active' : 'Inactive'}
            </span>
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Section: {design.pageSection.name}
          </p>
          
          <div className="border border-gray-200 dark:border-gray-700 rounded-md p-2 mb-3 bg-gray-50 dark:bg-gray-900 overflow-auto max-h-32">
            <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {design.html.length > 150 
                ? `${design.html.substring(0, 150)}...` 
                : design.html}
            </pre>
          </div>
          
          <div className="flex justify-between mt-4" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={handleToggleActive}
              disabled={isTogglingActive}
              className="text-sm px-3 py-1 rounded-md bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {isTogglingActive 
                ? 'Updating...' 
                : design.active 
                  ? 'Deactivate' 
                  : 'Activate'}
            </button>
            
            <div className="flex space-x-2">
              <button
                onClick={handleEdit}
                className="text-sm px-3 py-1 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Edit
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(true);
                }}
                className="text-sm px-3 py-1 rounded-md bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Confirm Delete</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete the design "{design.name}"? This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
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

export default DesignCard; 