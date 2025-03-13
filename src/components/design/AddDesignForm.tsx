import { useState } from 'react';
import { useDesigns } from '../../context/DesignContext';
import { useSections } from '../../context/SectionContext';
// import CodeMirror from '@uiw/react-codemirror';
// import { html as htmlLanguage } from '@codemirror/lang-html';
// import { oneDark } from '@codemirror/theme-one-dark';

interface AddDesignFormProps {
  onClose: () => void;
  selectedSectionId?: number;
}

const AddDesignForm: React.FC<AddDesignFormProps> = ({ onClose, selectedSectionId }) => {
  const { sections } = useSections();
  const { addDesign } = useDesigns();
  
  const [name, setName] = useState('');
  const [html, _] = useState('');
  const [sectionId, setSectionId] = useState<number | undefined>(selectedSectionId);
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Design name is required');
      return;
    }
    
    if (!html.trim()) {
      setError('HTML content is required');
      return;
    }
    
    if (!sectionId) {
      setError('Please select a section');
      return;
    }
    
    const selectedSection = sections.find(section => section.id === sectionId);
    
    if (!selectedSection) {
      setError('Invalid section selected');
      return;
    }
    
    try {
      setIsSubmitting(true);
      setError(null);
      
      await addDesign({
        name,
        html,
        active,
        pageSection: selectedSection
      });
      
      onClose();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Add New Design</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">
            Design Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter design name"
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">
            HTML Content
          </label>
          <div className="border border-gray-300 dark:border-gray-600 rounded-md overflow-hidden">
            {/* <CodeMirror
              value={html}
              height="200px"
              theme={oneDark}
              extensions={[htmlLanguage()]}
              onChange={(value) => setHtml(value)}
              className="w-full"
            />  */}
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">
            Section
          </label>
          <select
            value={sectionId || ''}
            onChange={(e) => setSectionId(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Select a section</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="mb-4">
          <label className="flex items-center text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="mr-2"
            />
            Active
          </label>
        </div>
        
        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Adding...' : 'Add Design'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddDesignForm; 