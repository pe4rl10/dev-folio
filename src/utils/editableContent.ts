/**
 * Makes text elements editable and form elements/buttons uninteractable
 * @param containerElement - The container element with the HTML content
 */
export const makeTextElementsEditable = (containerElement: HTMLElement): void => {
  // Make form elements and buttons uninteractable
  const interactiveElements = containerElement.querySelectorAll('button, input, select, textarea, a');
  interactiveElements.forEach(element => {
    (element as HTMLElement).setAttribute('data-original-pointer-events', (element as HTMLElement).style.pointerEvents || '');
    (element as HTMLElement).style.pointerEvents = 'none';
    
    // Make text content of buttons and links editable
    if (element.textContent?.trim()) {
      element.setAttribute('data-original-text', element.textContent);
      element.setAttribute('contenteditable', 'true');
      // Store original cursor style if it exists
      const htmlElement = element as HTMLElement;
      htmlElement.setAttribute('data-original-cursor', htmlElement.style.cursor || '');
      htmlElement.style.cursor = 'text';
    }
  });

  // Make text elements editable
  const textElements = containerElement.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div:not(:has(*))');
  textElements.forEach(element => {
    // Skip elements that are children of buttons, links, or form elements
    if (element.closest('button, a, input, select, textarea')) {
      return;
    }
    
    // Only make elements with text content editable
    if (element.textContent?.trim()) {
      element.setAttribute('contenteditable', 'true');
    }
  });
};

/**
 * Removes editability and restores interactivity
 * @param containerElement - The container element with the HTML content
 */
export const removeEditability = (containerElement: HTMLElement): void => {
  // Remove contenteditable from text elements
  const editableElements = containerElement.querySelectorAll('[contenteditable="true"]');
  editableElements.forEach(element => {
    element.removeAttribute('contenteditable');
  });

  // Restore interactivity to form elements and buttons
  const interactiveElements = containerElement.querySelectorAll('[data-original-pointer-events]');
  interactiveElements.forEach(element => {
    const originalPointerEvents = element.getAttribute('data-original-pointer-events');
    if (originalPointerEvents) {
      (element as HTMLElement).style.pointerEvents = originalPointerEvents;
    } else {
      (element as HTMLElement).style.pointerEvents = '';
    }
    
    // Restore original cursor style if it exists
    const originalCursor = element.getAttribute('data-original-cursor');
    if (originalCursor !== null) {
      (element as HTMLElement).style.cursor = originalCursor;
    }
    
    element.removeAttribute('data-original-pointer-events');
    element.removeAttribute('data-original-text');
    element.removeAttribute('data-original-cursor');
  });
};

/**
 * Cleans HTML content for export by removing editing attributes and classes
 * @param htmlContent - The HTML content string to clean
 * @returns The cleaned HTML string
 */
export const cleanHTMLForExport = (htmlContent: string): string => {
  // Create a temporary div to clean the HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;
  
  // Clean all contenteditable attributes and classes
  const editableElements = tempDiv.querySelectorAll('[contenteditable], .editable-text');
  editableElements.forEach(element => {
    element.removeAttribute('contenteditable');
    element.classList.remove('editable-text');
  });
  
  // Remove data attributes and inline styles related to interactivity
  const elementsWithDataAttrs = tempDiv.querySelectorAll('[data-original-pointer-events], [data-original-text], [data-original-cursor], [data-editable-container]');
  elementsWithDataAttrs.forEach(element => {
    element.removeAttribute('data-original-pointer-events');
    element.removeAttribute('data-original-text');
    element.removeAttribute('data-original-cursor');
    element.removeAttribute('data-editable-container');
    (element as HTMLElement).style.removeProperty('pointer-events');
    (element as HTMLElement).style.removeProperty('cursor');
  });
  
  return tempDiv.innerHTML;
}; 