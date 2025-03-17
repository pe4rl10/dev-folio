export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: Date;
} 

export interface Section {
  id: number;
  name: string;
  active: boolean;
  order: number;
  docId?: string; // Firebase document ID (optional, for internal use)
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
}

export interface CanvasData {
  userId: string;
  sections: {
    [sectionName: string]: StoredDesign | null;
  };
}

export interface StoredTemplateDesign {
  id: number;
  docId?: string;  // Make docId optional since it might not always be available
  name: string;
  active: boolean;
  pageSection: {
    id: number;
    name: string;
    active: boolean;
    order: number;
  };
}

export interface Template {
  id: string;
  name: string;
  canvasDesigns: { [key: string]: StoredTemplateDesign | null };
  createdAt: Date;
  userId: string;
}