import React, { useState, useEffect, useCallback } from 'react';
import ColorPicker from './ColorPicker';
import { findTargetElement, applyColorClass, ColorType, getCurrentColors } from '../../utils/colorSelector';

interface ColorSelectionProviderProps {
  children: React.ReactNode;
}

const ColorSelectionProvider: React.FC<ColorSelectionProviderProps> = ({ children }) => {
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [colorPickerPosition, setColorPickerPosition] = useState({ x: 0, y: 0 });
  const [selectedElement, setSelectedElement] = useState<HTMLElement | null>(null);
  const [currentContainer, setCurrentContainer] = useState<HTMLElement | null>(null);
  const [currentColors, setCurrentColors] = useState<Record<ColorType, string | null>>({
    text: null,
    bg: null,
    border: null
  });

  // Update current colors whenever the selected element changes
  useEffect(() => {
    if (selectedElement) {
      setCurrentColors(getCurrentColors(selectedElement));
    } else {
      setCurrentColors({ text: null, bg: null, border: null });
    }
  }, [selectedElement]);

  // Add/remove selection outline when an element is selected
  useEffect(() => {
    if (selectedElement) {
      // Add a highlight outline to show which element is selected
      selectedElement.setAttribute('data-color-editing', 'true');
      
      // Store the original outline to restore later
      if (!selectedElement.hasAttribute('data-original-outline')) {
        selectedElement.setAttribute('data-original-outline', selectedElement.style.outline || '');
        selectedElement.setAttribute('data-original-outline-offset', selectedElement.style.outlineOffset || '');
      }
      
      // Apply a visual indicator
      selectedElement.style.outline = '2px dashed rgba(59, 130, 246, 0.5)';
      selectedElement.style.outlineOffset = '2px';
    }
    
    return () => {
      if (selectedElement) {
        // Clean up the selection highlight
        selectedElement.removeAttribute('data-color-editing');
        
        // Restore original outline
        const originalOutline = selectedElement.getAttribute('data-original-outline');
        const originalOutlineOffset = selectedElement.getAttribute('data-original-outline-offset');
        
        if (originalOutline !== null) {
          selectedElement.style.outline = originalOutline;
        } else {
          selectedElement.style.removeProperty('outline');
        }
        
        if (originalOutlineOffset !== null) {
          selectedElement.style.outlineOffset = originalOutlineOffset;
        } else {
          selectedElement.style.removeProperty('outline-offset');
        }
        
        selectedElement.removeAttribute('data-original-outline');
        selectedElement.removeAttribute('data-original-outline-offset');
      }
    };
  }, [selectedElement]);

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
    // Always trigger a final update to ensure we save the latest state
    if (selectedElement && currentContainer) {
      triggerUpdate(selectedElement, currentContainer);
    }
    
    setIsColorPickerOpen(false);
    setSelectedElement(null);
  };

  // Function to trigger the update event
  const triggerUpdate = (element: HTMLElement, container: HTMLElement) => {
    const updateEvent = new CustomEvent('color-update', {
      bubbles: true,
      detail: {
        element,
        container
      }
    });
    
    container.dispatchEvent(updateEvent);
  };

  // Apply color to the selected element
  const handleColorSelect = (colorClass: string, colorType: ColorType) => {
    if (selectedElement) {
      // Apply the color class
      applyColorClass(selectedElement, colorClass, colorType);
      
      // Update our internal state
      setCurrentColors(prevColors => ({
        ...prevColors,
        [colorType]: colorClass
      }));
      
      // Trigger update event for parent components
      if (currentContainer) {
        // Use a small timeout to ensure the DOM has updated with the new classes
        setTimeout(() => {
          triggerUpdate(selectedElement, currentContainer);
        }, 50);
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
        currentColors={currentColors}
      />
    </>
  );
};

export default ColorSelectionProvider; 