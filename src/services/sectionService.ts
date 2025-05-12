import { 
  doc, 
  getDoc,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from './firebase';
import { Collections } from './collections';
import { Section } from '../types';
import { getAuth } from 'firebase/auth';
import { DEFAULT_SECTIONS } from '../constants';

// Helper to get the current user ID
export const getCurrentUserId = (): string => {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) throw new Error('No authenticated user found');
  return user.uid;
};

// Initialize sections for a new user during registration
// This should be called in the user registration flow
export const initializeUserSections = async (userId: string, sections: Omit<Section, 'id'>[]): Promise<void> => {
  try {
    const sectionRef = doc(db, Collections.SECTIONS_COLLECTION, userId);
    const sectionDoc = await getDoc(sectionRef);
    
    // Only initialize if the document doesn't exist
    if (!sectionDoc.exists()) {
      // Create default sections with IDs
      const defaultSections = sections.map((section, index) => ({
        ...section,
        id: index + 1
      }));
      
      // Create the user's section document with default sections
      await setDoc(sectionRef, { sections: defaultSections });
    }
  } catch (error) {
    console.error("Error initializing user sections:", error);
    throw error;
  }
};

export const updateUserSections = async (userId: string, sections: Omit<Section, 'id'>[]): Promise<void> => {
  try {
    const sectionRef = doc(db, Collections.SECTIONS_COLLECTION, userId);
    // Create default sections with IDs
    const defaultSections = sections.map((section, index) => ({
      ...section,
      id: index + 1
    }));
    
    // Create the user's section document with default sections
    await setDoc(sectionRef, { sections: defaultSections });
  } catch (error) {
    console.error("Error initializing user sections:", error);
    throw error;
  }
}

// Get user sections document - doesn't create if missing
const getUserSectionsDoc = async (userId: string): Promise<Section[]> => {
  const sectionRef = doc(db, Collections.SECTIONS_COLLECTION, userId);
  const sectionDoc = await getDoc(sectionRef);
  
  if (!sectionDoc.exists()) {
    return [];
  }
  
  return sectionDoc.data().sections || [];
};

// Create a new section
export const createSection = async (sectionData: Omit<Section, 'id'>): Promise<Section> => {
  try {
    // Validate section name
    if (!sectionData.name.trim()) {
      throw new Error('Section name is required');
    }
    
    // Check if name starts with capital letter
    if (!/^[A-Z]/.test(sectionData.name)) {
      throw new Error('Section name must start with a capital letter');
    }
    
    // Check if name contains spaces, special characters, or numbers
    if (/[\s\W\d]/.test(sectionData.name)) {
      throw new Error('Section name cannot contain spaces, special characters, or numbers');
    }
    
    const userId = getCurrentUserId();
    const sectionsRef = doc(db, Collections.SECTIONS_COLLECTION, userId);
    
    // Get existing sections
    const userSections = await getUserSectionsDoc(userId);
    
    // Check if order is unique
    const isDuplicateOrder = userSections.some((section: Section) => section.order === sectionData.order);
    if (isDuplicateOrder) {
      throw new Error('Section order must be unique');
    }
    
    // Find the next ID
    const nextId = userSections.length > 0 
      ? Math.max(...userSections.map((section: Section) => section.id)) + 1 
      : 1;
    
    const newSection: Section = {
      ...sectionData,
      id: nextId
    };
    
    // Add the new section to the array
    await updateDoc(sectionsRef, {
      sections: [...userSections, newSection]
    });
    
    return newSection;
  } catch (error) {
    console.error("Error creating section:", error);
    throw error;
  }
};

// Get all sections for the current user
export const getSections = async (): Promise<Section[]> => {
  try {
    const userId = getCurrentUserId();
    const sections = await getUserSectionsDoc(userId);
    
    // If no sections are found, it might be due to missing initialization
    // This is a fallback for existing users who haven't had sections initialized
    if (sections.length === 0) {
      const sectionRef = doc(db, Collections.SECTIONS_COLLECTION, userId);
      const sectionDoc = await getDoc(sectionRef);
      
      // Only initialize if the document doesn't exist
      if (!sectionDoc.exists()) {
        await initializeUserSections(userId, DEFAULT_SECTIONS);
        return await getUserSectionsDoc(userId);
      }
    }
    
    return sections;
  } catch (error) {
    console.error("Error getting sections:", error);
    throw error;
  }
};

// Update a section
export const updateSection = async (sectionId: number, sectionData: Partial<Omit<Section, 'id'>>): Promise<void> => {
  try {
    // Validate section name if provided
    if (sectionData.name !== undefined) {
      if (!sectionData.name.trim()) {
        throw new Error('Section name is required');
      }
      
      // Check if name starts with capital letter
      if (!/^[A-Z]/.test(sectionData.name)) {
        throw new Error('Section name must start with a capital letter');
      }
      
      // Check if name contains spaces, special characters, or numbers
      if (/[\s\W\d]/.test(sectionData.name)) {
        throw new Error('Section name cannot contain spaces, special characters, or numbers');
      }
    }
    
    const userId = getCurrentUserId();
    const sectionsRef = doc(db, Collections.SECTIONS_COLLECTION, userId);
    
    // Get existing sections
    const userSections = await getUserSectionsDoc(userId);
    
    // Check if order is unique if provided
    if (sectionData.order !== undefined) {
      const isDuplicateOrder = userSections
        .filter((section: Section) => section.id !== sectionId)
        .some((section: Section) => section.order === sectionData.order);
      
      if (isDuplicateOrder) {
        throw new Error('Section order must be unique');
      }
    }
    
    // Update the section in the array
    const updatedSections = userSections.map((section: Section) => 
      section.id === sectionId ? { ...section, ...sectionData } : section
    );
    
    await updateDoc(sectionsRef, { sections: updatedSections });
  } catch (error) {
    console.error("Error updating section:", error);
    throw error;
  }
};

// Delete a section
export const deleteSection = async (sectionId: number): Promise<void> => {
  try {
    const userId = getCurrentUserId();
    const sectionsRef = doc(db, Collections.SECTIONS_COLLECTION, userId);
    
    // Get existing sections
    const userSections = await getUserSectionsDoc(userId);
    
    // Remove the section from the array
    const updatedSections = userSections.filter((section: Section) => section.id !== sectionId);
    
    await updateDoc(sectionsRef, { sections: updatedSections });
  } catch (error) {
    console.error("Error deleting section:", error);
    throw error;
  }
};

// Update multiple sections at once (used for reordering)
export const updateSectionsOrder = async (updatedSections: Section[]): Promise<void> => {
  try {
    const userId = getCurrentUserId();
    const sectionsRef = doc(db, Collections.SECTIONS_COLLECTION, userId);
    
    // Get existing sections
    const userSections = await getUserSectionsDoc(userId);
    
    // Update only the order property of matching sections
    const finalSections = userSections.map((section: Section) => {
      const updatedSection = updatedSections.find(s => s.id === section.id);
      if (updatedSection) {
        return { ...section, order: updatedSection.order };
      }
      return section;
    });
    
    // Update the sections document
    await updateDoc(sectionsRef, { sections: finalSections });
  } catch (error) {
    console.error("Error updating sections order:", error);
    throw error;
  }
}; 