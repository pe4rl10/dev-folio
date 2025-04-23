import { useEffect, useState } from "react";
import { FaArrowRight, FaLayerGroup, FaSearch, FaUsers } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import {
  EmptyTemplateState,
  ListView,
  Loading,
  Modal,
  PortfolioIllustration,
  TemplateCard,
  TemplateCardLoading,
  ViewToggle
} from "../components";
import { useAuth } from "../context";
import { deleteTemplate, getAllTemplates } from "../services";
import { Template } from "../types";

const Dashboard = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(
    null
  );
  const [yourTemplatesSearch, setYourTemplatesSearch] = useState("");
  const [otherTemplatesSearch, setOtherTemplatesSearch] = useState("");
  const [yourTemplatesView, setYourTemplatesView] = useState<"grid" | "list">("grid");
  const [otherTemplatesView, setOtherTemplatesView] = useState<"grid" | "list">("grid");

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate("/login");
    }
  }, [currentUser, authLoading, navigate]);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    const loadTemplates = async () => {
      if (authLoading) return;
      try {
        setTemplatesLoading(true);
        const allTemplates = await getAllTemplates();
        setTemplates(allTemplates);
      } catch (error) {
        console.error("Error loading templates:", error);
      } finally {
        timeoutId = setTimeout(() => {
          setTemplatesLoading(false);
        }, 1500);
      }
    };

    if (currentUser) {
      loadTemplates();
    }
    return () => {
      // Cleanup timeout if the component unmounts before it resolves
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
  }, [currentUser, authLoading]);

  // Show loading when either authentication or templates are loading
  if (authLoading) {
    return <Loading />;
  }

  // Add this function to check if user has any templates with search filter
  const getUserTemplates = () => {
    const userTemplates = templates.filter((template) => template.userId === currentUser?.id);
    if (!yourTemplatesSearch.trim()) return userTemplates;
    
    return userTemplates.filter((template) => 
      template.name.toLowerCase().includes(yourTemplatesSearch.toLowerCase()) || 
      (template.displayName && template.displayName.toLowerCase().includes(yourTemplatesSearch.toLowerCase()))
    );
  };
  
  // Add this function to get other templates with search filter
  const getOtherTemplates = () => {
    const otherTemplates = templates.filter((template) => template.userId !== currentUser?.id);
    if (!otherTemplatesSearch.trim()) return otherTemplates;
    
    return otherTemplates.filter((template) => 
      template.name.toLowerCase().includes(otherTemplatesSearch.toLowerCase()) ||
      (template.displayName && template.displayName.toLowerCase().includes(otherTemplatesSearch.toLowerCase()))
    );
  };

  const handleDeleteClick = (template: Template) => {
    setTemplateToDelete(template);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!templateToDelete) return;

    try {
      await deleteTemplate(templateToDelete.id);
      setTemplates(templates.filter((t) => t.id !== templateToDelete.id));
      setDeleteModalOpen(false);
      setTemplateToDelete(null);
    } catch (error) {
      console.error("Error deleting template:", error);
      alert("Failed to delete template. Please try again.");
    }
  };

  const handleUseTemplate = (templateId: string, isUserTemplate: boolean) => {
    navigate(`/builder?template=${templateId}&isUserTemplate=${isUserTemplate}`);
  };

  return (
    <>
      <title>Dashboard - Portfolio Builder</title>
      <meta name="description" content="Dashboard is a place where you can create new portfolio templates, manage your existing templates and view/use other users' templates" />
      <div className="max-h-[91vh] bg-gray-50 dark:bg-gray-900 mt-14 overflow-y-auto">
        <div className="max-container padding-x pb-8">
          {/* Integrated Banner */}
          <div className="relative mb-12">
            {/* Animated shapes with more subtle colors */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-purple-100/50 dark:bg-purple-900/10 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
            <div
              className="absolute bottom-0 lg:right-0 right-10 w-40 h-40 bg-indigo-100/50 dark:bg-indigo-900/10 rounded-full translate-x-1/4 translate-y-1/4 animate-pulse"
              style={{ animationDelay: "1s" }}
            ></div>
            <div
              className="absolute top-1/2 right-1/4 w-24 h-24 bg-pink-100/50 dark:bg-pink-900/10 rounded-full animate-ping opacity-40"
              style={{ animationDuration: "3s" }}
            ></div>

            <div className="relative flex flex-col lg:flex-row items-center gap-8 z-10 py-8">
              {/* Banner Content */}
              <div className="flex-1">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-montserrat font-bold text-gray-900 dark:text-white mb-4">
                  Welcome
                  {currentUser?.displayName ? `, ${currentUser.displayName}` : ""}
                  !
                </h1>
                <p className="font-proxima-nova text-lg text-gray-600 dark:text-gray-300 mb-6">
                  Create beautiful portfolios in minutes. Start from scratch or
                  use a template.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/builder?new=true")}
                  className="inline-flex items-center gap-2 bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:via-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-proxima-nova font-semibold transition-all duration-200 hover:scale-105 cursor-pointer"
                >
                  Create New Portfolio
                  <FaArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Animated illustration */}
              <PortfolioIllustration />
            </div>
          </div>

          {/* Your Templates Section */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <h2 className="text-2xl font-montserrat font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <FaLayerGroup size={30} className="text-indigo-500 me-2" />
                Your Templates
              </h2>
              
              <div className="flex flex-col-reverse items-start sm:flex-row sm:items-center gap-4 w-full sm:w-auto">
                {/* View Toggle for Your Templates */}
                <ViewToggle 
                  currentView={yourTemplatesView} 
                  onToggle={setYourTemplatesView} 
                />
                {/* Search input for Your Templates */}
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Search your templates..."
                    value={yourTemplatesSearch}
                    onChange={(e) => setYourTemplatesSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 font-proxima-nova rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
                  />
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                </div>
              </div>
            </div>

            {templatesLoading ? (
              <TemplateCardLoading />
            ) : getUserTemplates().length === 0 ? (
              <EmptyTemplateState
                message={yourTemplatesSearch ? "No matching templates found" : "No Templates Found"}
                subMessage={yourTemplatesSearch ? "Try a different search term" : "Start creating your portfolio templates"}
              />
            ) : yourTemplatesView === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {getUserTemplates().map((template, index) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    index={index}
                    isUserTemplate={true}
                    onDelete={handleDeleteClick}
                    onUseTemplate={handleUseTemplate}
                  />
                ))}
              </div>
            ) : (
              <ListView
                templates={getUserTemplates()}
                isUserTemplates={true}
                onDelete={handleDeleteClick}
                onUseTemplate={handleUseTemplate}
              />
            )}
          </div>

          {/* Other Templates Section */}
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <h2 className="text-2xl font-montserrat font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <FaUsers size={30} className="text-indigo-500 me-2" />
                Other Templates
              </h2>
              
              <div className="flex flex-col-reverse items-start sm:flex-row sm:items-center gap-4 w-full sm:w-auto">
                {/* View Toggle for Other Templates */}
                <ViewToggle 
                  currentView={otherTemplatesView} 
                  onToggle={setOtherTemplatesView} 
                />
                {/* Search input for Other Templates */}
                <div className="relative w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Search other templates..."
                    value={otherTemplatesSearch}
                    onChange={(e) => setOtherTemplatesSearch(e.target.value)}
                    className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                </div>
              </div>
            </div>

            {templatesLoading ? (
              <TemplateCardLoading />
            ) : getOtherTemplates().length === 0 ? (
              <EmptyTemplateState 
                message={otherTemplatesSearch ? "No matching templates found" : "No Other Templates Found"} 
                subMessage={otherTemplatesSearch ? "Try a different search term" : ""}
              />
            ) : otherTemplatesView === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {getOtherTemplates().map((template, index) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    index={index}
                    onUseTemplate={handleUseTemplate}
                  />
                ))}
              </div>
            ) : (
              <ListView
                templates={getOtherTemplates()}
                onUseTemplate={handleUseTemplate}
              />
            )}
          </div>
        </div>

        <Modal
          isOpen={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setTemplateToDelete(null);
          }}
          title="Confirm Delete"
        >
          <div className="p-4">
            <p className="font-proxima-nova text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete the template "{templateToDelete?.name}
              "?
            </p>

            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setTemplateToDelete(null);
                }}
                className="px-4 py-2 bg-gray-300 font-proxima-nova dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 font-proxima-nova text-white rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </>
  );
};

export default Dashboard;
