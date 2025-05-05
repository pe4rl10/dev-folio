import { CanvasDesigns, Section } from "../types";
import { cleanHTMLForExport } from "./editableContent";
import JSZip from 'jszip';

export const generateHTML = (
  canvasDesigns: CanvasDesigns, 
  activeSections: Section[],
  globalStyles: string = '', 
  globalScript: string = ''
) => {
  // Generate HTML for each section and clean it individually
  const sectionsHTML = activeSections
    .map(section => {
      const design = canvasDesigns[section.name];
      if (!design) return '';

      // const formattedName = section.name.toLowerCase().replace(/\s+/g, '-');
      const cleanedSectionHTML = cleanHTMLForExport(design.html);
      
      // Ensure proper indentation of section content by adding 4 spaces to each line
      const indentedSectionHTML = cleanedSectionHTML
        .split('\n')
        .map(line => `  ${line}`)
        .join('\n');
      
      // Create a wrapper for each section
      return `
  <!-- ${section.name} Section -->
${indentedSectionHTML}
`;
    })
    .filter(html => html !== '') // Remove empty sections
    .join('');

  // Create the style tag content if globalStyles is provided
  const styleTag = globalStyles ? `
  <style type="text/tailwindcss">
    @import "tailwindcss";
${globalStyles.split('\n').map(line => `    ${line}`).join('\n')}
  </style>` : '';

  // Create the script tag content if globalScript is provided
  const scriptTag = globalScript ? `
  <script>
${globalScript.split('\n').map(line => `    ${line}`).join('\n')}
  </script>` : '';

  // Create the full HTML document using the cleaned sections
  return `<!DOCTYPE html>
<html lang="en" class="antialiased scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Portfolio</title>
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>${styleTag}
</head>
<body>
${sectionsHTML}
${scriptTag}
</body>
</html>
`};

