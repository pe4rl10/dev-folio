import { Chrome as ChromePicker, ColorResult, Slider as SliderPicker } from '@uiw/react-color';
import React, { useEffect, useRef, useState } from 'react';
import { BsBorder, BsBorderBottom, BsBorderLeft, BsBorderRight, BsBorderTop } from 'react-icons/bs';
import { FaRemoveFormat } from 'react-icons/fa';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { HiMinusSm, HiPlusSm } from 'react-icons/hi';
import { IoMdColorFill } from 'react-icons/io';
import { MdLensBlur, MdOutlineFormatColorText } from 'react-icons/md';
import { RiRoundedCorner } from 'react-icons/ri';
import { colorPalette, MAX_BORDER_WIDTH, MIN_BORDER_WIDTH, opacityValues, quickActions } from '../../constants';
import { useColorSelection } from '../../context';
import { BorderDirection, BorderRadiusDirection, BorderRadiusSize, QuickActionId, RGBAColor } from '../../types';
import { ColorType } from '../../utils';
import { Tooltip } from '../common';

interface ColorPickerProps {
  isOpen: boolean;
  onClose: () => void;
  isSidebarOpen: boolean;
}

const ColorPicker = ({ 
  isOpen, 
  onClose,
  isSidebarOpen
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
  
  // Border radius states
  const [borderRadiusSize, setBorderRadiusSize] = useState<BorderRadiusSize>('none');
  const [borderRadiusDirection, setBorderRadiusDirection] = useState<BorderRadiusDirection>('all');
  const [customBorderRadius, setCustomBorderRadius] = useState<number>(8);

  // Added state for color mode
  const [colorMode, setColorMode] = useState<"tailwind" | "custom">("tailwind");
  const [customColor, setCustomColor] = useState<string>("#000000");
  const [customColorRGBA, setCustomColorRGBA] = useState<RGBAColor>({
    r: 0,
    g: 0,
    b: 0,
    a: 1
  });
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  
  // Added function to validate hex color input
  const isValidHexColor = (hex: string): boolean => {
    return /^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(hex);
  };

  // Handle manual hex input change
  const handleHexInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    
    // Always update the displayed value
    setCustomColor(value);
    
    // If it's a valid hex color, update the color state
    if (isValidHexColor(value)) {
      // Convert hex to RGBA
      let r = 0, g = 0, b = 0, a = 1;
      
      // Remove the # at the beginning
      const hex = value.substring(1);
      
      if (hex.length === 3 || hex.length === 4) {
        // Handle 3-digit and 4-digit hex
        r = parseInt(hex[0] + hex[0], 16);
        g = parseInt(hex[1] + hex[1], 16);
        b = parseInt(hex[2] + hex[2], 16);
        if (hex.length === 4) {
          a = parseInt(hex[3] + hex[3], 16) / 255;
        }
      } else {
        // Handle 6-digit and 8-digit hex
        r = parseInt(hex.substring(0, 2), 16);
        g = parseInt(hex.substring(2, 4), 16);
        b = parseInt(hex.substring(4, 6), 16);
        if (hex.length === 8) {
          a = parseInt(hex.substring(6, 8), 16) / 255;
        }
      }
      
      setCustomColorRGBA({ r, g, b, a });
    }
  };
  
  // Reset selected color when color picker closes
  useEffect(() => {
    if (!isOpen) {
      setQuickTypeDropdown(null);
      setExpandedPalette(null);
      setSelectedOpacity(100);
      setShowColorPicker(false);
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
      
      // Check if it's a custom color class (like text-[#ff0000])
      const customColorMatch = currentColor?.match(/^(?:text|bg|border)-\[(#[0-9a-fA-F]{3,8})\]/);
      
      if (customColorMatch && customColorMatch[1]) {
        const hexColor = customColorMatch[1];
        setCustomColor(hexColor);
        
        // Also convert the hex to RGBA for the color picker
        let r = 0, g = 0, b = 0, a = 1;
        
        // Remove the # at the beginning
        const hex = hexColor.substring(1);
        
        if (hex.length === 3 || hex.length === 4) {
          // Handle 3-digit and 4-digit hex
          r = parseInt(hex[0] + hex[0], 16);
          g = parseInt(hex[1] + hex[1], 16);
          b = parseInt(hex[2] + hex[2], 16);
          if (hex.length === 4) {
            a = parseInt(hex[3] + hex[3], 16) / 255;
          }
        } else {
          // Handle 6-digit and 8-digit hex
          r = parseInt(hex.substring(0, 2), 16);
          g = parseInt(hex.substring(2, 4), 16);
          b = parseInt(hex.substring(4, 6), 16);
          if (hex.length === 8) {
            a = parseInt(hex.substring(6, 8), 16) / 255;
          }
        }
        
        setCustomColorRGBA({ r, g, b, a });
        setColorMode("custom");
      } else {
        setColorMode("tailwind");
        
        // For tailwind colors, handle opacity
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
    }
  }, [expandedPalette, currentColors]);

  // Function to convert RGBA to hex with alpha
  const rgbaToHex = (rgba: RGBAColor): string => {
    const r = rgba.r.toString(16).padStart(2, '0');
    const g = rgba.g.toString(16).padStart(2, '0');
    const b = rgba.b.toString(16).padStart(2, '0');
    const a = Math.round(rgba.a * 255).toString(16).padStart(2, '0');
    return `#${r}${g}${b}${rgba.a < 1 ? a : ''}`;
  };

  // Function to handle color change from @uiw/react-color
  const handleColorChange = (color: ColorResult) => {
    setCustomColorRGBA({
      r: color.rgba.r,
      g: color.rgba.g,
      b: color.rgba.b,
      a: color.rgba.a || 1
    });
    // Set the hex value for the UI
    setCustomColor(rgbaToHex({
      r: color.rgba.r,
      g: color.rgba.g,
      b: color.rgba.b,
      a: color.rgba.a || 1
    }));
  };
  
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
  
  // Detect current border radius when element changes
  useEffect(() => {
    if (currentElement) {
      // Get all classes from the element
      const elementClasses = Array.from(currentElement.classList);
      
      // Look for rounded classes
      const roundedRegex = /^rounded(?:-(none|sm|md|lg|xl|2xl|3xl|4xl|full))?$/;
      const directionRoundedRegex = /^rounded-(t|r|b|l|tl|tr|br|bl)(?:-(none|sm|md|lg|xl|2xl|3xl|4xl|full))?$/;
      const customRoundedRegex = /^rounded-\[(\d+)px\]$/;
      const directionCustomRoundedRegex = /^rounded-(t|r|b|l|tl|tr|br|bl)-\[(\d+)px\]$/;
      
      // Check for custom rounded classes first
      const customRoundedClass = elementClasses.find(cls => customRoundedRegex.test(cls));
      if (customRoundedClass) {
        const match = customRoundedClass.match(customRoundedRegex);
        if (match) {
          const radius = parseInt(match[1], 10);
          setBorderRadiusSize('custom');
          setBorderRadiusDirection('all');
          setCustomBorderRadius(radius);
          return;
        }
      }
      
      // Check for directional custom rounded classes
      const directionCustomRoundedClass = elementClasses.find(cls => directionCustomRoundedRegex.test(cls));
      if (directionCustomRoundedClass) {
        const match = directionCustomRoundedClass.match(directionCustomRoundedRegex);
        if (match) {
          const direction = match[1] as BorderRadiusDirection;
          const radius = parseInt(match[2], 10);
          setBorderRadiusSize('custom');
          setBorderRadiusDirection(direction);
          setCustomBorderRadius(radius);
          return;
        }
      }
      
      // Check for standard rounded classes
      const roundedClass = elementClasses.find(cls => roundedRegex.test(cls));
      if (roundedClass) {
        // Handle default 'rounded' class (equivalent to rounded-md)
        if (roundedClass === 'rounded') {
          setBorderRadiusSize('md');
          setBorderRadiusDirection('all');
          return;
        }
        
        const match = roundedClass.match(roundedRegex);
        if (match) {
          const size = (match[1] || 'md') as BorderRadiusSize;
          setBorderRadiusSize(size);
          setBorderRadiusDirection('all');
          return;
        }
      }
      
      // Check for directional rounded classes
      const directionRoundedClass = elementClasses.find(cls => directionRoundedRegex.test(cls));
      if (directionRoundedClass) {
        const match = directionRoundedClass.match(directionRoundedRegex);
        if (match) {
          const direction = match[1] as BorderRadiusDirection;
          const size = (match[2] || 'md') as BorderRadiusSize;
          setBorderRadiusSize(size);
          setBorderRadiusDirection(direction);
          return;
        }
      }
      
      // No rounded classes found
      setBorderRadiusSize('none');
      setBorderRadiusDirection('all');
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
  
  // Apply border radius changes
  const applyBorderRadius = (size: BorderRadiusSize, direction: BorderRadiusDirection) => {
    if (!currentElement) return;
    
    // First, remove any existing border radius classes
    const classes = Array.from(currentElement.classList);
    const borderRadiusPattern = /^rounded(?:-(t|r|b|l|tl|tr|br|bl))?(?:-(none|sm|md|lg|xl|2xl|3xl|4xl|full))?$/;
    const customBorderRadiusPattern = /^rounded(?:-(t|r|b|l|tl|tr|br|bl))?-\[\d+px\]$/;
    
    classes.forEach(cls => {
      if (borderRadiusPattern.test(cls) || customBorderRadiusPattern.test(cls)) {
        currentElement.classList.remove(cls);
      }
    });
    
    // Don't add radius if size is none
    if (size === 'none') return;
    
    // Add the new border radius class with the specified direction and size
    let borderRadiusClass = '';
    
    if (size === 'custom') {
      // Custom pixel value using rounded-[Npx]
      borderRadiusClass = direction === 'all'
        ? 'rounded-[' + customBorderRadius + 'px]'
        : 'rounded-' + direction + '-[' + customBorderRadius + 'px]';
    } else {
      // Standard Tailwind sizes
      borderRadiusClass = direction === 'all'
        ? size === 'md' ? 'rounded' : `rounded-${size}`
        : size === 'md' ? `rounded-${direction}` : `rounded-${direction}-${size}`;
    }
    
    currentElement.classList.add(borderRadiusClass);
  };
  
  // Handle border radius size change
  const handleBorderRadiusSizeChange = (size: BorderRadiusSize) => {
    setBorderRadiusSize(size);
    applyBorderRadius(size, borderRadiusDirection);
  };
  
  // Handle border radius direction change
  const handleBorderRadiusDirectionChange = (direction: BorderRadiusDirection) => {
    setBorderRadiusDirection(direction);
    applyBorderRadius(borderRadiusSize, direction);
  };
  
  // Handle custom border radius change
  const handleCustomBorderRadiusChange = (increment: boolean) => {
    const newRadius = increment 
      ? customBorderRadius + 1
      : Math.max(customBorderRadius - 1, 1);
    
    setCustomBorderRadius(newRadius);
    if (borderRadiusSize === 'custom') {
      applyBorderRadius('custom', borderRadiusDirection);
    }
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
  
  // Function to apply custom color, using 8-digit hex for alpha
  const applyCustomColor = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!expandedPalette || !currentElement) return;
    
    // First, remove any existing color classes for this property type
    const classes = Array.from(currentElement.classList);
    
    // Remove standard Tailwind color classes (like bg-blue-500)
    const tailwindColorPattern = new RegExp(`^${expandedPalette}-[a-z]+-\\d+$`);
    classes.forEach(cls => {
      if (tailwindColorPattern.test(cls) || cls === `${expandedPalette}-white` || cls === `${expandedPalette}-black`) {
        currentElement.classList.remove(cls);
      }
    });
    
    // Remove any existing custom color classes (like bg-[#50d71e])
    const customColorPattern = new RegExp(`^${expandedPalette}-\\[#[0-9a-fA-F]{3,8}\\](/\\d+)?$`);
    classes.forEach(cls => {
      if (customColorPattern.test(cls)) {
        currentElement.classList.remove(cls);
      }
    });
    
    // Generate full hex color with alpha if needed
    const fullHexColor = rgbaToHex(customColorRGBA);
    
    // Create the tailwind custom color class with potential alpha
    const customColorClass = `${expandedPalette}-[${fullHexColor}]`;
    
    // Apply the color using context
    updateColor(customColorClass, expandedPalette);
    
    // If we're removing border color, also reset border width
    if (expandedPalette === 'border' && customColorClass === 'none') {
      if (currentElement) {
        const classes = Array.from(currentElement.classList);
        const borderWidthPattern = /^border(?:-(x|y|t|b|l|r))?(?:-\d+)?$/;
        classes.forEach(cls => {
          if (borderWidthPattern.test(cls)) {
            currentElement.classList.remove(cls);
          }
        });
      }
    } else if (expandedPalette === 'border' && customColorClass !== 'none') {
      // When applying a border color, ensure the current border width and direction are preserved
      applyBorderWidth(borderWidth, borderDirection);
    }
  };
  
  return (
    <div 
      ref={pickerRef}
      className={`fixed max-md:left-11/12 max-sm:left-1/16 ${isSidebarOpen ? "lg:left-4/7" : "lg:left-5/12"} top-24 z-[9998] bg-gray-50/50 dark:bg-gray-950/60 shadow-lg border border-gray-200 dark:border-gray-600 backdrop-blur-sm rounded-lg p-2 flex flex-col items-center justify-center gap-2 w-fit pointer-events-auto animate-fade-in-fast`}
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
        <Tooltip content="Text color" direction="top">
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
        <Tooltip content="Background color" direction="top">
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
        <Tooltip content="Border color" direction="top">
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
          <Tooltip key={action.id} content={action.title} direction="top">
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
                {action.id === 'transparent' && (
                  <MdLensBlur size={20} className="text-black" />
                )}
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
            <div className="mb-2 pb-2 border-b border-gray-200 dark:border-gray-700">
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
              <div className="mb-2">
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
              
              {/* Border radius controls - new section */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-proxima-nova text-xs text-gray-600 dark:text-gray-400">Border Radius</span>
                </div>
                
                {/* Border radius size controls */}
                <div className="mb-2">
                  <div className="flex flex-wrap items-center gap-1 mb-2">
                    <Tooltip content="No radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-none"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('none')}
                        className={`px-1 h-6 text-xs font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === 'none' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="No radius"
                      >
                        <span className="text-xs">None</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="Small radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-sm"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('sm')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === 'sm' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="Small radius"
                      >
                        <span className="text-xs">SM</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="Medium radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-md"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('md')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === 'md' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="Medium radius"
                      >
                        <span className="text-xs">MD</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="Large radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-lg"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('lg')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === 'lg' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="Large radius"
                      >
                        <span className="text-xs">LG</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="Extra large radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-xl"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('xl')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === 'xl' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="Extra large radius"
                      >
                        <span className="text-xs">XL</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="2XL radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-2xl"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('2xl')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === '2xl' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="2XL radius"
                      >
                        <span className="text-xs">2XL</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="3XL radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-3xl"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('3xl')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === '3xl' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="3XL radius"
                      >
                        <span className="text-xs">3XL</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="4XL radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-4xl"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('4xl')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === '4xl' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="4XL radius"
                      >
                        <span className="text-xs">4XL</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="Full/Circle radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-full"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('full')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === 'full' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="Full/Circle radius"
                      >
                        <span className="text-xs">Full</span>
                      </button>
                    </Tooltip>
                    
                    <Tooltip content="Custom radius" direction="bottom">
                      <button
                        type="button"
                        data-toolbar-button="radius-custom"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleBorderRadiusSizeChange('custom')}
                        className={`px-1 h-6 font-proxima-nova font-light rounded flex items-center justify-center cursor-pointer ${borderRadiusSize === 'custom' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                        aria-label="Custom radius"
                      >
                        <span className="text-xs">Custom</span>
                      </button>
                    </Tooltip>
                  </div>
                  
                  {/* Custom radius value controls */}
                  {borderRadiusSize === 'custom' && (
                    <div className="flex items-center gap-2 mb-2">
                      <button
                        type="button"
                        data-toolbar-button="radius-minus"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleCustomBorderRadiusChange(false)}
                        className="w-6 h-6 rounded flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 cursor-pointer"
                        title="Decrease radius"
                        disabled={customBorderRadius <= 1}
                      >
                        <HiMinusSm className={customBorderRadius <= 1 ? "text-gray-300 dark:text-gray-600" : ""} />
                      </button>
                      
                      <div className="w-12 h-6 flex items-center justify-center text-sm bg-gray-50 dark:bg-gray-800 rounded">
                        {customBorderRadius}px
                      </div>
                      
                      <button
                        type="button"
                        data-toolbar-button="radius-plus"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleCustomBorderRadiusChange(true)}
                        className="w-6 h-6 rounded flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 cursor-pointer"
                        title="Increase radius"
                      >
                        <HiPlusSm />
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Border radius direction controls */}
                <div className="flex flex-wrap items-center gap-1">
                  <Tooltip content="All corners" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-all"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('all')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 'all' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="All corners"
                    >
                      <RiRoundedCorner size={16} />
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Top corners" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-t"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('t')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 't' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Top corners"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 8C3 5.23858 5.23858 3 8 3H16C18.7614 3 21 5.23858 21 8V21H3V8Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Right corners" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-r"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('r')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 'r' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Right corners"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 3V21H16C18.7614 21 21 18.7614 21 16V8C21 5.23858 18.7614 3 16 3H3Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Bottom corners" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-b"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('b')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 'b' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Bottom corners"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 3V16C3 18.7614 5.23858 21 8 21H16C18.7614 21 21 18.7614 21 16V3H3Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Left corners" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-l"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('l')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 'l' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Left corners"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8 3C5.23858 3 3 5.23858 3 8V16C3 18.7614 5.23858 21 8 21H21V3H8Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Top-left corner" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-tl"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('tl')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 'tl' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Top-left corner"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8 3C5.23858 3 3 5.23858 3 8V21H21V3H8Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                  </Tooltip>
                  
                  <Tooltip content="Top-right corner" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-tr"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('tr')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 'tr' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Top-right corner"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 3V21H21V8C21 5.23858 18.7614 3 16 3H3Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                  </Tooltip>
                  <Tooltip content="Bottom-left corner" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-bl"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('bl')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 'bl' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Bottom-left corner"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 3V16C3 18.7614 5.23858 21 8 21H21V3H3Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      
                    </button>
                  </Tooltip>

                  <Tooltip content="Bottom-right corner" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="radius-dir-br"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBorderRadiusDirectionChange('br')}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${borderRadiusDirection === 'br' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' : 'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                      aria-label="Bottom-right corner"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 3V21H16C18.7614 21 21 18.7614 21 16V3H3Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                  </Tooltip>
                </div>
              </div>
            </div>
          )}
          
          {/* Color Mode Selection */}
          <div className="mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-600 dark:text-gray-400">
                Color Mode
              </span>
            </div>
            <div className="flex gap-2 mt-1">
              <button
                type="button"
                onClick={() => setColorMode("tailwind")}
                className={`text-sm px-3 py-1 rounded cursor-pointer
                  ${
                    colorMode === "tailwind"
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                      : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  }`}
              >
                Tailwind Colors
              </button>
              <button
                type="button"
                onClick={() => setColorMode("custom")}
                className={`text-sm px-3 py-1 rounded cursor-pointer
                  ${
                    colorMode === "custom"
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                      : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  }`}
              >
                Custom Color
              </button>
            </div>
          </div>
          
          {/* Opacity selector - only shown for Tailwind colors */}
          {colorMode === "tailwind" && (
            <div className="mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-1">
                <span className="font-proxima-nova text-xs text-gray-600 dark:text-gray-400">Opacity: {selectedOpacity}%</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {opacityValues.map((opacity: number) => (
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
          )}
          
          {/* Color grid or custom color picker based on selected mode */}
          {colorMode === "tailwind" ? (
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
          ) : (
            <div className="flex flex-col gap-3">
              <div className="relative">
                {/* Color preview and toggle button */}
                <div 
                  className="h-10 w-full rounded border border-gray-300 dark:border-gray-600 cursor-pointer flex items-center justify-between px-2"
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  style={{ 
                    background: `rgba(${customColorRGBA.r}, ${customColorRGBA.g}, ${customColorRGBA.b}, ${customColorRGBA.a})`,
                    color: (customColorRGBA.r + customColorRGBA.g + customColorRGBA.b) / 3 > 128 ? '#000' : '#fff'
                  }}
                >
                  <span className="text-sm font-mono">
                    {customColor.toUpperCase()}
                  </span>
                  <button 
                    type="button"
                    className="-mr-1 p-1 px-4 rounded hover:bg-gray-200/20"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowColorPicker(!showColorPicker);
                    }}
                  >
                    {showColorPicker ? "Close" : "Open"}
                  </button>
                </div>
                
                {/* Manual hex input field */}
                <div className="mt-2">
                  <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                    Hex Value (3-4-6-8 digits):
                  </label>
                  <input
                    type="text"
                    value={customColor}
                    onChange={handleHexInputChange}
                    placeholder="#RRGGBBAA"
                    className={`w-full px-2 py-1 border rounded focus:outline-none focus:ring-1 font-mono
                      ${isValidHexColor(customColor) 
                        ? 'border-gray-300 dark:border-gray-600 focus:ring-blue-500' 
                        : 'border-red-300 dark:border-red-600 focus:ring-red-500'}`}
                    maxLength={9} // # + 8 hex chars
                    onFocus={(e) => e.stopPropagation()}
                  />
                  {!isValidHexColor(customColor) && customColor !== '' && (
                    <p className="text-xs text-red-500 mt-1">
                      Enter a valid hex color (#RGB, #RGBA, #RRGGBB, or #RRGGBBAA)
                    </p>
                  )}
                </div>
                
                {/* Chrome picker with alpha support */}
                {showColorPicker && (
                  <div className="absolute z-[9999] mt-2">
                    <div 
                      className="fixed inset-0" 
                      onClick={() => setShowColorPicker(false)}
                    />
                    <ChromePicker 
                      color={customColor}
                      onChange={handleColorChange}
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => e.preventDefault()}
                      showEditableInput={true}
                      showTriangle={false}
                    />
                  </div>
                )}
              </div>
              
              {/* Slider for quick adjustments */}
              <div className="py-2">
                <SliderPicker 
                  color={customColor}
                  onChange={handleColorChange}
                />
              </div>
              <div>
                <button
                  type="button"
                  onClick={applyCustomColor}
                  className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded text-sm w-full transition-colors cursor-pointer"
                  disabled={!isValidHexColor(customColor)}
                >
                  Apply Custom Color
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ColorPicker; 