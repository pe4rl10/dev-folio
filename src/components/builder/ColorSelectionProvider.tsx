import React, { useState, useEffect, useCallback } from 'react';
import ColorPicker from './ColorPicker';
import { findTargetElement, applyColorClass, ColorType } from '../../utils/colorSelector';

interface ColorSelectionProviderProps {
  children: React.ReactNode;
}

const ColorSelectionProvider: React.FC<ColorSelectionProviderProps> = ({ children }) => {
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [colorPickerPosition, setColorPickerPosition] = useState({ x: 0, y: 0 });
  const [selectedElement, setSelectedElement] = useState<HTMLElement | null>(null);
  const [currentContainer, setCurrentContainer] = useState<HTMLElement | null>(null);

  // Handle showing the color picker
  const handleShowColorPicker = useCallback((event: Event) => {
    const customEvent = event as CustomEvent;
    const { x, y, container } = customEvent.detail;
    
    // Find the target element near the click coordinates
    const targetElement = findTargetElement(container, x, y);
    
    if (targetElement) {
      setSelectedElement(targetElement);
      setColorPickerPosition({ x, y });
      setIsColorPickerOpen(true);
      setCurrentContainer(container);
    }
  }, []);

  // Add global event listener for the custom event
  useEffect(() => {
    document.addEventListener('show-color-picker', handleShowColorPicker);
    
    return () => {
      document.removeEventListener('show-color-picker', handleShowColorPicker);
    };
  }, [handleShowColorPicker]);

  // Close the color picker
  const handleCloseColorPicker = () => {
    setIsColorPickerOpen(false);
    setSelectedElement(null);
  };

  // Apply color to the selected element
  const handleColorSelect = (colorClass: string, colorType: ColorType) => {
    if (selectedElement) {
      applyColorClass(selectedElement, colorClass, colorType);
      
      // Trigger update event for parent components that need to know about the change
      if (currentContainer) {
        const updateEvent = new CustomEvent('color-update', {
          bubbles: true,
          detail: {
            element: selectedElement,
            colorClass,
            colorType,
            container: currentContainer
          }
        });
        
        currentContainer.dispatchEvent(updateEvent);
      }
    }
  };

  return (
    <>
      {children}
      <ColorPicker
        isOpen={isColorPickerOpen}
        onClose={handleCloseColorPicker}
        onColorSelect={handleColorSelect}
        position={colorPickerPosition}
        currentElement={selectedElement}
      />
    </>
  );
};

export default ColorSelectionProvider; 