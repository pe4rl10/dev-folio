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
  // Get a regex pattern for matching color classes of the given type
  const colorPattern = new RegExp(`^${colorType}-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\\d+$`);
  
  // Get all the classes as an array to work with
  const classes = Array.from(element.classList);
  
  // Find and remove existing color classes of the same type
  classes.forEach(className => {
    if (colorPattern.test(className)) {
      element.classList.remove(className);
    }
  });

  // Special case for removing the class
  if (colorClass === 'none') {
    return; // Don't add a new class, just remove the existing ones
  }

  // Add the new color class
  element.classList.add(colorClass);
  
  // If it's a border color, ensure the element has a border width
  if (colorType === 'border' && !element.classList.contains('border') && 
      !classes.some(cls => /^border(-\d+)?$/.test(cls))) {
    element.classList.add('border');
  }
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

  // Get all the classes as an array to work with
  const classes = Array.from(element.classList);
  
  // Check for text color classes
  const textColorClass = classes.find(cls => 
    /^text-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\d+$/.test(cls)
  );
  if (textColorClass) {
    colors.text = textColorClass;
  }
  
  // Check for background color classes
  const bgColorClass = classes.find(cls => 
    /^bg-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\d+$/.test(cls)
  );
  if (bgColorClass) {
    colors.bg = bgColorClass;
  }
  
  // Check for border color classes
  const borderColorClass = classes.find(cls => 
    /^border-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\d+$/.test(cls)
  );
  if (borderColorClass) {
    colors.border = borderColorClass;
  }
  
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