// Generate a simple files zip with separate HTML, CSS, and JS files
export const generateSimpleFilesZip = async (
  canvasDesigns: CanvasDesigns, 
  activeSections: Section[],
  globalStyles: string = '',
  globalScript: string = ''
): Promise<Blob> => {
  const zip = new JSZip();
  
  // Create assets folder
  const assetsFolder = zip.folder("assets");
  
  // Track downloaded images to avoid duplicates
  const downloadedImages = new Set<string>();
  
  // Process HTML content to extract and download images
  const processHtml = async (html: string): Promise<string> => {
    // Find all image URLs from Supabase in the HTML
    const supabaseUrlRegex = /https:\/\/tnnikgwbmehputleylvg\.supabase\.co\/storage\/v1\/object\/public\/uploaded-images\/([^"'\s)]+)/g;
    const imageUrls = [...html.matchAll(supabaseUrlRegex)].map(match => {
      const fullPath = match[1];
      // Extract the part after the last slash (if exists)
      const afterSlash = fullPath.includes('/') ? fullPath.split('/').pop() || fullPath : fullPath;
      // Extract the part before the last underscore (if exists)
      const fileName = afterSlash.includes('_') ? afterSlash.substring(0, afterSlash.lastIndexOf('_')) : afterSlash;
      
      return {
        fullUrl: match[0],
        filename: fileName
      };
    });
    
    let processedHtml = html;
    
    // Download each image and replace URLs in HTML
    for (const { fullUrl, filename } of imageUrls) {
      // Clean filename - remove any query parameters
      const cleanFilename = filename.split('?')[0];
      
      // Only download if we haven't already downloaded this image
      if (!downloadedImages.has(cleanFilename)) {
        try {
          // Fetch the image
          const response = await fetch(fullUrl);
          if (!response.ok) throw new Error(`Failed to fetch image: ${fullUrl}`);
          
          // Convert to blob
          const imageBlob = await response.blob();
          
          // Add to zip
          assetsFolder?.file(cleanFilename, imageBlob);
          
          // Mark as downloaded
          downloadedImages.add(cleanFilename);
          
        } catch (error) {
          console.error(`Error downloading image ${fullUrl}:`, error);
          // Continue with other images even if one fails
        }
      }
      
      // Replace URL in HTML with relative path
      processedHtml = processedHtml.replace(
        new RegExp(fullUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), 
        `/assets/${cleanFilename}`
      );
    }
    
    return processedHtml;
  };
  
  // Generate clean HTML without inline styles and scripts
  let sectionsHTML = activeSections
    .map(section => {
      const design = canvasDesigns[section.name];
      if (!design) return '';
      
      const cleanedSectionHTML = cleanHTMLForExport(design.html);
      const indentedSectionHTML = cleanedSectionHTML
        .split('\n')
        .map(line => `  ${line}`)
        .join('\n');
      
      return `
  <!-- ${section.name} Section -->
${indentedSectionHTML}
`;
    })
    .filter(html => html !== '')
    .join('');
  
  // Process all HTML content to download images and update URLs
  sectionsHTML = await processHtml(sectionsHTML);
  
  // Create the HTML file with links to external CSS and JS
  const htmlContent = `<!DOCTYPE html>
<html lang="en" class="antialiased scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Portfolio</title>
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <link rel="stylesheet" href="style.css">
</head>
<body>
${sectionsHTML}
  <script src="script.js"></script>
</body>
</html>`;

  // Create the CSS file with global styles
  const cssContent = globalStyles;

  // Create the JS file with global script
  const jsContent = globalScript;
  
  // Add files to the zip
  zip.file("index.html", htmlContent);
  zip.file("style.css", cssContent);
  zip.file("script.js", jsContent);
  
  // Generate and return the zip file
  return await zip.generateAsync({ type: 'blob' });
};

// Helper function to convert HTML to a React component
export const htmlToReactComponent = (sectionName: string, html: string): string => {
  const componentName = sectionName
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

  const cleanedHtml = cleanHTMLForExport(html);
  
  // Handle HTML comments - ensure they're preserved in JSX format
  let processedHtml = preserveHtmlComments(cleanedHtml);
  
  // Handle image paths for React
  processedHtml = processImagePathsForReact(processedHtml);
  
  // Convert common HTML attributes to React attributes
  processedHtml = processedHtml
    .replace(/class=/g, 'className=')
    .replace(/for=/g, 'htmlFor=')
    .replace(/tabindex=/g, 'tabIndex=')
    .replace(/maxlength=/g, 'maxLength=')
    .replace(/readonly=/g, 'readOnly=')
    .replace(/autocomplete=/g, 'autoComplete=')
    .replace(/crossorigin=/g, 'crossOrigin=')
    .replace(/onclick=/g, 'onClick=')
    .replace(/onchange=/g, 'onChange=')
    .replace(/onsubmit=/g, 'onSubmit=')
    .replace(/onmouseover=/g, 'onMouseOver=')
    .replace(/onmouseout=/g, 'onMouseOut=')
    .replace(/onkeydown=/g, 'onKeyDown=')
    .replace(/onkeyup=/g, 'onKeyUp=')
    .replace(/onkeypress=/g, 'onKeyPress=')
    .replace(/onfocus=/g, 'onFocus=')
    .replace(/onblur=/g, 'onBlur=');
  
  // Convert style attributes to React style objects
  processedHtml = convertStyleAttributes(processedHtml);
  
  // Fix self-closing tags for React/JSX compatibility
  // List of common self-closing HTML tags that need fixing
  const selfClosingTags = ['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'area', 'base', 'col', 'embed', 'param', 'track', 'wbr'];
  
  selfClosingTags.forEach(tag => {
    // Match unopened/unclosed tags like <tag> or <tag attr="value">
    const regex = new RegExp(`<${tag}([^>]*)(?<!/)>(?!.*?</${tag}>)`, 'g');
    processedHtml = processedHtml.replace(regex, `<${tag}$1 />`);
  });
  
  // Ensure proper indentation in the component's JSX
  const indentedJSX = processedHtml
    .split('\n')
    .map(line => `      ${line}`)
    .join('\n');
  
  return `const ${componentName} = () => {
  return (
    <>
${indentedJSX}
    </>
  );
};

export default ${componentName};
`;
};

// Helper function to handle image paths for React
const processImagePathsForReact = (html: string): string => {
  // Replace absolute paths starting with /assets/ with relative imports
  return html.replace(/src="\/assets\/(.*?)"/g, 'src={`/assets/$1`}');
};

// Helper function to preserve HTML comments when converting to JSX
const preserveHtmlComments = (html: string): string => {
  // Replace HTML comments with JSX comments
  // In JSX, comments are written as {/* comment */}
  return html.replace(/<!--([\s\S]*?)-->/g, '{/* $1 */}');
};

// Helper function to convert HTML style attributes to React style objects
const convertStyleAttributes = (html: string): string => {
  // Regular expression to match style attributes
  // This matches style="prop1: value1; prop2: value2;"
  return html.replace(/style="([^"]*)"/g, (match, styleString) => {
    // Parse the style string into individual CSS properties
    const styleProperties = styleString.split(';')
      .filter((prop: string) => prop.trim() !== '')
      .map((prop: string) => {
        const [key, value] = prop.split(':').map((s: string) => s.trim());
        // Convert kebab-case to camelCase for CSS properties
        const camelCaseKey = key.replace(/-([a-z])/g, (_: string, letter: string) => letter.toUpperCase());
        // Return the key-value pair with the value wrapped in quotes
        return `${camelCaseKey}: '${value}'`;
      })
      .join(',\n    ');
    
    // Return the React style object
    return `style={{
    ${styleProperties}
  }}`;
  });
};

