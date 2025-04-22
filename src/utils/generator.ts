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
      
      // Clean each section's HTML separately
      console.log(design.html);
      const cleanedSectionHTML = cleanHTMLForExport(design.html);
      
      // Ensure proper indentation of section content by adding 4 spaces to each line
      const indentedSectionHTML = cleanedSectionHTML
        .split('\n')
        .map(line => `    ${line}`)
        .join('\n');
      
      // Create a wrapper for each section
      return `
  <!-- ${section.name} Section -->
${indentedSectionHTML}
`;
    })
    .filter(html => html !== '') // Remove empty sections
    .join('\n');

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
  
  // Generate clean HTML without inline styles and scripts
  const sectionsHTML = activeSections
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

  // Create public folder with vite.svg
  const publicFolder = rootFolder.folder('public')!;
  publicFolder.file('vite.svg', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true" role="img" class="iconify iconify--logos" width="31.88" height="32" preserveAspectRatio="xMidYMid meet" viewBox="0 0 256 257"><defs><linearGradient id="IconifyId1813088fe1fbc01fb466" x1="-.828%" x2="57.636%" y1="7.652%" y2="78.411%"><stop offset="0%" stop-color="#41D1FF"></stop><stop offset="100%" stop-color="#BD34FE"></stop></linearGradient><linearGradient id="IconifyId1813088fe1fbc01fb467" x1="43.376%" x2="50.316%" y1="2.242%" y2="89.03%"><stop offset="0%" stop-color="#FFEA83"></stop><stop offset="8.333%" stop-color="#FFDD35"></stop><stop offset="100%" stop-color="#FFA800"></stop></linearGradient></defs><path fill="url(#IconifyId1813088fe1fbc01fb466)" d="M255.153 37.938L134.897 252.976c-2.483 4.44-8.862 4.466-11.382.048L.875 37.958c-2.746-4.814 1.371-10.646 6.827-9.67l120.385 21.517a6.537 6.537 0 0 0 2.322-.004l117.867-21.483c5.438-.991 9.574 4.796 6.877 9.62Z"></path><path fill="url(#IconifyId1813088fe1fbc01fb467)" d="M185.432.063L96.44 17.501a3.268 3.268 0 0 0-2.634 3.014l-5.474 92.456a3.268 3.268 0 0 0 3.997 3.378l24.777-5.718c2.318-.535 4.413 1.507 3.936 3.838l-7.361 36.047c-.495 2.426 1.782 4.5 4.151 3.78l15.304-4.649c2.372-.72 4.652 1.36 4.15 3.788l-11.698 56.621c-.732 3.542 3.979 5.473 5.943 2.437l1.313-2.028l72.516-144.72c1.215-2.423-.88-5.186-3.54-4.672l-25.505 4.922c-2.396.462-4.435-1.77-3.759-4.114l16.646-57.705c.677-2.35-1.37-4.583-3.769-4.113Z"></path></svg>`);

  // Create src folder with assets, sections, and other files
  const srcFolder = rootFolder.folder('src')!;
  
  // Create empty assets directory
  srcFolder.folder('assets')!;
  
  // Create sections folder with components
  const sectionsFolder = srcFolder.folder('sections')!;
  
  // Generate React components for each section
  const sectionComponents: string[] = [];
  
  activeSections
    .filter(section => canvasDesigns[section.name])
    .forEach(section => {
      const design = canvasDesigns[section.name];
      if (!design) return;
      
      const componentName = section.name
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join('');
      
      sectionComponents.push(componentName);
      
      // Create React component file for this section
      const componentContent = htmlToReactComponent(section.name, design.html);
      sectionsFolder.file(`${componentName}.tsx`, componentContent);
    });
  
  const exportStatements = sectionComponents
    .map(name => `export { default as ${name} } from './${name}';`)
    .join('\n');
  sectionsFolder.file('index.ts', exportStatements);
  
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

  // Create index.css
  srcFolder.file('index.css', `@import "tailwindcss";
${globalStyles}
`);

  // Create vite-env.d.ts
  srcFolder.file('vite-env.d.ts', `/// <reference types="vite/client" />
`);

  // Generate and return the ZIP file
  return await zip.generateAsync({ type: 'blob' });
};