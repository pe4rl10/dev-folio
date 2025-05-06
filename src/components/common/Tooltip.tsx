import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

export type TooltipDirection = 'top' | 'right' | 'bottom' | 'left';

interface TooltipProps {
  children: React.ReactNode;
  content: string | React.ReactNode;
  direction?: TooltipDirection;
  className?: string;
  isActive?: boolean;
  isHint?: boolean;
  isToolbarHint?: boolean;
}

const Tooltip = ({
  children,
  content,
  direction = 'top',
  className = '',
  isActive = false,
  isHint = false,
  isToolbarHint = false,
}: TooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  // Handle initial rendering delay
  useEffect(() => {
    if (isVisible && !isRendered) {
      // Small delay to ensure tooltip is in the DOM before any calculations
      const timer = setTimeout(() => {
        setIsRendered(true);
      }, 50);
      return () => clearTimeout(timer);
    }
    if (!isVisible) {
      setIsRendered(false);
    }
  }, [isVisible]);

  // Hide tooltip when isActive changes to true
  useEffect(() => {
    if (isActive) {
      setIsVisible(false);
    }
  }, [isActive]);

  // Update position when tooltip becomes visible
  useEffect(() => {
    if (isVisible && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      
      let top = 0;
      let left = 0;

      switch (direction) {
        case 'top':
          top = triggerRect.top - tooltipRect.height - 8;
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'right':
          if (isToolbarHint) {
            top = triggerRect.top;
          } else {
            top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
          }
          left = triggerRect.right + 8;
          break;
        case 'bottom':
          top = triggerRect.bottom + 8;
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'left':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.left - tooltipRect.width - 8;
          break;
      }

      setPosition({ top, left });
    }
  }, [isVisible, direction]);

  // Animation variants
  const variants = {
    hidden: (direction: TooltipDirection) => {
      switch (direction) {
        case 'top':
          return { opacity: 0, y: 10 };
        case 'right':
          return { opacity: 0, x: -10 };
        case 'bottom':
          return { opacity: 0, y: -10 };
        case 'left':
          return { opacity: 0, x: 10 };
        default:
          return { opacity: 0 };
      }
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    }
  };

  const handleMouseEnter = () => {
    if (isActive) return; // Don't show tooltip if button is active
    setIsVisible(true);
  };

  const handleMouseLeave = () => {
    setIsVisible(false);
  };

  return (
    <div  
      className={`inline-block relative ${className}`}
      onMouseEnter={handleMouseEnter}
      onClick={!isHint ? handleMouseLeave : undefined}
      onMouseLeave={handleMouseLeave}
      ref={triggerRef}
    >
      {children}
      
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {isVisible && content && !isActive && (
            <motion.div
              ref={tooltipRef}
              className="fixed z-[99999] pointer-events-none"
              style={{
                top: `${position.top}px`,
                left: `${position.left}px`,
                width: 'max-content',
                maxWidth: isHint ? '350px' : '205px',
              }}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={variants}
              custom={direction}
            >
              {isHint ? (
                <div className='bg-white dark:bg-gray-800/95 rounded-lg shadow-xl'>
                  {content}
                </div>
              ) : (
                <div className={`bg-gray-900 text-white text-xs ${isHint ? '' : 'py-2 px-3.5'} rounded-md shadow-xl border border-gray-700 ${isHint ? 'max-h-[400px] overflow-y-auto' : ''}`}>
                  {content}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default Tooltip; 