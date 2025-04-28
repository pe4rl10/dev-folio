import { createContext, ReactNode, use, useCallback, useEffect, useMemo, useState } from 'react';
import { createDesign, deleteDesign, getDesigns, updateDesign } from '../services';
import { Design } from '../types';
import { useAuth } from './AuthContext';

interface DesignContextType {
  designs: Design[];
  isLoading: boolean;
  error: string | null;
  refreshDesigns: () => Promise<void>;
  addDesign: (designData: Omit<Design, 'id' | 'docId'>) => Promise<Design>;
  updateDesignById: (docId: string, data: Partial<Omit<Design, 'id' | 'docId'>>) => Promise<void>;
  deleteDesignById: (docId: string) => Promise<void>;
  getDesignsBySectionName: (sectionName: string) => Design[];
}

const DesignContext = createContext<DesignContextType | undefined>(undefined);

export const useDesigns = () => {
  const context = use(DesignContext);
  if (context === undefined) {
    throw new Error('useDesigns must be used within a DesignProvider');
  }
  return context;
};

interface DesignProviderProps {
  children: ReactNode;
}

export const DesignProvider = ({ children }: DesignProviderProps) => {
  const { currentUser } = useAuth();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDesigns = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedDesigns = await getDesigns();
      setDesigns(fetchedDesigns);
    } catch (err) {
      console.error('Failed to fetch designs:', err);
      setError('Failed to load designs. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch designs if user is authenticated
    if (currentUser) {
      fetchDesigns();
    } else {
      // Reset state when not authenticated
      setDesigns([]);
      setIsLoading(false);
    }
  }, [currentUser]);

  const refreshDesigns = useCallback(async () => {
    await fetchDesigns();
  }, []);

  const addDesign = useCallback(async (designData: Omit<Design, 'id' | 'docId'>) => {
    try {
      const newDesign = await createDesign(designData);
      setDesigns(prevDesigns => [...prevDesigns, newDesign]);
      return newDesign;
    } catch (err) {
      console.error('Failed to create design:', err);
      setError('Failed to create design. Please try again.');
      throw err;
    }
  }, []);

  const updateDesignById = useCallback(async (docId: string, data: Partial<Omit<Design, 'id' | 'docId'>>) => {
    try {
      // For active toggle operations, we'll let the component handle the optimistic UI update
      // and avoid unnecessary re-renders for simple toggles
      const isActiveToggleOnly = Object.keys(data).length === 1 && 'active' in data;
      
      // Update in backend
      await updateDesign(docId, data);
      
      // For non-toggle operations or when we have multiple fields to update,
      // update the state to ensure consistency
      if (!isActiveToggleOnly) {
        setDesigns(prevDesigns => 
          prevDesigns.map(design => 
            design.docId === docId ? { ...design, ...data } : design
          )
        );
      }
    } catch (err) {
      console.error('Failed to update design:', err);
      setError('Failed to update design. Please try again.');
      throw err;
    }
  }, []);

  const deleteDesignById = useCallback(async (docId: string) => {
    try {
      await deleteDesign(docId);
      setDesigns(prevDesigns => prevDesigns.filter(design => design.docId !== docId));
    } catch (err) {
      console.error('Failed to delete design:', err);
      setError('Failed to delete design. Please try again.');
      throw err;
    }
  }, []);

  const getDesignsBySectionName = useCallback((sectionName: string): Design[] => {
    return designs.filter(design => design.pageSection.name === sectionName);
  }, [designs]);

  const value = useMemo(() => ({
    designs,
    isLoading,
    error,
    refreshDesigns,
    addDesign,
    updateDesignById,
    deleteDesignById,
    getDesignsBySectionName
  }), [designs, isLoading, error, refreshDesigns, addDesign, updateDesignById, deleteDesignById, getDesignsBySectionName]);

  return (
    <DesignContext value={value}>
      {children}
    </DesignContext>
  );
}; 