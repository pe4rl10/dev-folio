import { Section, CanvasDesigns } from "../../types";
import { DesignsSidebar, HintsSidebar, ImagesSidebar, PermanentSidebar, ScriptSidebar, StyleSidebar } from "./sidebars";
import { DesignCanvasRef } from "./DesignCanvas";
import { RefObject } from "react";

interface DesignSidebarProps {
  activeSections: Section[];
  modifiedActiveSections: Section[];
  setModifiedActiveSections: (sections: Section[]) => void;
  sidebarOpen: boolean;
  imagesSidebarOpen: boolean;
  scriptSidebarOpen: boolean;
  styleSidebarOpen: boolean;
  hintsSidebarOpen: boolean;
  globalScript: string;
  globalStyles: string;
  hasSectionsOrderChanged: boolean;
  setHasSectionsOrderChanged: (hasSectionsOrderChanged: boolean) => void;
  saveDesigns: (showToast?: boolean) => void;
  onToggleSidebar: () => void;
  onToggleImagesSidebar: () => void;
  onToggleScriptSidebar: () => void;
  onToggleStyleSidebar: () => void;
  onToggleHintsSidebar: () => void;
  onGlobalScriptChange: (script: string) => void;
  onGlobalStylesChange: (styles: string) => void;
  isMobile: boolean;
  canvasRef?: RefObject<DesignCanvasRef | null>;
  canvasDesigns: CanvasDesigns;
  setCanvasDesigns: (canvasDesigns: CanvasDesigns) => void;
}

const BuilderSidebar = ({
  activeSections,
  modifiedActiveSections,
  setModifiedActiveSections,
  sidebarOpen,
  imagesSidebarOpen,
  scriptSidebarOpen,
  styleSidebarOpen,
  hintsSidebarOpen,
  globalScript,
  globalStyles,
  hasSectionsOrderChanged,
  setHasSectionsOrderChanged,
  saveDesigns,
  onToggleSidebar,
  onToggleImagesSidebar,
  onToggleScriptSidebar,
  onToggleStyleSidebar,
  onToggleHintsSidebar,
  onGlobalScriptChange,
  onGlobalStylesChange,
  isMobile,
  canvasRef,
  canvasDesigns,
  setCanvasDesigns,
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
        modifiedActiveSections={modifiedActiveSections}
        setModifiedActiveSections={setModifiedActiveSections}
        canvasRef={canvasRef}
        hasSectionsOrderChanged={hasSectionsOrderChanged}
        setHasSectionsOrderChanged={setHasSectionsOrderChanged}
        saveDesigns={saveDesigns}
        canvasDesigns={canvasDesigns}
        setCanvasDesigns={setCanvasDesigns}
      />
    </div>
  );
};

export default BuilderSidebar;
