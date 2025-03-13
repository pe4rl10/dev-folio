import { useState, useEffect } from 'react';
import { useDesigns } from '../../context/DesignContext';
import { useSections } from '../../context/SectionContext';
import { Design } from '../../types';
import CodeMirror from '@uiw/react-codemirror';
import { html as htmlLanguage } from '@codemirror/lang-html';
import { oneDark } from '@codemirror/theme-one-dark';

interface EditDesignFormProps {
  design: Design;
  onClose: () => void;
}

const EditDesignForm: React.FC<EditDesignFormProps> = ({ design, onClose }) => {
  const { sections } = useSections();
  const { updateDesignById } = useDesigns();
  
  const [name, setName] = useState(design.name);
  const [html, setHtml] = useState(design.html);
  const [sectionId, setSectionId] = useState<number>(design.pageSection.id);
  const [active, setActive] = useState(design.active);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setName(design.name);
    setHtml(design.html);
    setSectionId(design.pageSection.id);
    setActive(design.active);
  }, [design]);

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
    
    const selectedSection = sections.find(section => section.id === sectionId);
    
    if (!selectedSection) {
      setError('Invalid section selected');
      return;
    }
    
    try {
      setIsSubmitting(true);
      setError(null);
      
      await updateDesignById(design.docId!, {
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
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">Edit Design</h2>
      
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
            <CodeMirror
              value={html}
              height="200px"
              theme={oneDark}
              extensions={[htmlLanguage()]}
              onChange={(value) => setHtml(value)}
              className="w-full"
            />
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">
            Section
          </label>
          <select
            value={sectionId}
            onChange={(e) => setSectionId(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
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
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditDesignForm; 