// Color selection types
export type ColorType = 'text' | 'bg' | 'border';

/**
 * Applies a Tailwind color class to an element
 * @param element - The element to apply the color to
 * @param colorClass - The Tailwind color class to apply (e.g. 'text-red-500')
 * @param colorType - The type of color being applied (text, bg, border)
 */
export const applyColorClass = (
  element: HTMLElement,
  colorClass: string,
  colorType: ColorType
): void => {
  // Remove any existing color classes of the same type
  const classesToRemove: string[] = [];
  element.classList.forEach(className => {
    // Match the color type prefix (text-, bg-, border-) followed by a color name and shade
    if (className.match(new RegExp(`^${colorType}-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\\d+$`))) {
      classesToRemove.push(className);
    }
  });

  // Remove existing classes
  classesToRemove.forEach(className => {
    element.classList.remove(className);
  });

  // Add the new color class
  element.classList.add(colorClass);
};

/**
 * Gets the current colors applied to an element
 * @param element - The element to get colors from
 * @returns Object with text, bg, and border color classes
 */
export const getCurrentColors = (element: HTMLElement): Record<ColorType, string | null> => {
  const colors: Record<ColorType, string | null> = {
    text: null,
    bg: null,
    border: null
  };

  // Check all classes on the element
  element.classList.forEach(className => {
    // Text color
    if (className.match(/^text-[\w]+-\d+$/)) {
      colors.text = className;
    }
    // Background color
    else if (className.match(/^bg-[\w]+-\d+$/)) {
      colors.bg = className;
    }
    // Border color
    else if (className.match(/^border-[\w]+-\d+$/)) {
      colors.border = className;
    }
  });

  return colors;
};

/**
 * Finds if the clicked point is within or near a text, button, or link element
 * @param container - The container element to search within
 * @param x - The x coordinate of the click
 * @param y - The y coordinate of the click
 * @returns The element that was clicked, or null if none was found
 */
export const findTargetElement = (
  container: HTMLElement,
  x: number,
  y: number
): HTMLElement | null => {
  // Get the element at the clicked coordinates
  const clickedElement = document.elementFromPoint(x, y) as HTMLElement;
  
  if (!clickedElement || !container.contains(clickedElement)) {
    return null;
  }

  // Find the closest colorable element (text, button, or link)
  const colorableElement = findClosestColorableElement(clickedElement);
  return colorableElement;
};

/**
 * Finds the closest element that can have color applied (text, button, link)
 * @param element - The starting element to search from
 * @returns The closest colorable element, or null if none was found
 */
const findClosestColorableElement = (element: HTMLElement): HTMLElement | null => {
  // Check if element is already a button or link
  if (element.tagName.toLowerCase() === 'button' || element.tagName.toLowerCase() === 'a') {
    return element;
  }

  // Find closest button or link parent
  const buttonOrLink = element.closest('button, a') as HTMLElement;
  if (buttonOrLink) {
    return buttonOrLink;
  }

  // Find closest text element
  const textElement = element.closest('h1, h2, h3, h4, h5, h6, p, span, div') as HTMLElement;
  if (textElement && textElement.textContent?.trim()) {
    return textElement;
  }

  // If we're here, no suitable element was found
  return element.hasAttribute('contenteditable') ? element : null;
}; 