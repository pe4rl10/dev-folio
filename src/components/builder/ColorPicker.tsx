import React, { useState, useEffect, useRef } from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { IoMdColorFill } from 'react-icons/io';
import { MdOutlineFormatColorText } from 'react-icons/md';
import { BsBorder, BsBorderTop, BsBorderBottom, BsBorderLeft, BsBorderRight } from 'react-icons/bs';
import { HiMinusSm, HiPlusSm } from 'react-icons/hi';
import { ColorType } from '../../utils';
import { useColorSelection } from '../../context';
import { colorPalette, quickActions } from '../../constants';
import { QuickActionId } from '../../types';
import { FaRemoveFormat } from 'react-icons/fa';
import { Tooltip } from '../common';

interface ColorPickerProps {
  isOpen: boolean;
  onClose: () => void;
}

const opacityValues = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

// Border width options (in pixels)
const MAX_BORDER_WIDTH = 12;
const MIN_BORDER_WIDTH = 0;

// Border direction types
type BorderDirection = 'all' | 'x' | 'y' | 't' | 'b' | 'l' | 'r';

const ColorPicker = ({ 
  isOpen, 
  onClose
} : ColorPickerProps) => {
  // Get context directly
  const { currentElement, currentColors, updateColor } = useColorSelection();
  
  const pickerRef = useRef<HTMLDivElement>(null);
  const [expandedPalette, setExpandedPalette] = useState<'text' | 'bg' | 'border' | null>(null);
  const [selectedOpacity, setSelectedOpacity] = useState<number>(100);
  const [quickTypeDropdown, setQuickTypeDropdown] = useState<QuickActionId | null>(null);
  
  // Border states
  const [borderWidth, setBorderWidth] = useState<number>(1);
  const [borderDirection, setBorderDirection] = useState<BorderDirection>('all');
  
  // Reset selected color when color picker closes
  useEffect(() => {
    if (!isOpen) {
      setQuickTypeDropdown(null);
      setExpandedPalette(null);
      setSelectedOpacity(100);
    } else if (currentElement) {
      // Check if there's a preferred color type in the dataset
      const preferredType = currentElement.dataset.preferredColorType as ColorType;
      if (preferredType && (preferredType === 'text' || preferredType === 'bg' || preferredType === 'border')) {
        setExpandedPalette(preferredType);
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

  // Extract current opacity from color class when palette changes
  useEffect(() => {
    if (expandedPalette && currentColors[expandedPalette]) {
      const currentColor = currentColors[expandedPalette] || '';
      if (currentColor && currentColor !== 'none') {
        const parts = currentColor.split('/');
        if (parts.length > 1) {
          const opacityValue = parseInt(parts[1], 10);
          if (!isNaN(opacityValue)) {
            setSelectedOpacity(opacityValue);
            return;
          }
        }
      }
      // Default to 100% if no opacity found
      setSelectedOpacity(100);
    }
  }, [expandedPalette, currentColors]);
  
  // Detect current border width when element changes
  useEffect(() => {
    if (currentElement) {
      // Get all classes from the element
      const elementClasses = Array.from(currentElement.classList);
      
      // Find border classes
      const borderClass = elementClasses.find(cls => {
        const match = cls.match(/^border(?:-(x|y|t|b|l|r))?-(\d+)$/);
        return match !== null;
      });
      
      if (borderClass) {
        // Extract width from class name
        const match = borderClass.match(/^border(?:-(x|y|t|b|l|r))?-(\d+)$/);
        if (match) {
          const direction = match[1] as BorderDirection || 'all';
          const width = parseInt(match[2], 10);
          
          setBorderDirection(direction);
          setBorderWidth(width);
        }
      } else if (elementClasses.some(cls => 
        /^border(?:-(x|y|t|b|l|r))?$/.test(cls))) {
        // Element has a default border (width 1)
        const borderClassMatch = elementClasses.find(cls => 
          /^border(?:-(x|y|t|b|l|r))?$/.test(cls));
        
        if (borderClassMatch) {
          const dirMatch = borderClassMatch === 'border' ? 'all' : borderClassMatch.replace('border-', '') as BorderDirection;
          setBorderDirection(dirMatch);
          setBorderWidth(1);
        }
      } else {
        // No border
        setBorderWidth(0);
      }
    }
  }, [currentElement]);
  
  if (!isOpen) return null;
  
  // Toggle color palette visibility
  const togglePalette = (type: 'text' | 'bg' | 'border', e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setExpandedPalette(currentType => currentType === type ? null : type);
  };
  
  // Apply border width changes
  const applyBorderWidth = (width: number, direction: BorderDirection) => {
    if (!currentElement) return;

    // First, remove any existing border width classes
    const classes = Array.from(currentElement.classList);
    const borderWidthPattern = /^border(?:-(x|y|t|b|l|r))?(?:-\d+)?$/;
    
    classes.forEach(cls => {
      if (borderWidthPattern.test(cls)) {
        currentElement.classList.remove(cls);
      }
    });

    // Don't add border if width is 0
    if (width === 0) return;

    // Add the new border class with the specified direction and width
    const borderClass = direction === 'all'
      ? width === 1 ? 'border' : `border-${width}`
      : width === 1 ? `border-${direction}` : `border-${direction}-${width}`;
    
    currentElement.classList.add(borderClass);
    
    // Make sure there's a border color (default to gray-300 if none exists)
    if (!currentColors.border && width > 0) {
      updateColor('border-gray-300', 'border');
    }
  };

  // Handle border width change
  const handleBorderWidthChange = (increment: boolean) => {
    const newWidth = increment 
      ? Math.min(borderWidth + 1, MAX_BORDER_WIDTH)
      : Math.max(borderWidth - 1, MIN_BORDER_WIDTH);
    
    setBorderWidth(newWidth);
    applyBorderWidth(newWidth, borderDirection);
  };

  // Handle border direction change
  const handleDirectionChange = (direction: BorderDirection) => {
    setBorderDirection(direction);
    applyBorderWidth(borderWidth, direction);
  };
  
  // Helper to get proper class for special colors
  const getColorClass = (color: string, shade: string, type: 'text' | 'bg' | 'border'): string => {
    if (color === 'white') {
      return `${type}-white`;
    } else if (color === 'black') {
      return `${type}-black`;
    } else {
      return `${type}-${color}-${shade}`;
    }
  };
  
  // Helper to get proper preview class for color buttons
  const getPreviewClass = (color: string, shade: string): string => {
    if (color === 'white') {
      return 'bg-white border border-gray-200';
    } else if (color === 'black') {
      return 'bg-black';
    } else {
      return `bg-${color}-${shade}`;
    }
  };
  
  // Handle direct color application
  const handleDirectColorApply = (colorClass: string, type: ColorType, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!currentElement) {
      return;
    }
    
    // Apply opacity if less than 100% and not "none"
    const colorWithOpacity = colorClass === 'none' 
      ? 'none' 
      : selectedOpacity < 100 
        ? `${colorClass}/${selectedOpacity}`
        : colorClass;
    
    console.log('Directly applying color:', {
      colorWithOpacity,
      type,
      element: currentElement
    });
    
    // Apply the color using context
    updateColor(colorWithOpacity, type);
    
    // If we're removing border color, also reset border width
    if (type === 'border' && colorClass === 'none') {
      if (currentElement) {
        const classes = Array.from(currentElement.classList);
        const borderWidthPattern = /^border(?:-(x|y|t|b|l|r))?(?:-\d+)?$/;
        classes.forEach(cls => {
          if (borderWidthPattern.test(cls)) {
            currentElement.classList.remove(cls);
          }
        });
      }
    } else if (type === 'border' && colorClass !== 'none') {
      // When applying a border color, ensure the current border width and direction are preserved
      applyBorderWidth(borderWidth, borderDirection);
    }
  };
  
  return (
    <div 
      ref={pickerRef}
      className="fixed left-1/2 lg:translate-x-1/12 md:translate-x-3/12 -translate-x-1/2 top-22 z-40 bg-gray-50/50 dark:bg-gray-950/60 shadow-lg border border-gray-200 dark:border-gray-600 backdrop-blur-sm rounded-lg p-2 flex flex-col items-center justify-center gap-2 w-fit pointer-events-auto animate-fade-in-fast"
      style={{ maxWidth: expandedPalette ? '90%' : 'fit-content' }}
      onMouseDown={(e) => e.preventDefault()}
    >
      {/* Close button - small x in the corner */}
      <button
        type="button"
        onClick={onClose}
        className="absolute right-1 top-1 text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      <div className="flex items-center justify-center gap-4 px-2">
        {/* Text color button */}
        <Tooltip content="Text color" direction="bottom">
          <div className="relative">
            <button
              type="button"
              data-toolbar-button="text"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickTypeDropdown(null);
              }}
              onClick={(e) => togglePalette('text', e)}
              className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 relative"
              aria-label="Text color"
            >
              <MdOutlineFormatColorText className="text-lg" />
              {currentColors.text && (
                <span 
                  className={`absolute bottom-0 left-0 w-3 h-3 rounded-full ${currentColors.text.split('/')[0] === 'text-white' ? 'bg-white border border-gray-200' : currentColors.text.split('/')[0] === 'text-black' ? 'bg-black' : currentColors.text.replace('text-', 'bg-').split('/')[0]}`}
                />
              )}
              {expandedPalette === 'text' ? 
                <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" /> : 
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              }
            </button>
          </div>
        </Tooltip>
        
        {/* Background color button */}
        <Tooltip content="Background color" direction="bottom">
          <div className="relative">
            <button
              type="button"
              data-toolbar-button="bg"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickTypeDropdown(null);
              }}
              onClick={(e) => togglePalette('bg', e)}
              className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 relative"
              aria-label="Background color"
            >
              <IoMdColorFill className="text-lg" />
              {currentColors.bg && (
                <span 
                  className={`absolute bottom-0 left-0 w-3 h-3 rounded-full ${currentColors.bg.split('/')[0] === 'bg-white' ? 'bg-white border border-gray-200' : currentColors.bg.split('/')[0] === 'bg-black' ? 'bg-black' : currentColors.bg.split('/')[0]}`}
                />
              )}
              {expandedPalette === 'bg' ? 
                <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" /> : 
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              }
            </button>
          </div>
        </Tooltip>
        
        {/* Border color button */}
        <Tooltip content="Border color" direction="bottom">
          <div className="relative">
            <button
              type="button"
              data-toolbar-button="border"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickTypeDropdown(null);
              }}
              onClick={(e) => togglePalette('border', e)}
              className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 relative"
              aria-label="Border color"
            >
              <BsBorder className="text-lg" />
              {currentColors.border && (
                <span 
                  className={`absolute bottom-0 left-0 w-3 h-3 rounded-full ${currentColors.border.split('/')[0] === 'border-white' ? 'bg-white border border-gray-200' : currentColors.border.split('/')[0] === 'border-black' ? 'bg-black' : currentColors.border.replace('border-', 'bg-').split('/')[0]}`}
                />
              )}
              {expandedPalette === 'border' ? 
                <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" /> : 
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              }
            </button>
          </div>
        </Tooltip>
        
        {/* Separator */}
        <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
        
        {/* Quick action buttons */}
        {quickActions.map(action => (
          <Tooltip key={action.id} content={action.title} direction="bottom">
            <div key={action.id} className="relative">
              <button
                type="button"
                data-toolbar-button={`quick-${action.id}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setExpandedPalette(null);
                  setQuickTypeDropdown(current => current === action.id ? null : action.id);
                }}
                className={`w-6 h-6 rounded-full ${action.className} flex items-center justify-center hover:ring-1 hover:ring-gray-300 relative`}
                aria-label={action.title}
              >
                {action.icon && <FaRemoveFormat size={16} className='text-black'/>}
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              </button>
              {quickTypeDropdown === action.id && (
                <div className="absolute top-full left-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50">
                  <button
                    type="button"
                    onClick={(e) => {
                      handleDirectColorApply(`${action.colorClass === 'none' ? 'none' : `text-${action.colorClass}`}`, 'text', e);
                      setQuickTypeDropdown(null);
                    }}
                    className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <MdOutlineFormatColorText className="text-lg" />
                    Text
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      handleDirectColorApply(`${action.colorClass === 'none' ? 'none' : `bg-${action.colorClass}`}`, 'bg', e);
                      setQuickTypeDropdown(null);
                    }}
                    className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <IoMdColorFill className="text-lg" />
                    Background
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      handleDirectColorApply(`${action.colorClass === 'none' ? 'none' : `border-${action.colorClass}`}`, 'border', e);
                      if (action.colorClass === 'none' && currentElement) {
                        const classes = Array.from(currentElement.classList);
                        const borderWidthPattern = /^border(?:-(x|y|t|b|l|r))?(?:-\d+)?$/;
                        classes.forEach(cls => {
                          if (borderWidthPattern.test(cls)) {
                            currentElement.classList.remove(cls);
                          }
                        });
                      }
                      setQuickTypeDropdown(null);
                    }}
                    className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <BsBorder className="text-lg" />
                    Border
                  </button>
                </div>
              )}
            </div>
          </Tooltip>
        ))}
      </div>
      
      {/* Color palette display - shown when palette is expanded */}
      {expandedPalette && (
        <div className="mt-2 p-2 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-lg shadow-xl border border-gray-200 dark:border-gray-600 w-full max-w-screen-md">
          {/* Border width controls - only show for border palette */}
          {expandedPalette === 'border' && (
            <div className="mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              {/* Border width controls */}
              <div className="mb-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-proxima-nova text-xs text-gray-600 dark:text-gray-400">Border Width: {borderWidth}px</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-toolbar-button="border-minus"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleBorderWidthChange(false)}
                    className="w-6 h-6 rounded flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 cursor-pointer"
                    title="Decrease border width"
                    disabled={borderWidth <= MIN_BORDER_WIDTH}
                  >
                    <HiMinusSm className={borderWidth <= MIN_BORDER_WIDTH ? "text-gray-300 dark:text-gray-600" : ""} />
                  </button>
                  
                  <div className="w-8 h-6 flex items-center justify-center text-sm bg-gray-50 dark:bg-gray-800 rounded">
                    {borderWidth}
                  </div>
                  
                  <button
                    type="button"
                    data-toolbar-button="border-plus"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleBorderWidthChange(true)}
                    className="w-6 h-6 rounded flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 cursor-pointer"
                    title="Increase border width"
                    disabled={borderWidth >= MAX_BORDER_WIDTH}
                  >
                    <HiPlusSm className={borderWidth >= MAX_BORDER_WIDTH ? "text-gray-300 dark:text-gray-600" : ""} />
                  </button>
                </div>
              </div>
              
              {/* Border direction controls */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-proxima-nova text-xs text-gray-600 dark:text-gray-400">Border Position</span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <Tooltip content="All borders" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-all"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange('all')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderDirection === 'all' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="All borders"
                    >
                      <BsBorder />
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Horizontal borders (left and right)" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-x"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange('x')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderDirection === 'x' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Horizontal borders (left and right)"
                    >
                      <BsBorderLeft className="mr-[-3px]" /><BsBorderRight className="ml-[-3px]" />
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Vertical borders (top and bottom)" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-y"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange('y')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderDirection === 'y' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Vertical borders (top and bottom)"
                    >
                      <BsBorderTop className="mb-[-3px]" /><BsBorderBottom className="mt-[-3px]" />
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Top border" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-t"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange('t')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderDirection === 't' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Top border"
                    >
                      <BsBorderTop />
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Bottom border" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-b"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange('b')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderDirection === 'b' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Bottom border"
                    >
                      <BsBorderBottom />
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Left border" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-l"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange('l')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderDirection === 'l' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Left border"
                    >
                      <BsBorderLeft />
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Right border" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-r"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange('r')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderDirection === 'r' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Right border"
                    >
                      <BsBorderRight />
                    </button>
                  </Tooltip>
                </div>
              </div>
            </div>
          )}
          
          {/* Opacity selector */}
          <div className="mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-1">
              <span className="font-proxima-nova text-xs text-gray-600 dark:text-gray-400">Opacity: {selectedOpacity}%</span>
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              {opacityValues.map(opacity => (
                <Tooltip key={opacity} content={`${opacity}%`} direction="bottom">
                  <button
                    key={opacity}
                    type="button"
                    onClick={() => setSelectedOpacity(opacity)}
                    className={`font-proxima-nova text-xs px-1.5 py-0.5 rounded cursor-pointer 
                      ${selectedOpacity === opacity 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' 
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                      }`}
                  >
                    {opacity}
                  </button>
                </Tooltip>
              ))}
            </div>
          </div>
          
          {/* Color grid */}
          <div className="grid grid-cols-11 auto-rows-min gap-2 overflow-y-auto max-h-60">
            {colorPalette.map(color => (
              <div key={color.name} className="flex flex-col items-center gap-1">
                {color.values.map(shade => {
                  const colorClass = getColorClass(color.name, shade, expandedPalette);
                  const previewClass = getPreviewClass(color.name, shade);
                  
                  // Check if this color is currently selected
                  const currentColorBase = currentColors[expandedPalette]?.split('/')[0] || '';
                  const isSelected = currentColorBase === colorClass;
                  
                  return (
                    <Tooltip key={`${color.name}-${shade || 'base'}`} content={`${color.name}${shade ? `-${shade}` : ''}${selectedOpacity < 100 ? ` (${selectedOpacity}%)` : ''}`} direction="top">
                      <button
                        key={`${color.name}-${shade || 'base'}`}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={(e) => handleDirectColorApply(colorClass, expandedPalette, e)}
                        className={`w-6 h-6 rounded-full cursor-pointer ${previewClass} ${isSelected ? 'ring-2 ring-offset-1 ring-blue-500 animate-color-pulse' : 'hover:ring-1 hover:ring-offset-1 hover:ring-gray-400'}`}
                        aria-label={`${color.name}${shade ? `-${shade}` : ''}${selectedOpacity < 100 ? ` (${selectedOpacity}%)` : ''}`}
                      >
                      </button>
                  </Tooltip>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ColorPicker; 