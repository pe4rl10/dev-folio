import { Hint } from "../types";
import { FiMousePointer, FiSave, FiSidebar, FiSmartphone, FiDownload } from "react-icons/fi";

// Define all hints with their content and keywords
export const hints: Hint[] = [
  {
    id: "canvas-right-click",
    title: "Canvas Formatting",
    content: (
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-2.5 rounded-b-lg shadow-sm border border-blue-100 dark:border-blue-900">
        <div className="flex flex-col">
          <div className="mb-2 flex items-center">
            <FiMousePointer className="h-4 w-4 text-blue-600 dark:text-blue-300 mr-1.5 flex-shrink-0" />
            <span className="font-medium text-blue-700 dark:text-blue-300 text-sm">Interaction Tips</span>
          </div>
          <ul className="space-y-2 text-xs">
            <li className="text-gray-700 dark:text-gray-300 leading-snug">
              <span className="font-semibold text-blue-700 dark:text-blue-300">Right-click</span> on any section/div for formatting an block level tags.
            </li>
            <li className="text-gray-700 dark:text-gray-300 leading-snug">
              <span className="font-semibold text-blue-700 dark:text-blue-300">Click</span> on text elements for editing and formatting.
            </li>
            <li className="text-gray-700 dark:text-gray-300 leading-snug">
              <span className="font-semibold text-blue-700 dark:text-blue-300">Click</span> on edit button for editing HTML of any section.
            </li>
          </ul>
        </div>
      </div>
    ),
    keywords: [
      "canvas",
      "right-click",
      "format",
      "text",
      "edit",
      "navigation",
      "sections",
      "divs",
    ],
  },
  {
    id: "saving-work",
    title: "Saving Your Work",
    content: (
      <div className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950/30 dark:to-teal-950/30 p-2.5 rounded-b-lg shadow-sm border border-green-100 dark:border-green-900">
        <div className="flex flex-col">
          <div className="mb-2 flex items-center">
            <FiSave className="h-4 w-4 text-green-600 dark:text-green-300 mr-1.5 flex-shrink-0" />
            <span className="font-medium text-green-700 dark:text-green-300 text-sm">Save Options</span>
          </div>
          <ul className="space-y-2 text-xs">
            <li className="text-gray-700 dark:text-gray-300 leading-snug">
              <span className="font-semibold text-green-700 dark:text-green-300">Save</span> button saves portfolio as draft only.
            </li>
            <li className="text-gray-700 dark:text-gray-300 leading-snug">
              Use <span className="font-semibold text-green-700 dark:text-green-300">Preview Portfolio</span> button then <span className="font-semibold text-green-700 dark:text-green-300 text-nowrap">Save as Template</span> button for saving and creating new templates.
            </li>
          </ul>
        </div>
      </div>
    ),
    keywords: ["save", "draft", "template", "preview", "portfolio", "design"],
  },
  {
    id: "sidebar-tools",
    title: "Sidebar Tools",
    content: (
      <div className="bg-gradient-to-r from-purple-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/30 p-2.5 rounded-b-lg shadow-sm border border-purple-100 dark:border-purple-900">
        <div className="flex flex-col">
          <div className="mb-2 flex items-center">
            <FiSidebar className="h-4 w-4 text-purple-600 dark:text-purple-300 mr-1.5 flex-shrink-0" />
            <span className="font-medium text-purple-700 dark:text-purple-300 text-sm">Available Tools</span>
          </div>
          <ul className="space-y-1.5 text-xs">
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <div>
                <span className="font-semibold text-purple-700 dark:text-purple-300">Designs</span>
                <span className="text-gray-700 dark:text-gray-300 block"> - Drag and drop designs</span>
              </div>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <div>
                <span className="font-semibold text-purple-700 dark:text-purple-300">Images</span>
                <span className="text-gray-700 dark:text-gray-300 block"> - Manage portfolio images and drag and drop them to use in canvas</span>
              </div>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <div>
                <span className="font-semibold text-purple-700 dark:text-purple-300">Script</span>
                <span className="text-gray-700 dark:text-gray-300 block"> - Add Global JavaScript functionality</span>
              </div>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-purple-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <div>
                <span className="font-semibold text-purple-700 dark:text-purple-300">Styles</span>
                <span className="text-gray-700 dark:text-gray-300 block"> - Add Global CSS styling</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    ),
    keywords: [
      "sidebar",
      "tools",
      "designs",
      "images",
      "script",
      "styles",
      "javascript",
      "css",
    ],
  },
  {
    id: "responsive-preview",
    title: "Responsive Preview",
    content: (
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 p-2.5 rounded-b-lg shadow-sm border border-amber-100 dark:border-amber-900">
        <div className="flex flex-col">
          <div className="mb-2 flex items-center">
            <FiSmartphone className="h-4 w-4 text-amber-600 dark:text-amber-300 mr-1.5 flex-shrink-0" />
            <span className="font-medium text-amber-700 dark:text-amber-300 text-sm">Device Testing</span>
          </div>
          <p className="text-gray-700 dark:text-gray-300 text-xs mb-2 leading-snug">
            Test your portfolio on different screen sizes:
          </p>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-800/50 text-amber-800 dark:text-amber-300 rounded text-xs">Mobile</span>
            <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-800/50 text-amber-800 dark:text-amber-300 rounded text-xs">Tablet</span>
            <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-800/50 text-amber-800 dark:text-amber-300 rounded text-xs">Desktop</span>
          </div>
        </div>
      </div>
    ),
    keywords: [
      "responsive",
      "preview",
      "mobile",
      "tablet",
      "desktop",
      "device",
    ],
  },
  {
    id: "export-options",
    title: "Export Options",
    content: (
      <div className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/30 p-2.5 rounded-b-lg shadow-sm border border-rose-100 dark:border-rose-900">
        <div className="flex flex-col">
          <div className="mb-2 flex items-center">
            <FiDownload className="h-4 w-4 text-rose-600 dark:text-rose-300 mr-1.5 flex-shrink-0" />
            <span className="font-medium text-rose-700 dark:text-rose-300 text-sm">Export Formats</span>
          </div>
          <ul className="space-y-1 text-xs">
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <span className="text-gray-700 dark:text-gray-300">Single HTML file</span>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <span className="text-gray-700 dark:text-gray-300">HTML, CSS, JS files as zip file</span>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <span className="text-gray-700 dark:text-gray-300">React v19 + Vite + TS project as zip file</span>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <span className="text-gray-700 dark:text-gray-300">Save as template</span>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5 mt-1 flex-shrink-0"></span>
              <span className="text-gray-700 dark:text-gray-300">Update existing template if needed</span>
            </li>
          </ul>
        </div>
      </div>
    ),
    keywords: ["export", "download", "html", "css", "js", "react", "template", "ts", "tsx", "typescript", "vite"],
  },
];
