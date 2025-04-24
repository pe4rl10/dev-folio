import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { BiCopy } from "react-icons/bi";
import { BsThreeDots } from "react-icons/bs";
import { FaSearch, FaTrash } from "react-icons/fa";
import { FiDownload, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { useAuth } from "../../../context";
import {
  deleteImage,
  getUserImages,
  UploadedImage,
  uploadImage,
} from "../../../services/uploadedImages";
import { toastStyles } from "../../../styles";
import { ImagesLoading } from "../../common";
import { IoImageOutline } from "react-icons/io5";

interface ImagesSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
}

const ImagesSidebar = ({ isOpen, onClose, isMobile }: ImagesSidebarProps) => {
  const { currentUser: user } = useAuth();
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [filteredImages, setFilteredImages] = useState<UploadedImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const [loadingImages, setLoadingImages] = useState(true);
  const [searchImage, setSearchImage] = useState("");
  const buttonRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  // Animation variants for mobile vs desktop
  const variants = isMobile
    ? {
        open: { y: "0", opacity: 1 },
        closed: { y: "100%", opacity: 0 },
      }
    : {
        open: { x: "0", opacity: 1 },
        closed: { x: "-100%", opacity: 0 },
      };

  const loadUserImages = useCallback(async () => {
    if (user) {
      setLoadingImages(true);
      const images = await getUserImages(user.id);
      setUploadedImages(images);
      setTimeout(() => {
        setLoadingImages(false);
      }, 2000);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadUserImages();
    }
  }, [user, loadUserImages]);

  useEffect(() => {
    if (searchImage) {
      const filtered = uploadedImages.filter((image) =>
        image.name.toLowerCase().includes(searchImage.toLowerCase())
      );
      setFilteredImages(filtered);
    } else {
      setFilteredImages(uploadedImages);
    }
  }, [searchImage, uploadedImages]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size exceeds 5MB", toastStyles.error);
      return;
    }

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
  const handleDragStart = (
    event: React.DragEvent<HTMLImageElement>,
    image: UploadedImage
  ) => {
    setIsDragging(true);
    // Set the drag image (optional, uses the default otherwise)
    if (event.dataTransfer && event.target instanceof HTMLImageElement) {
      // Create a clone of the image for drag ghost
      const img = event.target;
      event.dataTransfer.setDragImage(img, 10, 10);

      // Set the data to be transferred
      event.dataTransfer.setData("text/plain", image.src);
      event.dataTransfer.effectAllowed = "copyMove";

      // Add a class to the element being dragged
      event.currentTarget.classList.add("dragging");
    }
  };

  // Handle drag end
  const handleDragEnd = (event: React.DragEvent<HTMLImageElement>) => {
    setIsDragging(false);
    event.currentTarget.classList.remove("dragging");
  };

  const handleDownloadImage = async (imageUrl: string, imageName: string) => {
    fetch(imageUrl)
      .then((response) => response.blob()) // Convert image URL to Blob
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = imageName || "downloaded-image.png"; // Set default name if `image.name` is undefined
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url); // Clean up the object URL
      })
      .catch((error) =>
        toast.error("Error downloading image:" + error, toastStyles.error)
      );
  };

  const handleDeleteImage = async (imageId: string, imageUrl: string) => {
    if (!user) return;

    setIsDeleting(imageId);
    try {
      const success = await deleteImage(user.id, imageId, imageUrl);
      if (success) {
        setUploadedImages((prev) => prev.filter((img) => img.id !== imageId));
      }
    } catch (error) {
      console.error("Error deleting image:", error);
    } finally {
      setIsDeleting(null);
    }
  };

  // Add click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (!isOpen) return null;

  return (
    <motion.div
      initial="closed"
      animate="open"
      exit="closed"
      variants={variants}
      transition={{ type: "tween", duration: 0.3 }}
      className={`
        ${
          isMobile
            ? "fixed bottom-20 w-full h-[35vh] left-0 right-0"
            : "h-full w-100"
        }
        bg-gray-100 dark:bg-gray-800 overflow-hidden shadow-xl z-40 flex flex-col
      `}
    >
      <div className="h-full">
        <div className="sticky top-0 bg-gray-100 dark:bg-gray-800 flex items-center justify-between px-4 py-3 shadow-3xl rounded-sm">
          <div className="flex items-center space-x-3">
            <IoImageOutline className="text-indigo-600 dark:text-indigo-400" size={28} />
            <h2 className="text-xl font-montserrat font-bold text-gray-800 dark:text-white">
              Uploaded Images 
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
            aria-label="Close sidebar"
          >
            <FiX size={24} />
          </button>
        </div>
        <div
          className={`h-full overflow-y-auto pt-3 p-2 ${
            loadingImages ? "" : "lg:pb-32"
          }`}
        >
          {uploadedImages.length !== 0 && !loadingImages && (
            <div className="group flex flex-row mb-4 font-proxima-nova focus-within:bg-gray-100 focus-within:ring-2 focus-within:ring-blue-500 border border-gray-300 focus-within:border-blue-300 dark:border-gray-600 dark:focus-within:bg-gray-700 focus-within:z-10 rounded-md shadow-md transition-all duration-200">
              <div className="flex flex-col justify-center items-center p-4 rounded-s-md group-focus-within:bg-gray-200 dark:group-focus-within:bg-gray-800 transition-all duration-200">
                <FaSearch />
              </div>
              <input
                type="text"
                placeholder="Search images by name..."
                value={searchImage}
                onChange={(e) => setSearchImage(e.target.value)}
                className="bg-white w-full px-3 py-2 rounded-y-md rounded-r-md focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-700 transition-all duration-200 text-gray-900 placeholder-gray-500 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400"
              />
            </div>
          )}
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
              className="w-full py-2 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 font-proxima-nova text-lg text-white rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
            >
              {isUploading ? "Uploading..." : "Upload Image"}
            </button>
          </div>

          {loadingImages ? (
            <ImagesLoading />
          ) : (
            <div className="flex flex-wrap gap-3">
              {filteredImages.map((image) => (
                <div
                  key={image.id}
                  className="group relative image-item bg-checkered rounded-md overflow-hidden will-change-transform"
                >
                  <img
                    src={image.src}
                    alt={image.name}
                    className="w-full h-full object-cover rounded-md"
                    draggable="true"
                    onDragStart={(e) => handleDragStart(e, image)}
                    onDragEnd={handleDragEnd}
                    onMouseLeave={() => setOpenMenuId(null)}
                  />
                  <button
                    ref={(el) => {
                      if (el) {
                        buttonRefs.current[image.id] = el;
                      }
                    }}
                    type="button"
                    className={`absolute top-2 right-2 px-1 -translate-y-[200%] group-hover:translate-y-0 rounded-md bg-white/80 backdrop-blur-sm shadow-lg 
                      hover:bg-white transition-all duration-200 cursor-pointer 
                      ${
                        isDragging ? "opacity-0" : "opacity-100"
                      } group-hover:opacity-100`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const button = buttonRefs.current[image.id];
                      if (button) {
                        const rect = button.getBoundingClientRect();
                        setMenuPosition({
                          top: rect.top - 70,
                          left: rect.right - 70, // 8px gap from the button
                        });
                      }
                      setOpenMenuId((prevId) =>
                        prevId === image.id ? null : image.id
                      );
                    }}
                  >
                    <BsThreeDots size={18} className="text-black" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {/* Menu Portal */}
          {openMenuId && (
            <div
              ref={menuRef}
              className="fixed bg-white dark:bg-gray-800 shadow-xl rounded-lg p-2 z-50 
                  min-w-[200px] border border-gray-200 dark:border-gray-700 animate-fade-in-fast"
              style={{
                top: `${
                  menuPosition.top + 300 < window.innerHeight
                    ? menuPosition.top + "px"
                    : "auto"
                }`,
                left: `${menuPosition.left}px`,
                bottom: `${
                  menuPosition.top + 300 > window.innerHeight ? "60px" : "auto"
                }`,
              }}
              onMouseLeave={() => setOpenMenuId(null)}
            >
              <div className="flex flex-col gap-1">
                <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-lg font-medium text-gray-700 dark:text-gray-200 truncate block">
                    {uploadedImages.find((img) => img.id === openMenuId)?.name}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-gray-100 
                        dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors duration-150"
                    onClick={() => {
                      const image = uploadedImages.find(
                        (img) => img.id === openMenuId
                      );
                      if (image) {
                        navigator.clipboard.writeText(image.src);
                        toast.success(
                          "Image URL copied to clipboard",
                          toastStyles.success
                        );
                        // You could add a toast notification here
                      }
                    }}
                  >
                    <BiCopy size={16} />
                    Copy URL
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-gray-100 
                        dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors duration-150"
                    onClick={() => {
                      const image = uploadedImages.find(
                        (img) => img.id === openMenuId
                      );
                      if (image) {
                        handleDownloadImage(image.src, image.name);
                      }
                    }}
                  >
                    <FiDownload size={16} />
                    Download
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-red-50 
                        dark:hover:bg-red-900/20 text-red-500 dark:text-red-400 transition-colors duration-150"
                    onClick={() => {
                      const image = uploadedImages.find(
                        (img) => img.id === openMenuId
                      );
                      if (image) {
                        handleDeleteImage(image.id, image.src);
                      }
                    }}
                    disabled={isDeleting === openMenuId}
                  >
                    <FaTrash size={16} />
                    {isDeleting === openMenuId ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ImagesSidebar;
