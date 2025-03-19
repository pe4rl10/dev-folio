import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { saveCanvasDesigns } from '../services/canvasService';
import { CanvasDesigns } from '../types';

interface CanvasContextType {
  canvasDesigns: CanvasDesigns;
  setCanvasDesigns: (designs: CanvasDesigns) => void;
}

const CanvasContext = createContext<CanvasContextType | undefined>(undefined);

export const CanvasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [canvasDesigns, setCanvasDesigns] = useState<CanvasDesigns>({});

  // Auto-save when canvasDesigns changes
  useEffect(() => {
    const saveDesigns = async () => {
      if (!currentUser || Object.keys(canvasDesigns).length === 0) return;

      try {
        await saveCanvasDesigns(currentUser.id, canvasDesigns);
      } catch (error) {
        console.error('Error auto-saving canvas designs:', error);
      }
    };

  

    // Debounce the save operation to avoid too many API calls
    const timeoutId = setTimeout(saveDesigns, 1000);
    return () => clearTimeout(timeoutId);
  }, [canvasDesigns, currentUser]);

  return (
    <CanvasContext.Provider value={{ canvasDesigns, setCanvasDesigns }}>
      {children}
    </CanvasContext.Provider>
  );
};

export const useCanvas = () => {
  const context = useContext(CanvasContext);
  if (context === undefined) {
    throw new Error('useCanvas must be used within a CanvasProvider');
  }
  return context;
}; 