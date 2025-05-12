import { ReactNode, createContext, use, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  saveTemplate, 
  getAllTemplates, 
  deleteTemplate,
  deleteTemplateImage,
  uploadCanvasImage,
  updateExistingTemplate as updateTemplateService
} from '../services';
import { Template, CanvasDesigns } from '../types';
import { useAuth } from './AuthContext';

interface TemplateContextType {
  templates: Template[];
  userTemplates: Template[];
  otherTemplates: Template[];
  isLoading: boolean;
  error: string | null;
  saveTemplate: (
    name: string, 
    canvasDesigns: CanvasDesigns, 
    previewImageUrl?: string | null,
    description?: string | null,
    globalStyles?: string,
    globalScript?: string
  ) => Promise<string>;
  updateTemplate: (
    templateId: string,
    canvasDesigns: CanvasDesigns,
    previewImageUrl?: string | null,
    description?: string | null,
    globalStyles?: string,
    globalScript?: string
  ) => Promise<void>;
  deleteTemplate: (templateId: string, previewImageUrl?: string | null) => Promise<void>;
  uploadTemplateImage: (imageData: string, templateName: string) => Promise<string>;
  refreshTemplates: () => Promise<void>;
  currentTemplate: Template | null;
  setCurrentTemplate: (template: Template | null) => void;
}

const TemplateContext = createContext<TemplateContextType | undefined>(undefined);

export const TemplateProvider = ({ children }: { children: ReactNode }) => {
  const { currentUser } = useAuth();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTemplate, setCurrentTemplate] = useState<Template | null>(null);

  const fetchTemplates = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const allTemplates = await getAllTemplates();
      setTemplates(allTemplates);
    } catch (err) {
      console.error('Error loading templates:', err);
      setError('Failed to load templates');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch templates if user is authenticated
    if (currentUser) {
      fetchTemplates();
    } else {
      // Reset state when not authenticated
      setTemplates([]);
      setIsLoading(false);
    }
  }, [currentUser]);

  // Filter templates for the current user
  const userTemplates = templates.filter(
    (template) => currentUser && template.userId === currentUser.id
  );

  // Filter templates not belonging to the current user
  const otherTemplates = templates.filter(
    (template) => !currentUser || template.userId !== currentUser.id
  );

  // Save a new template
  const saveNewTemplate = useCallback(async (
    name: string,
    canvasDesigns: CanvasDesigns,
    previewImageUrl?: string | null,
    description?: string | null,
    globalStyles?: string,
    globalScript?: string
  ): Promise<string> => {
    if (!currentUser) {
      throw new Error('User must be logged in to save templates');
    }

    try {
      await saveTemplate(
        currentUser.id,
        name,
        canvasDesigns,
        currentUser.displayName,
        previewImageUrl,
        description || "",
        globalStyles,
        globalScript
      );
      await fetchTemplates(); // Refresh the templates list
      return name;
    } catch (err) {
      console.error('Error saving template:', err);
      throw err;
    }
  }, [currentUser]);

  // Update an existing template
  const updateExistingTemplate = useCallback(async (
    templateId: string,
    canvasDesigns: CanvasDesigns,
    previewImageUrl?: string | null,
    description?: string | null,
    globalStyles?: string,
    globalScript?: string
  ): Promise<void> => {
    if (!currentUser) {
      throw new Error('User must be logged in to update templates');
    }

    try {
      // Find the template to check if it exists
      const template = templates.find(t => t.id === templateId);
      if (!template) {
        throw new Error('Template not found');
      }

      // If there's an existing image URL and a new one is provided, delete the old one
      if (template.previewImageUrl && previewImageUrl && template.previewImageUrl !== previewImageUrl) {
        await deleteTemplateImage(template.previewImageUrl);
      }

      // Use the updateTemplateService to update the existing document
      await updateTemplateService(
        templateId,
        canvasDesigns,
        previewImageUrl ?? template.previewImageUrl ?? null,
        description ?? template.description ?? null,
        globalStyles,
        globalScript
      );
      
      await fetchTemplates(); // Refresh the templates list
    } catch (err) {
      console.error('Error updating template:', err);
      throw err;
    }
  }, [currentUser, templates]);

  // Delete a template and its image if exists
  const deleteTemplateWithImage = useCallback(async (
    templateId: string,
    previewImageUrl?: string | null
  ): Promise<void> => {
    try {
      if (previewImageUrl) {
        await deleteTemplateImage(previewImageUrl);
      }
      await deleteTemplate(templateId);
      await fetchTemplates(); // Refresh the templates list
    } catch (err) {
      console.error('Error deleting template:', err);
      throw err;
    }
  }, []);

  // Upload a template preview image
  const uploadImage = useCallback(async (
    imageData: string,
    templateName: string
  ): Promise<string> => {
    try {
      return await uploadCanvasImage(imageData, templateName);
    } catch (err) {
      console.error('Error uploading template image:', err);
      throw err;
    }
  }, []);

  const value = useMemo(() => ({
    templates,
    userTemplates,
    otherTemplates,
    isLoading,
    error,
    currentTemplate,
    setCurrentTemplate,
    saveTemplate: saveNewTemplate,
    updateTemplate: updateExistingTemplate,
    deleteTemplate: deleteTemplateWithImage,
    uploadTemplateImage: uploadImage,
    refreshTemplates: fetchTemplates
  }), [templates, userTemplates, otherTemplates, isLoading, error, currentTemplate, setCurrentTemplate, saveNewTemplate, updateExistingTemplate, deleteTemplateWithImage, uploadImage]);

  return (
    <TemplateContext value={value}>
      {children}
    </TemplateContext>
  );
};

export const useTemplates = (): TemplateContextType => {
  const context = use(TemplateContext);
  if (context === undefined) {
    throw new Error('useTemplates must be used within a TemplateProvider');
  }
  return context;
}; 