// Generate Vite + React + TS project files
export const generateReactProjectZip = async (
  canvasDesigns: CanvasDesigns, 
  activeSections: Section[],
  globalStyles: string = '',
  globalScript: string = ''
): Promise<Blob> => {
  const zip = new JSZip();
  const projectName = 'portfolio-app';
  
  // Create root folder
  const rootFolder = zip.folder(projectName)!;
  
  // Track downloaded images to avoid duplicates
  const downloadedImages = new Set<string>();
  
  // Create public folder with vite.svg
  const publicFolder = rootFolder.folder('public')!;
  publicFolder.file('vite.svg', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true" role="img" class="iconify iconify--logos" width="31.88" height="32" preserveAspectRatio="xMidYMid meet" viewBox="0 0 256 257"><defs><linearGradient id="IconifyId1813088fe1fbc01fb466" x1="-.828%" x2="57.636%" y1="7.652%" y2="78.411%"><stop offset="0%" stop-color="#41D1FF"></stop><stop offset="100%" stop-color="#BD34FE"></stop></linearGradient><linearGradient id="IconifyId1813088fe1fbc01fb467" x1="43.376%" x2="50.316%" y1="2.242%" y2="89.03%"><stop offset="0%" stop-color="#FFEA83"></stop><stop offset="8.333%" stop-color="#FFDD35"></stop><stop offset="100%" stop-color="#FFA800"></stop></linearGradient></defs><path fill="url(#IconifyId1813088fe1fbc01fb466)" d="M255.153 37.938L134.897 252.976c-2.483 4.44-8.862 4.466-11.382.048L.875 37.958c-2.746-4.814 1.371-10.646 6.827-9.67l120.385 21.517a6.537 6.537 0 0 0 2.322-.004l117.867-21.483c5.438-.991 9.574 4.796 6.877 9.62Z"></path><path fill="url(#IconifyId1813088fe1fbc01fb467)" d="M185.432.063L96.44 17.501a3.268 3.268 0 0 0-2.634 3.014l-5.474 92.456a3.268 3.268 0 0 0 3.997 3.378l24.777-5.718c2.318-.535 4.413 1.507 3.936 3.838l-7.361 36.047c-.495 2.426 1.782 4.5 4.151 3.78l15.304-4.649c2.372-.72 4.652 1.36 4.15 3.788l-11.698 56.621c-.732 3.542 3.979 5.473 5.943 2.437l1.313-2.028l72.516-144.72c1.215-2.423-.88-5.186-3.54-4.672l-25.505 4.922c-2.396.462-4.435-1.77-3.759-4.114l16.646-57.705c.677-2.35-1.37-4.583-3.769-4.113Z"></path></svg>`);

  // Add configuration files
  // .gitignore
  rootFolder.file('.gitignore', `# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?
`);

  rootFolder.file('README.md', `# Portfolio App

This is a portfolio app built with Vite, React, and Tailwind CSS v4 using Portfolio Builder website.

## 🚀 Installation
\`\`\`bash
Follow the steps below to get the app running locally:

# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
\`\`\`

The app will be available at http://localhost:5173

## 🛠️ Build
\`\`\`bash
npm run build
\`\`\`

## 👀 Preview
\`\`\`bash
npm run preview
\`\`\`

## 🧹 Lint
\`\`\`bash
npm run lint
\`\`\`
`);

  // Create eslint.config.js
  rootFolder.file('eslint.config.js', `import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
)
`);

  rootFolder.file('index.html', `<!doctype html>
<html lang="en" class="antialiased scroll-smooth">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Portfolio</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`);

  rootFolder.file('package.json', `{
  "name": "portfolio-app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.0.12",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.3.0",
    "tailwindcss": "^4.0.12"
  },
  "devDependencies": {
    "@eslint/js": "^9.21.0",
    "@types/react": "^19.0.10",
    "@types/react-dom": "^19.0.4",
    "@vitejs/plugin-react": "^4.3.4",
    "eslint": "^9.21.0",
    "eslint-plugin-react-hooks": "^5.1.0",
    "eslint-plugin-react-refresh": "^0.4.19",
    "globals": "^15.15.0",
    "typescript": "~5.7.2",
    "typescript-eslint": "^8.24.1",
    "vite": "^6.2.0"
  }
}
`);

  rootFolder.file('tsconfig.json', `{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
`);

  rootFolder.file('tsconfig.node.json', `{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["vite.config.ts"]
}
`);

rootFolder.file('tsconfig.app.json', `{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
`);

  rootFolder.file('vite.config.ts', `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
`);

  // Create src folder with assets, sections, and other files
  const srcFolder = rootFolder.folder('src')!;
  
  // Create assets folder inside src
  const assetsFolder = srcFolder.folder('assets')!;
  
  // Map to track which assets are used in which sections
  const sectionToAssetsMap = new Map<string, Set<string>>();
  
  // Process HTML content to extract and download images
  const processHtml = async (html: string): Promise<{processedHtml: string, usedImages: string[]}> => {
    // Find all image URLs from Supabase in the HTML
    const supabaseUrlRegex = /https:\/\/tnnikgwbmehputleylvg\.supabase\.co\/storage\/v1\/object\/public\/uploaded-images\/([^"'\s)]+)/g;
    const imageUrls = [...html.matchAll(supabaseUrlRegex)].map(match => {
      const fullPath = match[1];
      // Extract the part after the last slash (if exists)
      const afterSlash = fullPath.includes('/') ? fullPath.split('/').pop() || fullPath : fullPath;
      // Extract the part before the last underscore (if exists)
      const fileName = afterSlash.includes('_') ? afterSlash.substring(0, afterSlash.lastIndexOf('_')) : afterSlash;
      
      return {
        fullUrl: match[0],
        filename: fileName
      };
    });
    
    // Find all background images in bg-[url(...)] classes
    const bgImageRegex = /bg-\[url\(([^)]+)\)\]/g;
    const bgImageMatches = [...html.matchAll(bgImageRegex)];
    const bgImageUrls = bgImageMatches.map(match => {
      const fullUrl = match[1];
      // Extract the part after the last slash (if exists)
      const urlPath = fullUrl.replace(/['"]/g, ''); // Remove quotes if present
      const afterSlash = urlPath.includes('/') ? urlPath.split('/').pop() || urlPath : urlPath;
      // Extract the part before query parameters
      const fileName = afterSlash.split('?')[0];
      
      return {
        originalClass: match[0],
        fullUrl: urlPath,
        filename: fileName
      };
    });
    
    let processedHtml = html;
    const usedImages: string[] = [];
    // Track background images for theme variables
    const bgImageVariables: {varName: string, filename: string}[] = [];
    
    // Download each image and replace URLs in HTML
    for (const { fullUrl, filename } of imageUrls) {
      // Clean filename - remove any query parameters
      const cleanFilename = filename.split('?')[0];
      
      // Only download if we haven't already downloaded this image
      if (!downloadedImages.has(cleanFilename)) {
        try {
          // Fetch the image
          const response = await fetch(fullUrl);
          if (!response.ok) throw new Error(`Failed to fetch image: ${fullUrl}`);
          
          // Convert to blob
          const imageBlob = await response.blob();
          
          // Add to zip in src/assets folder
          assetsFolder.file(cleanFilename, imageBlob);
          
          // Mark as downloaded
          downloadedImages.add(cleanFilename);
          
        } catch (error) {
          console.error(`Error downloading image ${fullUrl}:`, error);
          // Continue with other images even if one fails
        }
      }
      
      // Add to the list of images used in this section
      usedImages.push(cleanFilename);
      
      // Replace the entire img tag with src attribute to ensure proper React format
      const imgRegex = new RegExp(`<img([^>]*?)src=["']${fullUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']([^>]*?)>`, 'g');
      processedHtml = processedHtml.replace(imgRegex, (match, beforeSrc, afterSrc) => {
        // Replace the src attribute with our placeholder
        return `<img${beforeSrc}src="__ASSET_PLACEHOLDER__${cleanFilename}__"${afterSrc}>`;
      });
    }
    
    // Process background images
    for (const { originalClass, fullUrl, filename } of bgImageUrls) {
      // Clean filename and generate variable name
      let cleanFilename = filename.split('?')[0];
      
      // Ensure PNG format for background images
      if (!cleanFilename.toLowerCase().endsWith('.png')) {
        const nameWithoutExtension = cleanFilename.split('.')[0];
        cleanFilename = `${nameWithoutExtension}.png`;
      }
      
      const varName = `background-image-${cleanFilename.split('.')[0].replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`;
      
      // Only download if we haven't already downloaded this image
      if (!downloadedImages.has(cleanFilename)) {
        try {
          // Fetch the image
          const response = await fetch(fullUrl);
          if (!response.ok) throw new Error(`Failed to fetch background image: ${fullUrl}`);
          
          // Convert to blob - ideally, we'd convert to PNG here if it's not already
          const imageBlob = await response.blob();
          
          // Add to zip in src/assets folder
          assetsFolder.file(cleanFilename, imageBlob);
          
          // Mark as downloaded
          downloadedImages.add(cleanFilename);
          
          // Add to the list of images used in this section
          usedImages.push(cleanFilename);
          
          // Add to theme variables
          bgImageVariables.push({ varName, filename: cleanFilename });
          
        } catch (error) {
          console.error(`Error downloading background image ${fullUrl}:`, error);
          // Continue with other images even if one fails
        }
      } else {
        // If image already downloaded, still add to theme variables
        bgImageVariables.push({ varName, filename: cleanFilename });
        
        // Make sure it's in the used images list
        if (!usedImages.includes(cleanFilename)) {
          usedImages.push(cleanFilename);
        }
      }
      
      // Replace the bg-[url(...)] class with bg-varname
      const bgVarClassName = `bg-${varName.split('-').slice(2).join('-')}`;
      processedHtml = processedHtml.replace(
        new RegExp(originalClass.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), 
        bgVarClassName
      );
    }
    
    // Store bg image variables at the module level for later use in index.css
    if (bgImageVariables.length > 0) {
      // @ts-expect-error - adding custom property to function for data sharing between calls
      if (!processHtml.bgImageVariables) {
        // @ts-expect-error - initializing custom property on function object
        processHtml.bgImageVariables = [];
      }
      // @ts-expect-error - pushing data to custom property on function object
      processHtml.bgImageVariables.push(...bgImageVariables);
    }
    
    // Store all images for later use in the assets/index.ts file
    // @ts-expect-error - adding custom property to function for data sharing between calls
    if (!processHtml.allImages) {
      // @ts-expect-error - initializing custom property on function object
      processHtml.allImages = new Set<string>();
    }
    
    // Add all used images to the global collection
    // @ts-expect-error - adding images to the set
    usedImages.forEach(img => processHtml.allImages.add(img));
    
    // Add all background images to the global collection as well
    // @ts-expect-error - adding background images to the set
    bgImageVariables.forEach(({filename}) => processHtml.allImages.add(filename));
    
    return { processedHtml, usedImages };
  };

  // Create sections folder with components
  const sectionsFolder = srcFolder.folder('sections')!;
  
  // Generate React components for each section
  const sectionComponents: string[] = [];
  
  // Process each section's HTML to download images and update URLs
  for (const section of activeSections) {
    const design = canvasDesigns[section.name];
    if (!design) continue;
    
    const componentName = section.name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');
    
    sectionComponents.push(componentName);
    
    // Process HTML to extract and download images and update URLs
    const cleanedHtml = cleanHTMLForExport(design.html);
    const { processedHtml, usedImages } = await processHtml(cleanedHtml);
    
    // Track which images are used in this section
    const nonBackgroundImages = usedImages.filter(img => {
      // @ts-expect-error - accessing custom property added to function object
      const bgVars = processHtml.bgImageVariables as Array<{varName: string, filename: string}> | undefined;
      return !img.endsWith('.png') || !bgVars?.some(v => v.filename === img);
    });
    sectionToAssetsMap.set(componentName, new Set(nonBackgroundImages));
    
    // At this point, processedHtml contains placeholders for the images
    // We'll convert these to React components after applying other React transformations
    const reactComponentRaw = htmlToReactComponentWithPlaceholders(section.name, processedHtml);
    
    // Now replace the placeholders with actual imports and usage
    // Only for non-background images
    const imagesForSection = sectionToAssetsMap.get(componentName) || new Set<string>();
    
    // Import from the centralized assets/index.ts instead of directly
    const imageImports = imagesForSection.size > 0 
      ? `import { ${Array.from(imagesForSection).map((imageName, index) => camelCaseName(imageName, index)).join(', ')} } from '../assets';`
      : '';
    
    let finalComponent = imageImports ? imageImports + '\n\n' + reactComponentRaw : reactComponentRaw;
    
    // Replace placeholders with actual imported variables
    Array.from(imagesForSection).forEach((imageName, index) => {
      const placeholderVar = `placeholder_${imageName}`;
      const importVar = camelCaseName(imageName, index);
      finalComponent = finalComponent.replace(
        new RegExp(placeholderVar, 'g'), 
        importVar
      );
    });
    
    // Create React component file for this section
    sectionsFolder.file(`${componentName}.tsx`, finalComponent);
  }
  
  const exportStatements = sectionComponents
    .map(name => `export { default as ${name} } from './${name}';`)
    .join('\n');
  sectionsFolder.file('index.ts', exportStatements);
  
  // Create the assets/index.ts file after all images have been processed
  // @ts-expect-error - accessing custom property added to function object
  const allImages = Array.from(processHtml.allImages || []) as string[];
  
  // Generate import statements for each image
  const importStatements = allImages.map((imageName, index) => {
    const variableName = camelCaseName(imageName, index);
    return `import ${variableName} from './${imageName}';`;
  }).join('\n');
  
  // Generate export statements for each image
  const exportStatements2 = allImages.map((imageName, index) => {
    const variableName = camelCaseName(imageName, index);
    return `  ${variableName},`;
  }).join('\n');
  
  const indexContent = `${importStatements}

// Export all images
const images = {
${exportStatements2}
};

export default images;

`;

  assetsFolder.file('index.ts', indexContent);
  
  // Create a React-friendly hooks file for the global script
  if (globalScript.trim()) {
    // Create the hooks directory
    const hooksFolder = srcFolder.folder('hooks')!;
    
    // Create the useGlobalScript.ts file
    hooksFolder.file('useGlobalScript.ts', `import { useEffect } from 'react';

/**
 * Custom hook to safely execute global JavaScript in a React-friendly way
 * This ensures scripts run only after component mounting and cleanup properly on unmount
 */
export const useGlobalScript = () => {
  useEffect(() => {
    // Safe wrapper for global script - runs after component mounts
    const runScript = () => {
      try {
${globalScript.split('\n').map(line => `        ${line}`).join('\n')}
      } catch (error) {
        console.error("Error executing global script:", error);
      }
    };

    // Execute the script
    runScript();

    // Return cleanup function if needed
    return () => {
      // Add any cleanup code here if the script creates resources that need to be released
      // For example, removing event listeners or timers that were created
    };
  }, []); // Empty dependency array ensures the effect runs only once after mount
};
`);

    // Create index.ts barrel file for hooks
    hooksFolder.file('index.ts', `export { useGlobalScript } from './useGlobalScript';
`);
  }
  
  // Create App.tsx with proper indentation and include global script via hook if provided
  const useGlobalScriptImport = globalScript.trim() ? `import { useGlobalScript } from './hooks';\n` : '';
  const useGlobalScriptHook = globalScript.trim() ? `  // Use the global script hook to safely execute JS with React
  useGlobalScript();\n` : '';
  
  srcFolder.file('App.tsx', `import { ${sectionComponents.join(', ')} } from './sections';
${useGlobalScriptImport}
const App = () => {
${useGlobalScriptHook}
  return (
    <main className="min-h-screen">
${sectionComponents.map(name => `      <${name} />`).join('\n')}
    </main>
  );
}

export default App;
`);

  // Create main.tsx
  srcFolder.file('main.tsx', `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`);

  // Create index.css with theme variables for background images
  srcFolder.file('index.css', `@import "tailwindcss";

${
  // @ts-expect-error - accessing custom property added to function object
  processHtml.bgImageVariables && processHtml.bgImageVariables.length > 0 
  ? `@theme {
${  // @ts-expect-error - accessing custom property for template interpolation
  processHtml.bgImageVariables.map(({varName, filename}) => 
    `  --${varName}: url('./assets/${filename}');`
  ).join('\n')
}
}
` : ''
}${globalStyles}
`);

  // Create vite-env.d.ts
  srcFolder.file('vite-env.d.ts', `/// <reference types="vite/client" />
`);

  // Generate and return the ZIP file
  return await zip.generateAsync({ type: 'blob' });
};

// Helper function to generate camelCase names for imported images
const camelCaseName = (filename: string, index: number): string => {
  // Remove file extension
  const baseName = filename.substring(0, filename.lastIndexOf('.')) || filename;
  
  // Convert to camelCase
  const camelCased = baseName
    .replace(/[^a-zA-Z0-9]/g, ' ') // Replace non-alphanumeric with spaces
    .split(' ')
    .map((word, i) => i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
  
  // Add index to avoid duplicate variable names
  return `${camelCased}Image${index > 0 ? index + 1 : ''}`;
};

// Helper function to convert HTML to a React component with placeholders
export const htmlToReactComponentWithPlaceholders = (sectionName: string, html: string): string => {
  const componentName = sectionName
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

  // Handle HTML comments - ensure they're preserved in JSX format
  let processedHtml = preserveHtmlComments(html);
  
  // Process placeholders for React images
  // Convert src="__ASSET_PLACEHOLDER__filename__" to src={placeholder_filename}
  processedHtml = processedHtml.replace(/src="__ASSET_PLACEHOLDER__(.*?)__"/g, 'src={placeholder_$1}');
  
  // Remove any bg-[url] classes that might have been missed in earlier processing
  // These should already be replaced with bg-varname classes, but just in case
  processedHtml = processedHtml.replace(/bg-\[url\([^)]+\)\]/g, 'bg-image-placeholder');
  
  // Convert common HTML attributes to React attributes
  processedHtml = processedHtml
    .replace(/class=/g, 'className=')
    .replace(/for=/g, 'htmlFor=')
    .replace(/tabindex=/g, 'tabIndex=')
    .replace(/maxlength=/g, 'maxLength=')
    .replace(/readonly=/g, 'readOnly=')
    .replace(/autocomplete=/g, 'autoComplete=')
    .replace(/crossorigin=/g, 'crossOrigin=')
    .replace(/onclick=/g, 'onClick=')
    .replace(/onchange=/g, 'onChange=')
    .replace(/onsubmit=/g, 'onSubmit=')
    .replace(/onmouseover=/g, 'onMouseOver=')
    .replace(/onmouseout=/g, 'onMouseOut=')
    .replace(/onkeydown=/g, 'onKeyDown=')
    .replace(/onkeyup=/g, 'onKeyUp=')
    .replace(/onkeypress=/g, 'onKeyPress=')
    .replace(/onfocus=/g, 'onFocus=')
    .replace(/onblur=/g, 'onBlur=');
  
  // Convert style attributes to React style objects
  processedHtml = convertStyleAttributes(processedHtml);
  
  // Fix self-closing tags for React/JSX compatibility
  // List of common self-closing HTML tags that need fixing
  const selfClosingTags = ['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'area', 'base', 'col', 'embed', 'param', 'track', 'wbr'];
  
  selfClosingTags.forEach(tag => {
    // Match unopened/unclosed tags like <tag> or <tag attr="value">
    const regex = new RegExp(`<${tag}([^>]*)(?<!/)>(?!.*?</${tag}>)`, 'g');
    processedHtml = processedHtml.replace(regex, `<${tag}$1 />`);
  });
  
  // Ensure proper indentation in the component's JSX
  const indentedJSX = processedHtml
    .split('\n')
    .map(line => `      ${line}`)
    .join('\n');
  
  return `const ${componentName} = () => {
  return (
    <>
${indentedJSX}
    </>
  );
};

export default ${componentName};
`;
};