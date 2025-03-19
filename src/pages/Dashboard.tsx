import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getAllTemplates } from "../services/templateService";
import { Template } from "../types";
import { FaLayerGroup, FaArrowRight, FaUsers } from "react-icons/fa";
import Loading from "../components/Loading";
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Collections } from '../services/collections';

const Dashboard = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [userDisplayNames, setUserDisplayNames] = useState<{ [key: string]: string | null }>({});
  const [_, setTemplatesLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate("/login");
    }
  }, [currentUser, authLoading, navigate]);

  useEffect(() => {
    const loadTemplates = async () => {
      if (authLoading) return;
      
      try {
        setTemplatesLoading(true);
        const allTemplates = await getAllTemplates();
        setTemplates(allTemplates);

        // Fetch display names for all unique users
        const uniqueUserIds = [...new Set(allTemplates.map(template => template.userId))];
        const displayNames: { [key: string]: string | null } = {};
        
        for (const userId of uniqueUserIds) {
          const userDoc = await getDoc(doc(db, Collections.USERS_COLLECTION, userId));
          if (userDoc.exists()) {
            displayNames[userId] = userDoc.data().displayName;
          }
        }
        
        setUserDisplayNames(displayNames);
      } catch (error) {
        console.error("Error loading templates:", error);
      } finally {
        setTemplatesLoading(false);
      }
    };

    if (currentUser) {
      loadTemplates();
    }
  }, [currentUser, authLoading]);

  // Only show loading when authentication is loading
  if (authLoading) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Integrated Banner */}
        <div className="relative mb-12">
          {/* Animated shapes with more subtle colors */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-purple-100/50 dark:bg-purple-900/10 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
          <div
            className="absolute bottom-0 right-0 w-40 h-40 bg-indigo-100/50 dark:bg-indigo-900/10 rounded-full translate-x-1/4 translate-y-1/4 animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
          <div
            className="absolute top-1/2 right-1/4 w-24 h-24 bg-pink-100/50 dark:bg-pink-900/10 rounded-full animate-ping opacity-40"
            style={{ animationDuration: "3s" }}
          ></div>

          <div className="relative flex flex-col lg:flex-row items-center gap-8 z-10 py-8">
            {/* Banner Content */}
            <div className="flex-1">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Welcome{currentUser?.displayName ? `, ${currentUser.displayName}` : ""}!
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
                Create beautiful portfolios in minutes. Start from scratch or
                use a template.
              </p>
              <button
                onClick={() => navigate("/builder?new=true")}
                className="inline-flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-purple-700 transition-all duration-200 hover:scale-105"
              >
                Create New Portfolio
                <FaArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Animated illustration */}
            <div className="w-full lg:w-auto flex-shrink-0">
              <div className="relative w-64 h-64 mx-auto">
                {/* Simple animated portfolio illustration */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-40 h-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2 animate-float">
                    <div className="w-full h-4 bg-purple-400 dark:bg-purple-600 rounded mb-3"></div>
                    <div className="w-3/4 h-2 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                    <div className="w-1/2 h-2 bg-gray-200 dark:bg-gray-600 rounded mb-4"></div>
                    <div className="w-full h-20 bg-indigo-100 dark:bg-indigo-900/50 rounded mb-3"></div>
                    <div className="w-full h-8 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                    <div className="w-full h-8 bg-gray-200 dark:bg-gray-600 rounded"></div>
                  </div>
                </div>

                <style
                  dangerouslySetInnerHTML={{
                    __html: `
                  @keyframes float {
                    0% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
                    100% { transform: translateY(0px); }
                  }
                  .animate-float {
                    animation: float 3s ease-in-out infinite;
                  }
                  `,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Your Templates Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FaLayerGroup className="text-purple-500" />
              Your Templates
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {templates
              .filter((template) => template.userId === currentUser?.id)
              .map((template) => (
                <div
                  key={template.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700 group"
                >
                  <div className="aspect-video bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {template.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                      Created: {template.createdAt.toLocaleDateString()}
                    </p>
                    {userDisplayNames[template.userId] && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                        By: {userDisplayNames[template.userId]}
                      </p>
                    )}
                    <button
                      onClick={() => navigate(`/builder?template=${template.id}`)}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors duration-300"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Other Templates Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FaUsers className="text-purple-500" />
              Other Templates
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {templates
              .filter((template) => template.userId !== currentUser?.id)
              .map((template) => (
                <div
                  key={template.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700 group"
                >
                  <div className="aspect-video bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {template.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                      Created: {template.createdAt.toLocaleDateString()}
                    </p>
                    {userDisplayNames[template.userId] && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                        By: {userDisplayNames[template.userId]}
                      </p>
                    )}
                    <button
                      onClick={() => navigate(`/builder?template=${template.id}`)}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors duration-300"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
