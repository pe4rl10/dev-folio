import { CanvasDesigns } from "../types";

export const generateHTML = (canvasDesigns: CanvasDesigns) => {
  // Generate HTML for each section
  const sectionsHTML = Object.entries(canvasDesigns)
    .filter(([, designs]) => designs && designs.length > 0)
    .map(([sectionName, designs]) => {
      const formattedName = sectionName.toLowerCase().replace(/\s+/g, '-');
      // Create a wrapper for each section
      return `
      <!-- ${sectionName} Section -->
      <section class="section-${formattedName}" id="${formattedName}">
        ${designs.map(design => design.html).join('\n')}
      </section>
      `;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en" class="antialiased scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Portfolio</title>
  <script src="https://unpkg.com/@tailwindcss/browser@4"></script>
</head>
<body>
  ${sectionsHTML}
</body>
</html>`;
};