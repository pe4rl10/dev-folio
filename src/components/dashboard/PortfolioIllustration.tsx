import React from 'react';
import { motion } from 'framer-motion';

const PortfolioIllustration = () => {
  // Create an array of content items that will scroll
  const contentItems = [
    { id: 1, size: "w-3/4" },
    { id: 2, size: "w-1/2" },
    { id: 3, size: "w-full" },
    { id: 4, size: "w-2/3" },
    { id: 5, size: "w-4/5" },
    { id: 6, size: "w-1/2" },
  ];

  return (
    <div className="w-full lg:w-auto flex-shrink-0">
      <div className="relative w-64 h-64 mx-auto">
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div 
            className="w-40 h-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2"
            animate={{ y: [0, -5, 0] }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <div className="w-full h-4 bg-purple-400 dark:bg-purple-600 rounded mb-3"></div>
            
            {/* Scrolling content container */}
            <div className="overflow-hidden h-44">
              <motion.div
                animate={{ 
                  y: [0, -180, 0] 
                }}
                transition={{ 
                  duration: 15,
                  repeat: Infinity,
                  ease: "linear"
                }}
              >
                {/* Content that will scroll */}
                {contentItems.map((item) => (
                  <React.Fragment key={item.id}>
                    <div className={`${item.size} h-2 bg-gray-200 dark:bg-gray-600 rounded mb-2`}></div>
                    {item.id % 2 === 0 && (
                      <div className="w-full h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded mb-3"></div>
                    )}
                  </React.Fragment>
                ))}
                
                {/* Duplicate the first few items to create a seamless loop */}
                <div className="w-3/4 h-2 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                <div className="w-full h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded mb-3"></div>
                <div className="w-1/2 h-2 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioIllustration;