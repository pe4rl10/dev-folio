import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useDesigns } from '../context/DesignContext';
import { useSections } from '../context/SectionContext';
import { useAuth } from '../context/AuthContext';
import { Design } from '../types';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const EditDesign = () => {
  const navigate = useNavigate();
  const { designId } = useParams<{ designId: string }>();
  const location = useLocation();
  const { currentUser, loading: authLoading } = useAuth();
  const { sections } = useSections();
  const { designs, updateDesignById } = useDesigns();
  
  const [design, setDesign] = useState<Design | null>(null);
  const [name, setName] = useState('');
  const [html, setHtml] = useState('');
  const [sectionId, setSectionId] = useState<number | undefined>(undefined);
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    html: '',
    section: ''
  });

  // Get the design from the location state if available, otherwise find it in the designs array
  useEffect(() => {
    if (location.state?.design) {
      const designData = location.state.design as Design;
      setDesign(designData);
      setName(designData.name);
      setHtml(designData.html);
      setSectionId(designData.pageSection.id);
      setActive(designData.active);
      setIsLoading(false);
    } else if (designId) {
      const foundDesign = designs.find(d => d.docId === designId);
      if (foundDesign) {
        setDesign(foundDesign);
        setName(foundDesign.name);
        setHtml(foundDesign.html);
        setSectionId(foundDesign.pageSection.id);
        setActive(foundDesign.active);
      } else {
        setError('Design not found');
      }
      setIsLoading(false);
    }
  }, [designId, designs, location.state]);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, authLoading, navigate]);
  
  // Handle autofill styling for dark mode
  useEffect(() => {
    // This helps detect autofilled inputs and apply appropriate styling
    const checkAutofill = () => {
      const inputs = document.querySelectorAll('input, textarea, select');
      inputs.forEach(input => {
        // Check if the background color is the browser's autofill color
        const backgroundColor = window.getComputedStyle(input).backgroundColor;
        if (backgroundColor.includes('rgb(232, 240, 254)') || backgroundColor.includes('rgb(250, 255, 189)')) {
          // Add a class to indicate this input is autofilled
          input.classList.add('is-autofilled');
          
          // For dark mode, we need to override the browser's styling
          if (document.documentElement.classList.contains('dark')) {
            (input as HTMLElement).style.backgroundColor = '#1f2937';
            (input as HTMLElement).style.color = 'white';
            (input as HTMLElement).style.borderColor = '#4B5563';
          }
        }
      });
    };

    // Check immediately and then periodically
    checkAutofill();
    const interval = setInterval(checkAutofill, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!design) {
      setError('Design not found');
      return;
    }
    
    // Reset field errors
    setFieldErrors({
      name: '',
      html: '',
      section: ''
    });

    let hasErrors = false;
    const newFieldErrors = {
      name: '',
      html: '',
      section: ''
    };
    
    if (!name.trim()) {
      newFieldErrors.name = 'Design name is required';
      hasErrors = true;
    }
    
    if (!html.trim()) {
      newFieldErrors.html = 'HTML content is required';
      hasErrors = true;
    }
    
    if (!sectionId) {
      newFieldErrors.section = 'Please select a section';
      hasErrors = true;
    }

    if (hasErrors) {
      setFieldErrors(newFieldErrors);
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
      
      navigate('/designs');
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

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!design) {
    return (
      <div className="max-container p-6 mt-16 padding-x">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Design not found. <button onClick={() => navigate('/designs')} className="underline">Go back to designs</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-container p-6 mt-16 padding-x">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Edit Design</h1>
        <button
          type="button"
          onClick={() => navigate('/designs')}
          className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500"
        >
          Back to Designs
        </button>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 dark:text-gray-300 mb-2">
              Design Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3 py-2 border bg-gray-50 text-gray-900 ${fieldErrors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white`}
              placeholder="Enter design name"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-red-500 text-sm">{fieldErrors.name}</p>
            )}
          </div>
          
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-gray-700 dark:text-gray-300">
                HTML Content <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="w-8 h-8 flex items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                aria-label={showPreview ? 'Hide preview' : 'Show preview'}
              >
                {showPreview ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              className={`w-full px-3 py-2 border bg-gray-50 text-gray-900 ${fieldErrors.html ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white h-64 mb-2`}
              placeholder="Enter HTML content"
            />
            {fieldErrors.html && (
              <p className="mt-1 text-red-500 text-sm">{fieldErrors.html}</p>
            )}
            {showPreview && (
              <div className="border border-gray-200 dark:border-gray-600 rounded-md p-4 bg-white dark:bg-gray-700 mt-2">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Preview:</div>
                <div 
                  className="preview-content"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </div>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 dark:text-gray-300 mb-2">
              Section <span className="text-red-500">*</span>
            </label>
            <select
              value={sectionId || ''}
              onChange={(e) => setSectionId(e.target.value ? Number(e.target.value) : undefined)}
              className={`w-full px-3 py-2 border bg-gray-50 text-gray-900 ${fieldErrors.section ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white`}
            >
              <option value="">Select a section</option>
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.name}
                </option>
              ))}
            </select>
            {fieldErrors.section && (
              <p className="mt-1 text-red-500 text-sm">{fieldErrors.section}</p>
            )}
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
              onClick={() => navigate('/designs')}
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
    </div>
  );
};

export default EditDesign; 