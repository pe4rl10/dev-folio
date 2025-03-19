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

  // Add the container's event listener for context menu (right-click)
  setupColorSelectionListeners(containerElement);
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

  // Remove color selection related attributes
  removeColorSelectionListeners(containerElement);
};

/**
 * Sets up event listeners for color selection in a container element
 * @param containerElement - The container element to add color selection to
 */
export const setupColorSelectionListeners = (containerElement: HTMLElement): void => {
  // Mark the container as having color selection enabled
  containerElement.setAttribute('data-color-selection-enabled', 'true');
  
  // Event handler reference for cleanup
  const handleContextMenu = (event: MouseEvent) => {
    event.preventDefault();
    
    console.log('Color selection context menu triggered');
    
    // Create a custom event with position and container
    const customEvent = new CustomEvent('show-color-picker', {
      bubbles: true,
      detail: {
        x: event.clientX,
        y: event.clientY,
        container: containerElement
      }
    });
    
    // Dispatch the event
    document.dispatchEvent(customEvent);
  };
  
  // Add event listener to the container
  containerElement.removeEventListener('contextmenu', handleContextMenu);
  containerElement.addEventListener('contextmenu', handleContextMenu);
  
  // Store the handler reference for cleanup
  containerElement.setAttribute('data-color-selection-handler', 'true');
  
  // Store handler function reference in a global map for cleanup
  if (typeof window !== 'undefined') {
    // Initialize the handlers map if it doesn't exist
    if (!(window as any).__colorSelectionHandlers) {
      (window as any).__colorSelectionHandlers = new Map();
    }
    
    // Store the handler with the container as the key
    (window as any).__colorSelectionHandlers.set(containerElement, handleContextMenu);
  }
};

/**
 * Removes color selection event listeners from the container element
 * @param containerElement - The container to remove listeners from
 */
const removeColorSelectionListeners = (containerElement: HTMLElement): void => {
  containerElement.removeAttribute('data-color-selection-enabled');
  containerElement.removeAttribute('data-color-selection-handler');
  
  // Explicit removal of event handlers is not possible here since we can't access the original function references
  // The handlers will be removed when the element is unmounted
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
  const elementsWithDataAttrs = tempDiv.querySelectorAll(
    '[data-original-pointer-events], [data-original-text], [data-original-cursor], [data-editable-container], ' +
    '[data-color-selection-enabled], [data-color-selection-handler], [data-color-editing], ' +
    '[data-original-outline], [data-original-outline-offset]'
  );
  
  elementsWithDataAttrs.forEach(element => {
    element.removeAttribute('data-original-pointer-events');
    element.removeAttribute('data-original-text');
    element.removeAttribute('data-original-cursor');
    element.removeAttribute('data-editable-container');
    element.removeAttribute('data-color-selection-enabled');
    element.removeAttribute('data-color-selection-handler');
    element.removeAttribute('data-color-editing');
    element.removeAttribute('data-original-outline');
    element.removeAttribute('data-original-outline-offset');
    
    (element as HTMLElement).style.removeProperty('pointer-events');
    (element as HTMLElement).style.removeProperty('cursor');
    (element as HTMLElement).style.removeProperty('outline');
    (element as HTMLElement).style.removeProperty('outline-offset');
  });
  
  return tempDiv.innerHTML;
}; 