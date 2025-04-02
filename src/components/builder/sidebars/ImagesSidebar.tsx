import { useState, useRef, useEffect, useCallback } from "react";
import { RxCross1 } from "react-icons/rx";
import { useAuth } from "../../../context";
import {
  getUserImages,
  uploadImage,
  UploadedImage,
} from "../../../services/uploadedImages";

interface ImagesSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
}

const ImagesSidebar = ({ isOpen, onClose, isMobile }: ImagesSidebarProps) => {
  const { currentUser: user } = useAuth();
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadUserImages = useCallback(async () => {
    if (user) {
      const images = await getUserImages(user.id);
      setUploadedImages(images);
    }
  }, [user]);

  useEffect(() => {
    if (user && isOpen) {
      loadUserImages();
    }
  }, [user, isOpen, loadUserImages]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setIsUploading(true);
    try {
      const newImage = await uploadImage(user.id, file);
      if (newImage) {
        setUploadedImages((prev) => [...prev, newImage]);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle native drag start
  const handleDragStart = (event: React.DragEvent<HTMLImageElement>, image: UploadedImage) => {
    // Set the drag image (optional, uses the default otherwise)
    if (event.dataTransfer && event.target instanceof HTMLImageElement) {
      // Create a clone of the image for drag ghost
      const img = event.target;
      event.dataTransfer.setDragImage(img, 10, 10);
      
      // Set the data to be transferred
      event.dataTransfer.setData('text/plain', image.src);
      event.dataTransfer.effectAllowed = 'copyMove';
      
      // Add a class to the element being dragged
      event.currentTarget.classList.add('dragging');
    }
  };

  // Handle drag end
  const handleDragEnd = (event: React.DragEvent<HTMLImageElement>) => {
    event.currentTarget.classList.remove('dragging');
  };

  return (
    <div
      className={`
        bg-gray-100 dark:bg-gray-800 shadow-lg z-40 transform transition-transform duration-300 ease-in-out
        ${
          isMobile
            ? `fixed bottom-16 w-full h-[35vh] shadow-black shadow-sidebar pb-20 ${
                isOpen ? "translate-y-0" : "translate-y-full"
              }`
            : `fixed left-16 w-100 h-screen ${
                isOpen ? "translate-x-0" : "-translate-x-full"
              }`
        }
      `}
    >
      <div className="h-full">
        <div className="sticky top-0 bg-gray-100 dark:bg-gray-800 flex items-center justify-between px-4 py-3 shadow-3xl rounded-sm">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            Uploaded Images
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
            aria-label="Close sidebar"
          >
            <RxCross1 size={20} />
          </button>
        </div>
        <div className="h-full overflow-y-auto pt-3 p-2">
          <div className="mb-4">
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileUpload}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full py-2 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
            >
              {isUploading ? "Uploading..." : "Upload Image"}
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            {uploadedImages.map((image) => (
              <div
                key={image.id}
                className="image-item bg-checkered"
              >
                <img
                  src={image.src}
                  alt={image.name}
                  className="rounded-md"
                  draggable="true"
                  onDragStart={(e) => handleDragStart(e, image)}
                  onDragEnd={handleDragEnd}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImagesSidebar;
