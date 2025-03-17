import { CanvasDesigns, Section } from "../types";

export const generateHTML = (canvasDesigns: CanvasDesigns, activeSections: Section[]) => {
  // Generate HTML for each section in the order of activeSections
  const sectionsHTML = activeSections
    .map(section => {
      const designs = canvasDesigns[section.name];
      if (!designs || designs.length === 0) return '';

      const formattedName = section.name.toLowerCase().replace(/\s+/g, '-');
      // Create a wrapper for each section
      return `
      <!-- ${section.name} Section -->
      <section class="section-${formattedName}" id="${formattedName}">
        ${designs.map(design => design.html).join('\n')}
      </section>
      `;
    })
    .filter(html => html !== '') // Remove empty sections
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