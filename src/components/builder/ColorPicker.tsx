import React, { useState, useEffect, useRef } from 'react';
import './colorPickerAnimation.css';

interface ColorPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onColorSelect: (colorClass: string, type: 'text' | 'bg' | 'border') => void;
  position: { x: number; y: number };
  currentElement: HTMLElement | null;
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

const ColorPicker: React.FC<ColorPickerProps> = ({ 
  isOpen, 
  onClose, 
  onColorSelect, 
  position,
  currentElement
}) => {
  const [activeTab, setActiveTab] = useState<'text' | 'bg' | 'border'>('text');
  const pickerRef = useRef<HTMLDivElement>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  
  // Reset selected color when color picker closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedColor(null);
    }
  }, [isOpen]);
  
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
  
  // Handle color selection with animation
  const handleColorSelection = (colorClass: string, type: 'text' | 'bg' | 'border') => {
    setSelectedColor(colorClass);
    onColorSelect(colorClass, type);
    
    // Reset selected color after animation completes
    setTimeout(() => {
      setSelectedColor(null);
    }, 400); // Match animation duration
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
      
      <div className="max-h-60 overflow-y-auto">
        {Object.entries(tailwindColors).map(([colorName, shades]) => (
          <div key={colorName} className="mb-4">
            <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 capitalize">{colorName}</h4>
            <div className="grid grid-cols-11 gap-1">
              {shades.map(shade => {
                const colorClass = `${activeTab === 'text' ? 'text' : activeTab === 'bg' ? 'bg' : 'border'}-${colorName}-${shade}`;
                return (
                  <button
                    key={shade}
                    type="button"
                    onClick={() => handleColorSelection(colorClass, activeTab)}
                    className={`w-4 h-4 rounded ${activeTab === 'bg' ? colorClass : `bg-${colorName}-${shade}`} hover:ring-2 hover:ring-offset-1 hover:ring-gray-400 transition-all duration-150 ${selectedColor === colorClass ? 'color-selected' : ''}`}
                    title={`${colorName}-${shade}`}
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