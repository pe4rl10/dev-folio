import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { uploadUserImage } from './supabase';

export interface UploadedImage {
  id: string;
  src: string;
  name: string;
  uploadedAt: Date;
}

export const getUserImages = async (userId: string): Promise<UploadedImage[]> => {
  try {
    const userImagesRef = doc(db, 'uploadedImages', userId);
    const userImagesDoc = await getDoc(userImagesRef);
    
    if (userImagesDoc.exists()) {
      return userImagesDoc.data().images || [];
    }
    return [];
  } catch (error) {
    console.error('Error fetching user images:', error);
    return [];
  }
};

export const uploadImage = async (userId: string, file: File): Promise<UploadedImage | null> => {
  try {
    // Upload to Supabase
    const imageUrl = await uploadUserImage(file);
    if (!imageUrl) {
      throw new Error('Failed to upload image to storage');
    }

    // Create image object
    const newImage: UploadedImage = {
      id: `${Date.now()}`,
      src: imageUrl,
      name: file.name,
      uploadedAt: new Date()
    };

    // Update Firestore
    const userImagesRef = doc(db, 'uploadedImages', userId);
    const userImagesDoc = await getDoc(userImagesRef);

    if (userImagesDoc.exists()) {
      // Update existing document
      await updateDoc(userImagesRef, {
        images: [...(userImagesDoc.data().images || []), newImage]
      });
    } else {
      // Create new document
      await setDoc(userImagesRef, {
        images: [newImage]
      });
    }

    return newImage;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
}; 