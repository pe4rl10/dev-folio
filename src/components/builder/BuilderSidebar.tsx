import { Section, Design } from "../../types";
import { PermanentSidebar, DesignsSidebar, ImagesSidebar } from "./sidebars";

interface DesignSidebarProps {
  activeSections: Section[];
  sidebarOpen: boolean;
  imagesSidebarOpen: boolean;
  getDesignsBySectionId: (sectionId: number) => Design[];
  onToggleSidebar: () => void;
  onToggleImagesSidebar: () => void;
  isMobile: boolean;
}

const BuilderSidebar = ({
  activeSections,
  sidebarOpen,
  imagesSidebarOpen,
  getDesignsBySectionId,
  onToggleSidebar,
  onToggleImagesSidebar,
  isMobile,
}: DesignSidebarProps) => {
  return (
    <div
      className={`
        ${
          isMobile
            ? "fixed bottom-0 left-0 right-0 flex flex-col-reverse"
            : "fixed left-0 top-14 bottom-0 flex"
        }
        transition-all duration-300
      `}
      style={{ zIndex: 50 }}
    >
      {/* main permanent sidebar */}
      <PermanentSidebar
        sidebarOpen={sidebarOpen}
        imagesSidebarOpen={imagesSidebarOpen}
        onToggleSidebar={onToggleSidebar}
        onToggleImagesSidebar={onToggleImagesSidebar}
        isMobile={isMobile}
      />

      {/* expandable sidebars */}
      <ImagesSidebar
        isOpen={imagesSidebarOpen}
        onClose={onToggleImagesSidebar}
        isMobile={isMobile}
      />

      <DesignsSidebar
        isOpen={sidebarOpen}
        onClose={onToggleSidebar}
        isMobile={isMobile}
        activeSections={activeSections}
        getDesignsBySectionId={getDesignsBySectionId}
      />
    </div>
  );
};

export default BuilderSidebar;
