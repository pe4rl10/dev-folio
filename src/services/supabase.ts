import { createClient } from '@supabase/supabase-js';
import { Buckets } from './buckets';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export const uploadTemplateImage = async (file: File): Promise<string | null> => {
  try {
    const fileName = `${file.name}_${Date.now()}`;
    
    const { data, error } = await supabase.storage
      .from(Buckets.TEMPLATE_BUCKET)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });
    if (error) {
      console.error('Error uploading image:', error.message);
      return null;
    }
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from(Buckets.TEMPLATE_BUCKET)
      .getPublicUrl(data.path);
    
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error in upload function:', error);
    return null;
  }
}; 

export const uploadCanvasImage = async (dataUrl: string, fileName: string) => {
    // Convert Base64 to Blob
    const blob = await (await fetch(dataUrl)).blob();

    // Create File from Blob
    const file = new File([blob], `${fileName}_${Date.now()}.png`, { type: 'image/png' });

    // Upload to Supabase
    const imageUrl = await uploadTemplateImage(file);

    if (imageUrl) {
      return imageUrl;
    } else {
        console.error('Failed to upload image');
        throw new Error('Upload failed');
    }
};

export const uploadUserImage = async (file: File): Promise<string | null> => {
  try {
    const fileName = `${file.name}_${Date.now()}`;
    
    const { data, error } = await supabase.storage
      .from(Buckets.UPLOADED_IMAGES_BUCKET)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });
    if (error) {
      console.error('Error uploading image:', error.message);
      return null;
    }
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from(Buckets.UPLOADED_IMAGES_BUCKET)
      .getPublicUrl(data.path);
    
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error in upload function:', error);
    return null;
  }
};

export const deleteUserImage = async (imageUrl: string): Promise<boolean> => {
  try {
    // Extract the file path from the URL
    const urlParts = imageUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    
    // Delete the file from storage
    const { error } = await supabase.storage
      .from(Buckets.UPLOADED_IMAGES_BUCKET)
      .remove([decodeURIComponent(fileName)]);

    if (error) {
      console.error('Error deleting image:', error.message);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in delete function:', error);
    return false;
  }
};

export const deleteTemplateImage = async (imageUrl: string): Promise<boolean> => {
  try {
    if (!imageUrl) {
      console.error('No image URL provided for deletion');
      return false;
    }
    
    console.log('Attempting to delete template image:', imageUrl);
    
    // Extract the file path from the URL
    const urlParts = imageUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    
    console.log('Extracted filename:', fileName);
    
    if (!fileName) {
      console.error('Could not extract filename from URL:', imageUrl);
      return false;
    }
    
    // Delete the file from storage
    const { error, data } = await supabase.storage
      .from(Buckets.TEMPLATE_BUCKET)
      .remove([decodeURIComponent(fileName)]);

    if (error) {
      console.error('Error deleting template image:', error.message);
      return false;
    }
    
    console.log('Template image deleted successfully, response:', data);
    return true;
  } catch (error) {
    console.error('Error in delete template image function:', error);
    return false;
  }
};