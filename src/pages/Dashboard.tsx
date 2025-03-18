import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserTemplates, deleteTemplate } from '../services/templateService';
import { Template } from '../types';
import { TemplateCard, Loading } from '../components';

const Dashboard = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, authLoading, navigate]);

  useEffect(() => {
    const fetchTemplates = async () => {
      if (currentUser) {
        try {
          const userTemplates = await getUserTemplates(currentUser.id);
          setTemplates(userTemplates);
        } catch (error) {
          console.error('Error fetching templates:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchTemplates();
  }, [currentUser]);

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      await deleteTemplate(templateId);
      setTemplates(prevTemplates => prevTemplates.filter(template => template.id !== templateId));
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  };

  if (loading || authLoading) {
    return <Loading />;
  }

  return (
    <div>
      <div className="max-container padding-x p-6 mt-16">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Dashboard</h1>
        
        {templates.length > 0 ? (
          <div>
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Your Templates</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template, index) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onDelete={handleDeleteTemplate}
                  animationDelay={index * 100}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">No Templates Yet</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start building your portfolio by creating a new template in the builder.
            </p>
            <button
              type="button"
              onClick={() => navigate('/builder')}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-md shadow-lg transition-all duration-200 transform hover:scale-105"
            >
              Go to Builder
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard; 