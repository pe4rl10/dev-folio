import { Section, Design } from "../../types";
import { PermanentSidebar, DesignsSidebar, ImagesSidebar, ScriptSidebar, StyleSidebar, HintsSidebar } from "./sidebars";

interface DesignSidebarProps {
  activeSections: Section[];
  sidebarOpen: boolean;
  imagesSidebarOpen: boolean;
  scriptSidebarOpen: boolean;
  styleSidebarOpen: boolean;
  hintsSidebarOpen: boolean;
  globalScript: string;
  globalStyles: string;
  getDesignsBySectionId: (sectionId: number) => Design[];
  onToggleSidebar: () => void;
  onToggleImagesSidebar: () => void;
  onToggleScriptSidebar: () => void;
  onToggleStyleSidebar: () => void;
  onToggleHintsSidebar: () => void;
  onGlobalScriptChange: (script: string) => void;
  onGlobalStylesChange: (styles: string) => void;
  isMobile: boolean;
}

const BuilderSidebar = ({
  activeSections,
  sidebarOpen,
  imagesSidebarOpen,
  scriptSidebarOpen,
  styleSidebarOpen,
  hintsSidebarOpen,
  globalScript,
  globalStyles,
  getDesignsBySectionId,
  onToggleSidebar,
  onToggleImagesSidebar,
  onToggleScriptSidebar,
  onToggleStyleSidebar,
  onToggleHintsSidebar,
  onGlobalScriptChange,
  onGlobalStylesChange,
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
        scriptSidebarOpen={scriptSidebarOpen}
        styleSidebarOpen={styleSidebarOpen}
        hintsSidebarOpen={hintsSidebarOpen}
        onToggleSidebar={onToggleSidebar}
        onToggleImagesSidebar={onToggleImagesSidebar}
        onToggleScriptSidebar={onToggleScriptSidebar}
        onToggleStyleSidebar={onToggleStyleSidebar}
        onToggleHintsSidebar={onToggleHintsSidebar}
        isMobile={isMobile}
      />

      {/* expandable sidebars */}
      <HintsSidebar
        isOpen={hintsSidebarOpen}
        onClose={onToggleHintsSidebar}
        isMobile={isMobile}
      />

      <StyleSidebar
        isOpen={styleSidebarOpen}
        onClose={onToggleStyleSidebar}
        globalStyles={globalStyles}
        onGlobalStylesChange={onGlobalStylesChange}
        isMobile={isMobile}
      />

      <ScriptSidebar
        isOpen={scriptSidebarOpen}
        onClose={onToggleScriptSidebar}
        globalScript={globalScript}
        onGlobalScriptChange={onGlobalScriptChange}
        isMobile={isMobile}
      />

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
