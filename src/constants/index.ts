import { ColorPalette, QuickAction, Section, SortOption } from "../types";

export * from './ReactNodeConstants';

// Tailwind v4 color palette
export const colorPalette : ColorPalette[] = [
    // Grayscale colors
    { name: 'slate', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'gray', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'zinc', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'neutral', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'stone', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    // Regular colors
    { name: 'red', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'orange', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'amber', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'yellow', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'lime', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'green', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'emerald', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'teal', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'cyan', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'sky', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'blue', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'indigo', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'violet', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'purple', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'fuchsia', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'pink', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
    { name: 'rose', values: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] },
];

// Quick action button configuration
export const quickActions: QuickAction[] = [
  {
    id: 'white',
    title: 'White color',
    className: 'bg-white border border-gray-200',
    icon: false,
    colorClass: 'white'
  },
  {
    id: 'black',
    title: 'Black color',
    className: 'bg-black',
    icon: false,
    colorClass: 'black'
  },
  {
    id: 'transparent',
    title: 'Transparent',
    className: 'bg-white border border-gray-300',
    icon: false,
    colorClass: 'transparent'
  },
  {
    id: 'remove',
    title: 'Remove color',
    className: 'bg-gray-200',
    icon: true,
    colorClass: 'none'
  }
];

// Available opacity options
export const opacityValues : number[] = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

// Border width options (in pixels)
export const MAX_BORDER_WIDTH: number = 12;
export const MIN_BORDER_WIDTH: number = 0;

// Default sections for new users
export const DEFAULT_SECTIONS: Omit<Section, 'id'>[] = [
  {
    name: "Navbar",
    active: true,
    order: 1,
  },
  {
    name: "Hero",
    active: true,
    order: 2,
  },
  {
    name: "About",
    active: true,
    order: 3,
  },
  {
    name: "Contact",
    active: true,
    order: 4,
  },
  {
    name: "Footer",
    active: true,
    order: 5,
  }
];

export const sortOptions: SortOption[] = [
  { id: "newest", label: "Newest First" },
  { id: "oldest", label: "Oldest First" },
  { id: "az", label: "A-Z" },
  { id: "za", label: "Z-A" },
];