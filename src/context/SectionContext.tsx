import { ReactNode, createContext, use, useCallback, useEffect, useMemo, useState } from 'react';
import { createSection, deleteSection, getCurrentUserId, getSections, updateUserSections, updateSection, updateSectionsOrder } from '../services';
import { Section } from '../types';
import { useAuth } from './AuthContext';

interface SectionContextType {
  sections: Section[];
  isLoading: boolean;
  error: string | null;
  refreshSections: () => Promise<void>;
  addSection: (sectionData: Omit<Section, 'id'>) => Promise<Section>;
  updateSectionById: (id: number, data: Partial<Omit<Section, 'id'>>) => Promise<void>;
  deleteSectionById: (id: number) => Promise<void>;
  reorderSections: (reorderedSections: Section[]) => Promise<void>;
  updateAllUserSections: (sections: Section[]) => Promise<void>;
}

const SectionContext = createContext<SectionContextType | undefined>(undefined);

export const useSections = () => {
  const context = use(SectionContext);
  if (context === undefined) {
    throw new Error('useSections must be used within a SectionProvider');
  }
  return context;
};

interface SectionProviderProps {
  children: ReactNode;
}

export const SectionProvider = ({ children }: SectionProviderProps) => {
  const { currentUser } = useAuth();
  const [sections, setSections] = useState<Section[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSections = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedSections = await getSections();
      setSections(fetchedSections);
    } catch (err) {
      console.error('Failed to fetch sections:', err);
      setError('Failed to load sections. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchSections();
    } else {
      setSections([]);
      setIsLoading(false);
    }
  }, [currentUser]);

  const refreshSections = useCallback(async () => {
    await fetchSections();
  }, []);

  const addSection = useCallback(async (sectionData: Omit<Section, 'id'>) => {
    try {
      const newSection = await createSection(sectionData);
      setSections(prevSections => [...prevSections, newSection]);
      return newSection;
    } catch (err) {
      console.error('Failed to create section:', err);
      setError('Failed to create section. Please try again.');
      throw err;
    }
  }, []);

  const updateSectionById = useCallback(async (id: number, data: Partial<Omit<Section, 'id'>>) => {
    try {
      await updateSection(id, data);
      setSections(prevSections => 
        prevSections.map(section => 
          section.id === id ? { ...section, ...data } : section
        )
      );
    } catch (err) {
      console.error('Failed to update section:', err);
      setError('Failed to update section. Please try again.');
      throw err;
    }
  }, []);

  const deleteSectionById = useCallback(async (id: number) => {
    try {
      await deleteSection(id);
      setSections(prevSections => prevSections.filter(section => section.id !== id));
    } catch (err) {
      console.error('Failed to delete section:', err);
      setError('Failed to delete section. Please try again.');
      throw err;
    }
  }, []);

  const reorderSections = useCallback(async (reorderedSections: Section[]) => {
    try {
      await updateSectionsOrder(reorderedSections);
      setSections(reorderedSections);
    } catch (err) {
      console.error('Failed to reorder sections:', err);
      setError('Failed to reorder sections. Please try again.');
      throw err;
    }
  }, []);

  const updateAllUserSections = useCallback(async (sections: Section[]) => {
    try {
      const userId = getCurrentUserId();
      await updateUserSections(userId, sections);
    } catch (err) {
      console.error('Failed to update all user sections:', err);
    }
  }, []);

  const value = useMemo(() => ({
    sections,
    isLoading,
    error,
    refreshSections,
    addSection,
    updateSectionById,
    deleteSectionById,
    reorderSections,
    updateAllUserSections
  }), [sections, isLoading, error, refreshSections, addSection, updateSectionById, deleteSectionById, reorderSections, updateAllUserSections]);

  return (
    <SectionContext value={value}>
      {children}
    </SectionContext>
  );
};