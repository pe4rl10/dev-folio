import React, { useState, useEffect, useRef } from 'react';
import { ColorType } from '../../utils/colorSelector';
import { useColorSelection } from './ColorSelectionProvider';

interface ColorPickerProps {
  isOpen: boolean;
  onClose: () => void;
  position: { x: number; y: number };
}

// Tailwind v4 color palette
const tailwindColors = {
  red: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  orange: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  amber: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  yellow: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  lime: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  green: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  emerald: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  teal: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  cyan: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  sky: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  blue: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  indigo: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  violet: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  purple: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  fuchsia: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  pink: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  rose: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  slate: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  gray: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  zinc: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  neutral: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
  stone: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'],
};

const opacityValues = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

const ColorPicker: React.FC<ColorPickerProps> = ({ 
  isOpen, 
  onClose, 
  position
}) => {
  // Get context directly - this is the key change, we're using context for everything
  const { currentElement, currentColors, updateColor } = useColorSelection();
  
  const [activeTab, setActiveTab] = useState<'text' | 'bg' | 'border'>('text');
  const pickerRef = useRef<HTMLDivElement>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedOpacity, setSelectedOpacity] = useState<number>(100);
  
  // Reset selected color when color picker closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedColor(null);
      setSelectedOpacity(100);
    } else if (currentElement) {
      // Check if there's a preferred color type in the dataset
      const preferredType = currentElement.dataset.preferredColorType as ColorType;
      if (preferredType && (preferredType === 'text' || preferredType === 'bg' || preferredType === 'border')) {
        setActiveTab(preferredType);
        // Clean up after use
        delete currentElement.dataset.preferredColorType;
      }
    }
  }, [isOpen, currentElement]);
  
  // Handle clicking outside the color picker
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Extract current opacity from color class
  const extractCurrentOpacity = (): number => {
    const currentColor = currentColors[activeTab] || '';
    if (!currentColor || currentColor === 'none') return 100;
    
    const parts = currentColor.split('/');
    if (parts.length > 1) {
      const opacityValue = parseInt(parts[1], 10);
      return !isNaN(opacityValue) ? opacityValue : 100;
    }
    
    return 100;
  };
  
  // Set opacity based on current color when tab changes
  useEffect(() => {
    setSelectedOpacity(extractCurrentOpacity());
  }, [activeTab, currentColors]);
  
  if (!isOpen) return null;
  
  // Calculate safe position within viewport
  const calculateSafePosition = () => {
    if (!pickerRef.current) return position;
    
    const rect = pickerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    let { x, y } = position;
    
    // Adjust horizontal position if needed
    if (x + rect.width > viewportWidth) {
      x = viewportWidth - rect.width - 10;
    }
    
    // Adjust vertical position if needed
    if (y + rect.height > viewportHeight) {
      y = viewportHeight - rect.height - 10;
    }
    
    return { x, y };
  };
  
  const safePosition = calculateSafePosition();
  
  // Function to determine element type
  const getElementType = () => {
    if (!currentElement) return null;
    
    const tagName = currentElement.tagName.toLowerCase();
    if (tagName === 'a') return 'link';
    if (tagName === 'button') return 'button';
    return 'text';
  };
  
  const elementType = getElementType();
  
  // Direct color application using context - SIMPLIFIED
  const handleColorSelection = (colorClass: string, type: 'text' | 'bg' | 'border') => {
    // Apply opacity if less than 100% and not "none"
    const colorWithOpacity = colorClass === 'none' 
      ? 'none' 
      : selectedOpacity < 100 
        ? `${colorClass}/${selectedOpacity}`
        : colorClass;
    
    console.log('Directly applying color via picker:', {
      colorWithOpacity,
      type,
      element: currentElement
    });
    
    // Apply the color using context - just like quick color buttons
    if (currentElement) {
      updateColor(colorWithOpacity, type);
    }
    
    setSelectedColor(colorClass);
    
    // Close the color picker after selection
    onClose();
    
    // Reset selected color after animation completes
    setTimeout(() => {
      setSelectedColor(null);
    }, 400); // Match animation duration
  };

  // Check if a color is currently applied to the element
  const isColorSelected = (colorClass: string, type: ColorType): boolean => {
    if (!currentColors[type]) return false;
    
    // Handle opacity in class names like "bg-red-500/50"
    const currentColor = currentColors[type] || '';
    const basePart = currentColor.split('/')[0];
    
    return basePart === colorClass;
  };
  
  return (
    <div 
      ref={pickerRef}
      className="fixed z-50 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 w-64 p-3 animate-fade-in-fast"
      style={{ top: `${safePosition.y}px`, left: `${safePosition.x}px` }}
    >
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {elementType ? `${elementType} colors` : 'Color picker'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-3">
        <button
          type="button"
          onClick={() => setActiveTab('text')}
          className={`px-3 py-2 text-xs font-medium ${
            activeTab === 'text'
              ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
          }`}
        >
          Text
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bg')}
          className={`px-3 py-2 text-xs font-medium ${
            activeTab === 'bg'
              ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
          }`}
        >
          Background
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('border')}
          className={`px-3 py-2 text-xs font-medium ${
            activeTab === 'border'
              ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
          }`}
        >
          Border
        </button>
      </div>
      
      {/* Opacity selector */}
      <div className="mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-600 dark:text-gray-400">Opacity: {selectedOpacity}%</span>
        </div>
        <div className="flex flex-wrap gap-1 mt-1">
          {opacityValues.map(opacity => (
            <button
              key={opacity}
              type="button"
              onClick={() => setSelectedOpacity(opacity)}
              className={`text-xs px-1.5 py-0.5 rounded 
                ${selectedOpacity === opacity 
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' 
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                }`}
            >
              {opacity}
            </button>
          ))}
        </div>
      </div>
      
      <div className="max-h-50 overflow-x-hidden p-1 overflow-y-auto">
        {/* Option to remove color */}
        <div className="mb-4 border-b border-gray-200 dark:border-gray-700 pb-1">
          <button
            type="button"
            onClick={() => handleColorSelection('none', activeTab)}
            className="text-xs font-medium text-gray-600 dark:text-gray-300 flex items-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded px-2 py-1 w-full"
          >
            <span className="w-4 h-4 rounded border border-gray-300 dark:border-gray-600 mr-2 bg-transparent"></span>
            Remove {activeTab} color
          </button>
        </div>
        
        {Object.entries(tailwindColors).map(([colorName, shades]) => (
          <div key={colorName} className="mb-2">
            <div className="grid grid-cols-11 gap-1">
              {shades.map(shade => {
                const colorClass = `${activeTab === 'text' ? 'text' : activeTab === 'bg' ? 'bg' : 'border'}-${colorName}-${shade}`;
                const isActive = isColorSelected(colorClass, activeTab);
                
                // Preview with selected opacity for background
                const previewClass = activeTab === 'bg' 
                  ? selectedOpacity < 100 
                    ? `${colorClass}/${selectedOpacity}` 
                    : colorClass 
                  : `bg-${colorName}-${shade}${selectedOpacity < 100 ? `/${selectedOpacity}` : ''}`;
                
                return (
                  <button
                    key={shade}
                    type="button"
                    onClick={() => handleColorSelection(colorClass, activeTab)}
                    className={`w-4 h-4 rounded ${previewClass} 
                      ${isActive ? 'ring-2 ring-offset-1 ring-blue-500' : 'hover:ring-2 hover:ring-offset-1 hover:ring-gray-400'}
                      transition-all duration-150 ${selectedColor === colorClass ? 'animate-color-pulse' : ''}`}
                    title={`${colorName}-${shade}${selectedOpacity < 100 ? ` (${selectedOpacity}%)` : ''}`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ColorPicker; 