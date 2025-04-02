export const makeImagesDroppable = (
  container: HTMLElement,
  updateImageSrc: (imgId: string, imageUrl: string) => void
) => {
  const imgElements = container.querySelectorAll('img');
  
  imgElements.forEach((img) => {
    // Create a unique ID for this image if it doesn't have one
    const imgId = img.id || `img-${Math.random().toString(36).substring(2, 9)}`;
    img.id = imgId;
    
    // Add hover effects for drag operations
    img.addEventListener('dragover', (e) => {
      e.preventDefault();
      img.classList.add('image-drag-over');
      img.setAttribute('data-dropzone-active', 'true');
    });
    
    img.addEventListener('dragleave', () => {
      img.classList.remove('image-drag-over');
      img.removeAttribute('data-dropzone-active');
    });
    
    // Handle drop events
    img.addEventListener('drop', (e) => {
      e.preventDefault();
      
      // Remove visual indicators
      img.classList.remove('image-drag-over');
      img.removeAttribute('data-dropzone-active');
      
      // Get the image URL from the dataTransfer
      const imageUrl = e.dataTransfer?.getData('text/plain');
      if (imageUrl) {
        // Update the image source
        updateImageSrc(imgId, imageUrl);
      }
    });
  });
};

export const updateImageSrc = (
  imgId: string,
  imageUrl: string,
  designRefs: { [key: string]: HTMLDivElement | null },
  updateDesignHtml: (sectionName: string) => void
) => {
  // Find the image element by ID across all design containers
  let targetImage: HTMLImageElement | null = null as HTMLImageElement | null;
  let sectionName: string | null = null;
  
  // Search through all sections
  Object.entries(designRefs).forEach(([secName, container]) => {
    if (!container) return;
    
    const img = container.querySelector<HTMLImageElement>(`#${imgId}`);
    if (img && img instanceof HTMLImageElement) {
      targetImage = img;
      sectionName = secName;
    }
  });
  
  if (targetImage && sectionName) {
    // Apply a transition effect
    targetImage.style.transition = 'opacity 0.3s ease';
    targetImage.style.opacity = '0';
    
    // Update the image source after a short delay
    setTimeout(() => {
      if (targetImage) {
        targetImage.src = imageUrl;
        targetImage.onload = () => {
          if (targetImage) {
            targetImage.style.opacity = '1';
            
            // Update the HTML in the canvas designs state
            if (sectionName) {
              updateDesignHtml(sectionName);
            }
          }
        };
      }
    }, 300);
  }
}; 