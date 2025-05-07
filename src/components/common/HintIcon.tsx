import React, { ReactNode } from 'react';
import { MdLightbulbOutline } from 'react-icons/md';
import Tooltip from './Tooltip';

interface HintIconProps {
  content: ReactNode;
  direction?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
  iconSize?: number;
  isToolbarHint?: boolean;
}

const HintIcon: React.FC<HintIconProps> = ({ 
  content, 
  direction = 'top', 
  className = '',
  iconSize = 18,
  isToolbarHint = false
}) => {
  return (
    <Tooltip 
      content={content} 
      direction={direction} 
      isHint={true}
      isToolbarHint={isToolbarHint}
      className={`inline-flex cursor-help transition-all duration-200 hover:scale-110 z-10 ${className}`}
    >
      <div className="bg-amber-200/90 dark:bg-amber-400/30 text-amber-600 dark:text-yellow-400 p-1.5 rounded-full flex items-center justify-center">
        <MdLightbulbOutline size={iconSize} />
      </div>
    </Tooltip>
  );
};

export default HintIcon; 