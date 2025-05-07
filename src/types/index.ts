export interface User {
  id: string;
  email: string;
  displayName?: string | null;
  photoURL?: string | null;
  createdAt: Date;
} 
export interface Section {
  id: number;
  name: string;
  active: boolean;
  order: number;
}

export interface Design {
  id: number;
  name: string;
  active: boolean;
  html: string;
  pageSection: Section;
  docId?: string; // Firebase document ID (optional, for internal use)
}

export interface CanvasDesigns {
  [key: string]: Design | null;
}

export interface StoredDesign {
  id: number;
  docId?: string;
  name: string;
  active: boolean;
  html: string;
}

export interface CanvasData {
  userId: string;
  sections: {
    [sectionName: string]: StoredDesign | null;
  };
  globalStyles?: string;
  globalScript?: string;
  updatedAt?: Date;
}

export interface StoredTemplateDesign {
  id: number;
  name: string;
  active: boolean;
  html: string;
  pageSection: {
    id: number;
    name: string;
    active: boolean;
    order: number;
  };
  docId?: string;
}

export interface Template {
  id: string;
  name: string;
  canvasDesigns: { [key: string]: StoredTemplateDesign | null };
  previewImageUrl?: string | null;
  createdAt: Date;
  userId: string;
  displayName: string | null;
  description?: string | null;
  globalStyles?: string;
  globalScript?: string;
}

export interface ColorPalette {
  name: string;
  values: string[];
}

export type QuickActionId = 'white' | 'black' | 'remove' | 'transparent';

export interface QuickAction {
  id: QuickActionId;
  title: string;
  className: string;
  icon: boolean;
  colorClass: string;
}


// Border direction types
export type BorderDirection = "all" | "x" | "y" | "t" | "b" | "l" | "r";

// Border radius types
export type BorderRadiusSize = "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full" | "custom";
export type BorderRadiusDirection = "all" | "t" | "r" | "b" | "l" | "tl" | "tr" | "br" | "bl";

// Text transform options
export type TextTransformOption =
  | "uppercase"
  | "lowercase"
  | "capitalize"
  | "normal-case";

// Text decoration options
export type TextDecorationOption = "underline" | "line-through" | "no-underline";

export type ThemeType = 'light' | 'dark';

export interface DesignEditorProps {
  name: string;
  setName: (name: string) => void;
  html: string;
  setHtml: (html: string) => void;
  sectionId: number | undefined;
  setSectionId: (sectionId: number | undefined) => void;
  active: boolean;
  setActive: (active: boolean) => void;
  sections: Section[];
  onSubmit: (e: React.FormEvent) => Promise<void>;
  isSubmitting: boolean;
  submitButtonText: string;
  onCancel: () => void;
  onBackToEditor: () => void;
  fieldErrors: {
    name: string;
    html: string;
    section: string;
  };
  showForm: boolean;
  setShowForm: (show: boolean) => void;
  isEdit?: boolean;
  isFromCanvas?: boolean;
}

export interface Hint {
  id: string;
  title: string;
  content: React.ReactNode;
  keywords: string[];
}

// Added type for RGBA color
export interface RGBAColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

// Define sort options
export type SortOption = {
  id: string;
  label: string;
};