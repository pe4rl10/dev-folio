import { motion } from "framer-motion";
import React, { useEffect, useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import { MdOutlineTipsAndUpdates } from "react-icons/md";
import { hints } from '../../../constants';
import { Hint } from '../../../types';
import { IoSearchOutline } from "react-icons/io5";

interface HintsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile?: boolean;
}

const HintsSidebar: React.FC<HintsSidebarProps> = ({ isOpen, onClose, isMobile = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredHints, setFilteredHints] = useState<Hint[]>([]);
    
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
  // Filter hints based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredHints(hints);
      return;
    }
    
    const lowerSearchTerm = searchTerm.toLowerCase();
    const filtered = hints.filter(hint => 
      hint.title.toLowerCase().includes(lowerSearchTerm) || 
      hint.keywords.some(keyword => keyword.toLowerCase().includes(lowerSearchTerm))
    );
    
    setFilteredHints(filtered);
  }, [searchTerm]);
  
  if (!isOpen) return null;

  return (
    <motion.div
      initial="closed"
      animate="open"
      exit="closed"
      variants={variants}
      transition={{ type: "tween", duration: 0.3 }}
      className={`
        ${isMobile 
          ? 'fixed bottom-0 left-0 right-0 h-[55vh] w-full rounded-t-xl pb-20' 
          : 'h-full w-84'
        } 
        bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 overflow-hidden shadow-xl flex flex-col
      `}
    >
      <div className='sticky top-0 z-10 bg-gray-100 dark:bg-gray-800 shadow-lg'>
        <div className="relative flex items-center justify-between px-4 pt-3 pb-2 rounded-sm">
          <div className="flex items-center space-x-2">
            <MdOutlineTipsAndUpdates className="text-indigo-600 dark:text-indigo-400" size={28} />
            <h2 className="text-xl font-montserrat font-bold text-gray-800 dark:text-white">
              Helpful Hints
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
            aria-label="Close sidebar"
          >
            <FiX size={22} />
          </button>
        </div>
        
        {/* Search input */}
        <div className="relative z-10 px-3 py-3 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-2 text-gray-500 dark:text-gray-400">
              <FiSearch size={16} />
            </span>
            <input
              type="text"
              placeholder="Search hints..."
              className="w-full pl-8 pr-2 py-2 rounded-md bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>
      
      {/* Hints content */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredHints.length > 0 ? (
          <div className="space-y-4">
            {filteredHints.map((hint) => (
              <section 
                key={hint.id} 
                className="bg-white dark:bg-gray-700 rounded-lg shadow-sm overflow-hidden"
              >
                <div className="p-2.5 border-b border-gray-100 dark:border-gray-600">
                  <h3 className="text-base font-medium text-gray-800 dark:text-white">{hint.title}</h3>
                </div>
                <div className="hint-content">
                  {hint.content}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <div className="p-4">
              <p className="text-gray-600 dark:text-gray-400 mb-3 text-sm">No hints found for "<span className="font-semibold">{searchTerm}</span>"</p>
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md transition-colors duration-200 text-sm cursor-pointer"
              >
                <IoSearchOutline className="inline-block mr-2 mb-1" />
                Clear search
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export { HintsSidebar };
