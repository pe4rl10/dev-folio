import { Template } from '../types';
import { FaImage, FaCalendarAlt, FaUser } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Collections } from '../services/collections';

interface TemplateCardProps {
  template: Template;
  animationDelay?: number;
}

const TemplateCard: React.FC<TemplateCardProps> = ({ template, animationDelay = 0 }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [creatorName, setCreatorName] = useState<string>('');

  useEffect(() => {
    const fetchCreatorName = async () => {
      try {
        const userDoc = await getDoc(doc(db, Collections.USERS_COLLECTION, template.userId));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setCreatorName(userData.name || userData.email || 'Anonymous');
        }
      } catch (error) {
        console.error('Error fetching creator name:', error);
        setCreatorName('Anonymous');
      }
    };

    fetchCreatorName();
  }, [template.userId]);

  const handleUseTemplate = () => {
    navigate(`/builder?template=${template.id}`);
  };

  const isOwner = currentUser?.id === template.userId;

  return (
    <div 
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 opacity-0 animate-fade-in-up [animation-fill-mode:forwards] hover:shadow-lg transition-all duration-300"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <FaImage className="text-purple-600 dark:text-purple-400" size={20} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{template.name}</h3>
          </div>
        </div>

        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-4">
          <div className="flex items-center mr-4">
            <FaCalendarAlt className="mr-1" size={14} />
            {template.createdAt.toLocaleDateString()}
          </div>
          <div className="flex items-center">
            <FaUser className="mr-1" size={14} />
            {creatorName}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleUseTemplate}
            className={`px-4 py-2 bg-gradient-to-r ${
              isOwner 
                ? 'from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700' 
                : 'from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
            } text-white rounded-md transition-all duration-200 transform hover:scale-105`}
          >
            {isOwner ? 'Edit Template' : 'Use Template'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TemplateCard; 