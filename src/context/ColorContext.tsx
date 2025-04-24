import React, {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";
import { BorderDirection } from "../types";
import {
  applyColorClass,
  ColorType,
  findTargetElement,
  getCurrentColors,
} from "../utils";
import { ColorPicker } from "../components";

interface ColorContextType {
  selectElement: (element: HTMLElement) => void;
  currentElement: HTMLElement | null;
  currentColors: Record<ColorType, string | null>;
  updateColor: (colorClass: string, colorType: ColorType) => void;
  applyBorderWidth: (width: number, direction: BorderDirection) => void;
  handleDirectColorApply : (
    colorClass: string,
    type: ColorType,
    selectedOpacity: number,
    e: React.MouseEvent
  ) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isSidebarOpen: boolean) => void;
}

const ColorContext = createContext<ColorContextType | null>(
  null
);

export const useColorSelection = () => {
  const context = use(ColorContext);
  if (!context) {
    throw new Error(
      "useColorSelection must be used within a ColorSelectionProvider"
    );
  }
  return context;
};

interface ColorSelectionProviderProps {
  children: React.ReactNode;
}

export const ColorProvider = ({
  children,
}: ColorSelectionProviderProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [selectedElement, setSelectedElement] = useState<HTMLElement | null>(null);
  const [currentContainer, setCurrentContainer] = useState<HTMLElement | null>(null);
  const [currentColors, setCurrentColors] = useState<Record<ColorType, string | null>>({
    text: null,
    bg: null,
    border: null,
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
      selectedElement.setAttribute("data-color-editing", "true");

      // Store the original outline to restore later
      if (!selectedElement.hasAttribute("data-original-outline")) {
        selectedElement.setAttribute(
          "data-original-outline",
          selectedElement.style.outline || ""
        );
        selectedElement.setAttribute(
          "data-original-outline-offset",
          selectedElement.style.outlineOffset || ""
        );
      }

      // Apply a visual indicator
      selectedElement.style.outline = "3px dashed rgba(0, 150, 239, 1)";
      selectedElement.style.outlineOffset = "-3px";
    }

    return () => {
      if (selectedElement) {
        // Clean up the selection highlight
        selectedElement.removeAttribute("data-color-editing");

        // Restore original outline
        const originalOutline = selectedElement.getAttribute(
          "data-original-outline"
        );
        const originalOutlineOffset = selectedElement.getAttribute(
          "data-original-outline-offset"
        );

        if (originalOutline !== null) {
          selectedElement.style.outline = originalOutline;
        } else {
          selectedElement.style.removeProperty("outline");
        }

        if (originalOutlineOffset !== null) {
          selectedElement.style.outlineOffset = originalOutlineOffset;
        } else {
          selectedElement.style.removeProperty("outline-offset");
        }

        selectedElement.removeAttribute("data-original-outline");
        selectedElement.removeAttribute("data-original-outline-offset");
      }
    };
  }, [selectedElement]);

  // Handle showing the color picker
  const handleShowColorPicker = useCallback((event: Event) => {
    const customEvent = event as CustomEvent;
    const { x, y, container, colorType, targetElement } = customEvent.detail;

    console.log("Show color picker event received:", {
      x,
      y,
      container,
      colorType,
      hasTargetElement: !!targetElement,
      targetElementInfo: targetElement
        ? {
            tagName: targetElement.tagName,
            id: targetElement.id,
            className: targetElement.className,
          }
        : null,
    });

    // If a target element was provided directly (from toolbar), use it
    // Otherwise find the target element near the click coordinates
    const element = targetElement || findTargetElement(container, x, y);

    if (element) {
      // Set the selected element
      console.log("Setting selected element:", element);
      setSelectedElement(element);
      setIsColorPickerOpen(true);
      setCurrentContainer(container);

      // If a specific color type was provided from the toolbar, use it
      // This is used to pre-select the tab in the ColorPicker
      if (colorType) {
        // Pass this to the ColorPicker somehow
        // We can add a property to the element's dataset as a temporary solution
        element.dataset.preferredColorType = colorType;
      }
    } else {
      console.log("No target element found for color picker");
    }
  }, []);
    // Close the color picker
    const handleCloseColorPicker = useCallback(() => {
      // Always trigger a final update to ensure we save the latest state
      if (selectedElement && currentContainer) {
        triggerUpdate(selectedElement, currentContainer);
      }
  
      setIsColorPickerOpen(false);
    }, [selectedElement, currentContainer]);

  // Add global event listener for the custom event
  useEffect(() => {
    document.addEventListener("show-color-picker", handleShowColorPicker);

    return () => {
      document.removeEventListener("show-color-picker", handleShowColorPicker);
    };
  }, [handleShowColorPicker]);

  // Add listener for closing the color picker
  useEffect(() => {
    const handleCloseEvent = () => {
      handleCloseColorPicker();
    };
    
    document.addEventListener("close-color-picker", handleCloseEvent);
    
    return () => {
      document.removeEventListener("close-color-picker", handleCloseEvent);
    };
  }, [handleCloseColorPicker]);

  // Directly select an element (used by the toolbar)
  const selectElement = useCallback((element: HTMLElement) => {
    setSelectedElement(element);
    const container =
      element.closest("[data-design-container]") || document.body;
    setCurrentContainer(container as HTMLElement);
  }, []);

  // Function to trigger the update event
  const triggerUpdate = (element: HTMLElement, container: HTMLElement) => {
    const updateEvent = new CustomEvent("color-update", {
      bubbles: true,
      detail: {
        element,
        container,
      },
    });

    container.dispatchEvent(updateEvent);
  };

  // Apply color to the selected element
  const handleColorSelect = useCallback((colorClass: string, colorType: ColorType) => {
    // Additional check to ensure we got passed a valid element
    if (!selectedElement) {
      console.error("No element selected for color application");
      return;
    }

    console.log("Applying color class from picker:", {
      colorClass,
      colorType,
      element: selectedElement,
      elementId: selectedElement.id,
      tagName: selectedElement.tagName,
      before: selectedElement.className,
    });

    try {
      // Apply the color class directly
      applyColorClass(selectedElement, colorClass, colorType);

      // Log the resulting classes to debug
      console.log(
        "Element classes after color application:",
        selectedElement.className
      );

      // Update our internal state to keep UI in sync
      setCurrentColors((prevColors) => ({
        ...prevColors,
        [colorType]: colorClass === "none" ? null : colorClass,
      }));
    } catch (error) {
      console.error("Error applying color class:", error);
    }
  }, [selectedElement]);

  // Apply border width changes
  const applyBorderWidth = useCallback((width: number, direction: BorderDirection) => {
    if (!selectedElement) return;

    // First, remove any existing border width classes
    const classes = Array.from(selectedElement.classList);
    const borderWidthPattern = /^border(?:-(x|y|t|b|l|r))?(?:-\d+)?$/;

    classes.forEach((cls) => {
      if (borderWidthPattern.test(cls)) {
        selectedElement.classList.remove(cls);
      }
    });

    // Don't add border if width is 0
    if (width === 0) return;

    // Add the new border class with the specified direction and width
    const borderClass =
      direction === "all"
        ? width === 1
          ? "border"
          : `border-${width}`
        : width === 1
        ? `border-${direction}`
        : `border-${direction}-${width}`;

    selectedElement.classList.add(borderClass);

    // Make sure there's a border color (default to black if none exists)
    if (!currentColors.border && width > 0) {
      handleColorSelect("border-gray-300", "border");
    }
  }, [selectedElement, currentColors, handleColorSelect]);

  // Handle direct color application
  const handleDirectColorApply = useCallback((
    colorClass: string,
    type: ColorType,
    selectedOpacity: number,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedElement) {
      return;
    }
    // Make sure the original element is selected
    selectElement(selectedElement);
    // Apply opacity if less than 100% and not "none"
    const colorWithOpacity =
      colorClass === "none"
        ? "none"
        : selectedOpacity < 100
        ? `${colorClass}/${selectedOpacity}`
        : colorClass;
    // Use the updateColor function from context
    handleColorSelect(colorWithOpacity, type);
    // Keep focus on the original element
    if (selectedElement.hasAttribute("contenteditable")) {
      selectedElement.focus();
    }
  }, [handleColorSelect, selectedElement, selectElement]);

  // Context value
  const contextValue: ColorContextType = useMemo(() => ({
    selectElement,
    currentElement: selectedElement,
    currentColors,
    updateColor: handleColorSelect,
    applyBorderWidth,
    handleDirectColorApply,
    isSidebarOpen,
    setIsSidebarOpen
  }), [selectElement, selectedElement, currentColors, handleColorSelect, applyBorderWidth, handleDirectColorApply, isSidebarOpen, setIsSidebarOpen]);

  return (
    <ColorContext value={contextValue}>
      {children}
      <ColorPicker
        isOpen={isColorPickerOpen}
        onClose={handleCloseColorPicker}
        isSidebarOpen={isSidebarOpen}
      />
    </ColorContext>
  );
};