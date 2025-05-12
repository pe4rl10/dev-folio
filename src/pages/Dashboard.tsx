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
import { useAuth, useTemplates, useSections } from "../context";
import { Section, Template } from "../types";

const Dashboard = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { templates, userTemplates, otherTemplates, isLoading: templatesLoading, deleteTemplate, setCurrentTemplate } = useTemplates();
  const { sections, refreshSections, updateAllUserSections } = useSections();
  const navigate = useNavigate();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(
    null
  );
  const [yourTemplatesSearch, setYourTemplatesSearch] = useState("");
  const [otherTemplatesSearch, setOtherTemplatesSearch] = useState("");
  const [yourTemplatesView, setYourTemplatesView] = useState<"grid" | "list">("grid");
  const [otherTemplatesView, setOtherTemplatesView] = useState<"grid" | "list">("grid");
  const [useTemplateModalOpen, setUseTemplateModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [sectionNeedsModification, setSectionNeedsModification] = useState<boolean>(false);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate("/login");
    }
  }, [currentUser, authLoading, navigate]);

  // Show loading when either authentication or templates are loading
  if (authLoading) {
    return <Loading />;
  }

  // Add this function to filter user templates with search
  const getUserTemplates = () => {
    if (!yourTemplatesSearch.trim()) return userTemplates;
    
    return userTemplates.filter((template) => 
      template.name.toLowerCase().includes(yourTemplatesSearch.toLowerCase()) || 
      (template.displayName && template.displayName.toLowerCase().includes(yourTemplatesSearch.toLowerCase()))
    );
  };
  
  // Add this function to filter other templates with search
  const getOtherTemplates = () => {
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
      await deleteTemplate(templateToDelete.id, templateToDelete.previewImageUrl);
      setDeleteModalOpen(false);
      setTemplateToDelete(null);
    } catch (error) {
      console.error("Error deleting template:", error);
      alert("Failed to delete template. Please try again.");
    }
  };

  // Updated handleUseTemplate function
  const handleUseTemplate = (templateId: string) => {
    // Find the template object
    const template = templates.find(t => t.id === templateId);
    if (!template) {
      console.error("Template not found");
      return;
    }
    
    // Get all section names from the template's canvasDesigns
    const templateSectionNames = Object.values(template.canvasDesigns)
    .filter(design => design !== null)
    .map(design => design?.pageSection?.name)
    .filter((name): name is string => name !== undefined);
  
    // Check if all template sections exist in the user's sections
    const missingSections = templateSectionNames.filter(
      templateSectionName => !sections.some(section => section.name === templateSectionName)
    );

    if (missingSections.length === 0) {
      setCurrentTemplate(template);
      navigate("/builder");
    } else {
      setSelectedTemplate(template);
      setUseTemplateModalOpen(true);
      setSectionNeedsModification(true);
    }
  };
  
  // Function to check and update sections if needed
  const checkAndUpdateSections = async () => {
    if (!selectedTemplate) return;
    if (!sectionNeedsModification) return;
    try {
      const newSections = Object.values(selectedTemplate.canvasDesigns)
        .filter(design => design !== null)
        .map(design => design?.pageSection)
        .filter((section): section is Section => section !== null);

      await updateAllUserSections(newSections);
      await refreshSections();

      // Navigate to builder with the template
      setCurrentTemplate(selectedTemplate);
      navigate("/builder");
    } catch (error) {
      console.error("Error updating sections:", error);
      alert("Failed to update sections. Please try again.");
    } finally {
      setUseTemplateModalOpen(false);
      setSelectedTemplate(null);
    }
  };
  
  // Function to continue without section check/modification
  const continueWithoutModification = () => {
    if (selectedTemplate) {
      setCurrentTemplate(selectedTemplate);
      navigate("/builder");
    }
    setUseTemplateModalOpen(false);
    setSelectedTemplate(null);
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
                  className="inline-flex items-center gap-2 bg-linear-to-tr from-10%  hover:to-cyan-300 hover:via-indigo-500 via-60% hover:from-purple-600 to-cyan-400 via-indigo-600 from-purple-700 text-white px-6 py-3 rounded-xl font-proxima-nova font-semibold transition-all duration-300 hover:scale-105 cursor-pointer"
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

        {/* Template Delete Modal */}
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
        
        {/* Template Use Options Modal */}
        <Modal
          isOpen={useTemplateModalOpen && sectionNeedsModification}
          onClose={() => {
            setUseTemplateModalOpen(false);
            setSelectedTemplate(null);
          }}
          title="Template Options"
        >
          <div className="p-4">
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              How would you like to proceed with the template "{selectedTemplate?.name}"?
            </p>
            
            <div className="flex flex-col gap-4 mb-6">
              <button
                type="button"
                onClick={checkAndUpdateSections}
                className="p-4 bg-teal-100/70 dark:bg-teal-900 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-teal-600/40 dark:hover:bg-teal-800 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] text-left cursor-pointer"
              >
                <h3 className="font-semibold text-gray-800 dark:text-white text-lg mb-2">Check & Update Sections</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  This will check if all sections used in this template exist in your portfolio, and create any missing sections.
                </p>
              </button>
              
              <button
                type="button"
                onClick={continueWithoutModification}

                className="p-4 bg-yellow-50 dark:bg-amber-800/30 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-yellow-600/20 dark:hover:bg-amber-800/50 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] text-left cursor-pointer"
              >
                <h3 className="font-semibold text-gray-800 dark:text-white text-lg mb-2">Continue Without Modification</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  Proceed without creating required sections. <em className="text-amber-500">This may result in some sections not being displayed.</em >
                </p>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setUseTemplateModalOpen(false);
                  setSelectedTemplate(null);
                }}
                className="px-4 py-2 bg-gray-300 font-proxima-nova dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </>
  );
};

export default Dashboard;
