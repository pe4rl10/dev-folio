import React, { useEffect, useRef, useState } from "react";
import {
  BsBorder,
  BsBorderBottom,
  BsBorderLeft,
  BsBorderRight,
  BsBorderTop,
} from "react-icons/bs";
import { FaBold, FaItalic, FaRemoveFormat, FaStrikethrough, FaUnderline } from "react-icons/fa";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { HiMinusSm, HiPlusSm } from "react-icons/hi";
import { IoMdColorFill } from "react-icons/io";
import { IoText } from "react-icons/io5";
import { MdOutlineFormatColorText } from "react-icons/md";
import { colorPalette, MAX_BORDER_WIDTH, MIN_BORDER_WIDTH, opacityValues, quickActions } from "../../constants";
import { useColorSelection } from "../../context";
import { BorderDirection, QuickActionId, TextDecorationOption, TextTransformOption } from "../../types";
import { getColorClass, getPreviewClass } from "../../utils";
import { Tooltip } from "../common";

interface EditableToolbarProps {
  onClose?: () => void;
}

const EditableToolbar = ({ onClose }: EditableToolbarProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const { selectElement, currentElement, currentColors, applyBorderWidth, handleDirectColorApply } = useColorSelection();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const originalElementRef = useRef<HTMLElement | null>(null);

  // Track expanded color palettes
  const [expandedPalette, setExpandedPalette] = useState<"text" | "bg" | "border" | null>(null);
  const [quickTypeDropdown, setQuickTypeDropdown] = useState<QuickActionId | null>(null);

  // Added state for opacity
  const [selectedOpacity, setSelectedOpacity] = useState<number>(100);

  // Border states
  const [borderWidth, setBorderWidth] = useState<number>(1);
  const [borderDirection, setBorderDirection] = useState<BorderDirection>("all");

  // Text formatting states
  const [isBold, setIsBold] = useState<boolean>(false);
  const [isItalic, setIsItalic] = useState<boolean>(false);
  const [textDecorationDropdown, setTextDecorationDropdown] = useState<boolean>(false);
  const [textDecoration, setTextDecoration] = useState<TextDecorationOption | null>(null);
  const [textTransformDropdown, setTextTransformDropdown] = useState<boolean>(false);
  const [textTransform, setTextTransform] = useState<TextTransformOption | null>(null);

  // Handle manual close
  const handleClose = () => {
    setIsVisible(false);
    setExpandedPalette(null);
    if (onClose) {
      onClose();
    }
  };

  // Monitor focus events on contenteditable elements
  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.hasAttribute("contenteditable") &&
        target.getAttribute("contenteditable") === "true"
      ) {
        setIsVisible(true);
        selectElement(target);
        // Store the original focused element
        originalElementRef.current = target;

        // Check for existing text formatting classes
        detectTextFormatting(target);
      }
    };

    const handleFocusOut = (e: FocusEvent) => {
      // Check if we're focusing another contenteditable element
      const relatedTarget = e.relatedTarget as HTMLElement;

      // Don't hide if clicking on the toolbar itself
      if (
        toolbarRef.current &&
        (toolbarRef.current.contains(relatedTarget) ||
          toolbarRef.current === relatedTarget)
      ) {
        return;
      }

      // Don't hide if clicking on any toolbar button
      if (relatedTarget && relatedTarget.closest("[data-toolbar-button]")) {
        return;
      }

      // If we're not focusing another contenteditable, hide the toolbar
      if (!relatedTarget || !relatedTarget.hasAttribute("contenteditable")) {
        setIsVisible(false);
        setExpandedPalette(null); // Close any expanded palette
        setTextDecorationDropdown(false); // Close text decoration dropdown
        setTextTransformDropdown(false); // Close text transform dropdown
        if (onClose) {
          onClose();
        }
      }
    };

    // Handle mouse down events on the document
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // If clicking on the toolbar or its buttons, don't do anything special
      if (
        toolbarRef.current &&
        (toolbarRef.current.contains(target) ||
          target.closest("[data-toolbar-button]"))
      ) {
        return;
      }

      // If we're clicking outside the toolbar, close any dropdowns
      if (expandedPalette) {
        setExpandedPalette(null);
      }

      if (textDecorationDropdown) {
        setTextDecorationDropdown(false);
      }

      if (textTransformDropdown) {
        setTextTransformDropdown(false);
      }

      // If we're clicking in a different contenteditable element
      if (
        target.hasAttribute("contenteditable") &&
        target.getAttribute("contenteditable") === "true" &&
        originalElementRef.current !== target
      ) {
        originalElementRef.current = target;
        selectElement(target);
        detectTextFormatting(target);
        return;
      }
    };

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    document.addEventListener("mousedown", handleMouseDown);

    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [selectElement, expandedPalette, textDecorationDropdown, textTransformDropdown, onClose]);

  // Function to detect text formatting classes on the current element
  const detectTextFormatting = (element: HTMLElement) => {
    const classes = Array.from(element.classList);

    // Check bold
    setIsBold(classes.includes("font-bold"));

    // Check italic
    setIsItalic(classes.includes("italic"));

    // Check text decoration
    if (classes.includes("underline")) {
      setTextDecoration("underline");
    } else if (classes.includes("line-through")) {
      setTextDecoration("line-through");
    } else if (classes.includes("no-underline")) {
      setTextDecoration("no-underline");
    } else {
      setTextDecoration(null);
    }

    // Check text transform
    if (classes.includes("uppercase")) {
      setTextTransform("uppercase");
    } else if (classes.includes("lowercase")) {
      setTextTransform("lowercase");
    } else if (classes.includes("capitalize")) {
      setTextTransform("capitalize");
    } else if (classes.includes("normal-case")) {
      setTextTransform("normal-case");
    } else {
      setTextTransform(null);
    }
  };

  // Toggle text formatting functions
  const toggleBold = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentElement) return;

    if (isBold) {
      currentElement.classList.remove("font-bold");
    } else {
      currentElement.classList.add("font-bold");
    }

    setIsBold(!isBold);

    // Keep focus on the element
    currentElement.focus();
  };

  const toggleItalic = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentElement) return;

    if (isItalic) {
      currentElement.classList.remove("italic");
      currentElement.classList.add("not-italic");
    } else {
      currentElement.classList.remove("not-italic");
      currentElement.classList.add("italic");
    }

    setIsItalic(!isItalic);

    // Keep focus on the element
    currentElement.focus();
  };

  const applyTextDecoration = (
    decoration: TextDecorationOption,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentElement) return;

    // Remove any existing text decoration classes
    ["underline", "line-through", "no-underline"].forEach((cls) => {
      currentElement.classList.remove(cls);
    });

    // Add the new decoration class
    currentElement.classList.add(decoration);

    setTextDecoration(decoration);
    setTextDecorationDropdown(false);

    // Keep focus on the element
    currentElement.focus();
  };

  const applyTextTransform = (
    transform: TextTransformOption,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentElement) return;

    // Remove any existing text transform classes
    ["uppercase", "lowercase", "capitalize", "normal-case"].forEach((cls) => {
      currentElement.classList.remove(cls);
    });

    // Add the new transform class
    currentElement.classList.add(transform);

    setTextTransform(transform);
    setTextTransformDropdown(false);

    // Keep focus on the element
    currentElement.focus();
  };

  // Extract current opacity from color class when palette changes
  useEffect(() => {
    if (expandedPalette && currentColors[expandedPalette]) {
      const currentColor = currentColors[expandedPalette] || "";
      if (currentColor && currentColor !== "none") {
        const parts = currentColor.split("/");
        if (parts.length > 1) {
          const opacityValue = parseInt(parts[1], 10);
          if (!isNaN(opacityValue)) {
            setSelectedOpacity(opacityValue);
            return;
          }
        }
      }
      // Default to 100% if no opacity found
      setSelectedOpacity(100);
    }
  }, [expandedPalette, currentColors]);

  // Detect current border width when element changes
  useEffect(() => {
    if (currentElement) {
      // Get all classes from the element
      const elementClasses = Array.from(currentElement.classList);

      // Find border classes
      const borderClass = elementClasses.find((cls) => {
        const match = cls.match(/^border(?:-(x|y|t|b|l|r))?-(\d+)$/);
        return match !== null;
      });

      if (borderClass) {
        // Extract width from class name
        const match = borderClass.match(/^border(?:-(x|y|t|b|l|r))?-(\d+)$/);
        if (match) {
          const direction = (match[1] as BorderDirection) || "all";
          const width = parseInt(match[2], 10);

          setBorderDirection(direction);
          setBorderWidth(width);
        }
      } else if (
        elementClasses.some((cls) => /^border(?:-(x|y|t|b|l|r))?$/.test(cls))
      ) {
        // Element has a default border (width 1)
        const borderClassMatch = elementClasses.find((cls) =>
          /^border(?:-(x|y|t|b|l|r))?$/.test(cls)
        );

        if (borderClassMatch) {
          const dirMatch =
            borderClassMatch === "border"
              ? "all"
              : (borderClassMatch.replace("border-", "") as BorderDirection);
          setBorderDirection(dirMatch);
          setBorderWidth(1);
        }
      } else {
        // No border
        setBorderWidth(0);
      }
    }
    return () => {
      setQuickTypeDropdown(null);
    };
  }, [currentElement]);

  // Handle border width change
  const handleBorderWidthChange = (increment: boolean) => {
    const newWidth = increment
      ? Math.min(borderWidth + 1, MAX_BORDER_WIDTH)
      : Math.max(borderWidth - 1, MIN_BORDER_WIDTH);

    setBorderWidth(newWidth);
    applyBorderWidth(newWidth, borderDirection);
  };

  // Handle border direction change
  const handleDirectionChange = (direction: BorderDirection) => {
    setBorderDirection(direction);
    applyBorderWidth(borderWidth, direction);
  };

  // Toggle color palette visibility - for text, bg and border
  const togglePalette = (
    type: "text" | "bg" | "border",
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedPalette((currentType) => (currentType === type ? null : type));
  };

  if (!isVisible) return null;

  return (
    <div
      ref={toolbarRef}
      className="fixed left-1/2 lg:translate-x-1/12 md:translate-x-3/12 -translate-x-1/2 top-22 z-40 bg-gray-50/50 dark:bg-gray-950/60 shadow-lg border border-gray-200 dark:border-gray-600 backdrop-blur-sm rounded-lg p-2 flex flex-col items-center justify-center gap-2 w-fit font-proxima-nova pointer-events-auto animate-fade-in-fast"
      style={{ maxWidth: expandedPalette ? "90%" : "fit-content" }}
      onMouseDown={(e) => {
        e.preventDefault();
      }}
    >
      {/* Close button - small x in the corner */}
      <button
        type="button"
        onClick={handleClose}
        className="absolute right-1 top-1 text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-3.5 w-3.5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      <div className="flex items-center justify-center gap-4 px-2">
        {/* Bold button */}
        <div className="relative">
          <Tooltip content="Bold" direction="bottom">
            <button
              type="button"
              data-toolbar-button="bold"
              onMouseDown={(e) => e.preventDefault()}
              onClick={toggleBold}
              className={`flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 ${
                isBold ? "bg-gray-200 dark:bg-gray-600" : ""
              }`}
              aria-label="Bold"
            >
              <FaBold className="text-lg" />
            </button>
          </Tooltip>
        </div>

        {/* Italic button */}
        <div className="relative">
          <Tooltip content="Italic" direction="bottom">
            <button
              type="button"
              data-toolbar-button="italic"
              onMouseDown={(e) => e.preventDefault()}
              onClick={toggleItalic}
              className={`flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 ${
                isItalic ? "bg-gray-200 dark:bg-gray-600" : ""
              }`}
              aria-label="Italic"
            >
              <FaItalic className="text-lg" />
            </button>
          </Tooltip>
        </div>

        {/* Text Decoration dropdown button */}
        <div className="relative">
          <Tooltip content="Text Decoration" direction="bottom">
            <button
              type="button"
              data-toolbar-button="text-decoration"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setTextDecorationDropdown(!textDecorationDropdown);
                setTextTransformDropdown(false);
                setExpandedPalette(null);
                setQuickTypeDropdown(null);
              }}
              className={`flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 relative ${
                textDecoration &&
                ["underline", "line-through"].includes(textDecoration)
                  ? "bg-gray-200 dark:bg-gray-600"
                  : ""
              }`}
              aria-label="Text Decoration"
            >
              {textDecoration === "underline" ? (
                <FaUnderline className="text-lg" />
              ) : textDecoration === "line-through" ? (
                <FaStrikethrough className="text-lg" />
              ) : (
                <FaUnderline className="text-lg" />
              )}
              {textDecorationDropdown ? (
                <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              ) : (
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              )}
            </button>
          </Tooltip>

          {textDecorationDropdown && (
            <div className="absolute top-full left-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50">
              <button
                type="button"
                onClick={(e) => applyTextDecoration("underline", e)}
                className={`w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ${
                  textDecoration === "underline"
                    ? "bg-indigo-100 dark:bg-indigo-900"
                    : ""
                }`}
              >
                <FaUnderline size={14} />
                Underline
              </button>
              <button
                type="button"
                onClick={(e) => applyTextDecoration("line-through", e)}
                className={`w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ${
                  textDecoration === "line-through"
                    ? "bg-indigo-100 dark:bg-indigo-900"
                    : ""
                }`}
              >
                <FaStrikethrough size={14} />
                Strikethrough
              </button>
              <button
                type="button"
                onClick={(e) => applyTextDecoration("no-underline", e)}
                className={`w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ${
                  textDecoration === "no-underline"
                    ? "bg-indigo-100 dark:bg-indigo-900"
                    : ""
                }`}
              >
                <FaRemoveFormat size={14} />
                None
              </button>
            </div>
          )}
        </div>

        {/* Text Transform dropdown button */}
        <div className="relative">
          <Tooltip content="Text Transform" direction="bottom">
            <button
              type="button"
              data-toolbar-button="text-transform"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setTextTransformDropdown(!textTransformDropdown);
                setTextDecorationDropdown(false);
                setExpandedPalette(null);
                setQuickTypeDropdown(null);
              }}
              className={`flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 relative ${
                textTransform &&
                ["uppercase", "lowercase", "capitalize"].includes(textTransform)
                  ? "bg-gray-200 dark:bg-gray-600"
                  : ""
              }`}
              aria-label="Text Transform"
            >
              <IoText size={22} />
              {textTransformDropdown ? (
                <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              ) : (
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              )}
            </button>
          </Tooltip>

          {textTransformDropdown && (
            <div className="absolute top-full left-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50">
              <button
                type="button"
                onClick={(e) => applyTextTransform("uppercase", e)}
                className={`w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ${
                  textTransform === "uppercase"
                    ? "bg-indigo-100 dark:bg-indigo-900"
                    : ""
                }`}
              >
                <span className="font-mono text-xs uppercase">Aa</span>
                UPPERCASE
              </button>
              <button
                type="button"
                onClick={(e) => applyTextTransform("lowercase", e)}
                className={`w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ${
                  textTransform === "lowercase"
                    ? "bg-indigo-100 dark:bg-indigo-900"
                    : ""
                }`}
              >
                <span className="font-mono text-xs lowercase">Aa</span>
                lowercase
              </button>
              <button
                type="button"
                onClick={(e) => applyTextTransform("capitalize", e)}
                className={`w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ${
                  textTransform === "capitalize"
                    ? "bg-indigo-100 dark:bg-indigo-900"
                    : ""
                }`}
              >
                <span className="font-mono text-xs capitalize">Aa</span>
                Capitalize
              </button>
              <button
                type="button"
                onClick={(e) => applyTextTransform("normal-case", e)}
                className={`w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 ${
                  textTransform === "normal-case"
                    ? "bg-indigo-100 dark:bg-indigo-900"
                    : ""
                }`}
              >
                <span className="font-mono text-xs normal-case">Aa</span>
                Normal
              </button>
            </div>
          )}
        </div>

        {/* Text color button */}
        <div className="relative">
          <Tooltip content="Text color" direction="bottom">
            <button
              type="button"
              data-toolbar-button="text"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickTypeDropdown(null);
                setTextDecorationDropdown(false);
                setTextTransformDropdown(false);
              }}
              onClick={(e) => togglePalette("text", e)}
              className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 relative"
              aria-label="Text color"
            >
              <MdOutlineFormatColorText className="text-lg" />
              {currentColors.text && (
                <span
                  className={`absolute bottom-0 left-0 w-3 h-3 rounded-full ${
                    currentColors.text.split("/")[0] === "text-white"
                      ? "bg-white border border-gray-200"
                      : currentColors.text.split("/")[0] === "text-black"
                      ? "bg-black"
                      : currentColors.text.replace("text-", "bg-").split("/")[0]
                  }`}
                />
              )}
              {expandedPalette === "text" ? (
                <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              ) : (
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              )}
            </button>
          </Tooltip>
        </div>

        {/* Background color button */}
        <div className="relative">
          <Tooltip content="Background color" direction="bottom">
            <button
              type="button"
              data-toolbar-button="bg"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickTypeDropdown(null);
                setTextDecorationDropdown(false);
                setTextTransformDropdown(false);
              }}
              onClick={(e) => togglePalette("bg", e)}
              className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 relative"
              aria-label="Background color"
            >
              <IoMdColorFill className="text-lg" />
              {currentColors.bg && (
                <span
                  className={`absolute bottom-0 left-0 w-3 h-3 rounded-full ${
                    currentColors.bg.split("/")[0]
                  }`}
                />
              )}
              {expandedPalette === "bg" ? (
                <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              ) : (
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              )}
            </button>
          </Tooltip>
        </div>

        {/* Border button */}
        <div className="relative">
          <Tooltip content="Border color" direction="bottom">
            <button
              type="button"
              data-toolbar-button="border"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickTypeDropdown(null);
                setTextDecorationDropdown(false);
                setTextTransformDropdown(false);
              }}
              onClick={(e) => togglePalette("border", e)}
              className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 relative"
              aria-label="Border color"
            >
              <BsBorder className="text-lg" />
              {currentColors.border && (
                <span
                  className={`absolute bottom-0 left-0 w-3 h-3 rounded-full ${currentColors.border
                    .split("/")[0]
                    .replace("border-", "bg-")}`}
                />
              )}
              {expandedPalette === "border" ? (
                <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              ) : (
                <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
              )}
            </button>
          </Tooltip>
        </div>

        {/* Separator */}
        <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>

        {/* Quick action buttons */}
        {quickActions.map((action) => (
          <div key={action.id} className="relative">
            <Tooltip content={action.title} direction="bottom">
              <button
                type="button"
                data-toolbar-button={`quick-${action.id}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setExpandedPalette(null);
                  setTextDecorationDropdown(false);
                  setTextTransformDropdown(false);
                  setQuickTypeDropdown((current) =>
                    current === action.id ? null : action.id
                  );
                }}
                className={`w-6 h-6 rounded-full ${action.className} flex items-center justify-center hover:ring-1 hover:ring-gray-300 relative`}
                aria-label={action.title}
              >
                {action.icon && (
                  <FaRemoveFormat size={16} className="text-black" />
                )}
                {quickTypeDropdown === action.id ? (
                  <FiChevronUp className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
                ) : (
                  <FiChevronDown className="absolute -bottom-1 -right-1 text-xs bg-white dark:bg-gray-800 rounded-full" />
                )}
              </button>
            </Tooltip>
            {quickTypeDropdown === action.id && (
              <div className="absolute top-full left-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50">
                <button
                  type="button"
                  onClick={(e) => {
                    handleDirectColorApply(
                      `${
                        action.colorClass === "none"
                          ? "none"
                          : `text-${action.colorClass}`
                      }`,
                      "text",
                      selectedOpacity,
                      e
                    );
                    setQuickTypeDropdown(null);
                  }}
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                >
                  <MdOutlineFormatColorText className="text-lg" />
                  Text
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    handleDirectColorApply(
                      `${
                        action.colorClass === "none"
                          ? "none"
                          : `bg-${action.colorClass}`
                      }`,
                      "bg",
                      selectedOpacity,
                      e
                    );
                    setQuickTypeDropdown(null);
                  }}
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                >
                  <IoMdColorFill className="text-lg" />
                  Background
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    handleDirectColorApply(
                      `${
                        action.colorClass === "none"
                          ? "none"
                          : `border-${action.colorClass}`
                      }`,
                      "border",
                      selectedOpacity,
                      e
                    );
                    if (action.colorClass === "none" && currentElement) {
                      const classes = Array.from(currentElement.classList);
                      const borderWidthPattern =
                        /^border(?:-(x|y|t|b|l|r))?(?:-\d+)?$/;
                      classes.forEach((cls) => {
                        if (borderWidthPattern.test(cls)) {
                          currentElement.classList.remove(cls);
                        }
                      });
                    }
                    setQuickTypeDropdown(null);
                  }}
                  className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                >
                  <BsBorder className="text-lg" />
                  Border
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Color palette display - shown when palette is expanded */}
      {expandedPalette && (
        <div className="mt-2 p-2 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-lg shadow-xl border border-gray-200 dark:border-gray-600 w-full max-w-screen-md">
          {/* Opacity selector */}
          <div className="mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-600 dark:text-gray-400">
                Opacity: {selectedOpacity}%
              </span>
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              {opacityValues.map((opacity) => (
                <Tooltip
                  content={`${opacity}%`}
                  direction="bottom"
                  key={opacity}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedOpacity(opacity)}
                    className={`text-xs px-1.5 py-0.5 rounded cursor-pointer
                      ${
                        selectedOpacity === opacity
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      }`}
                  >
                    {opacity}
                  </button>
                </Tooltip>
              ))}
            </div>
          </div>

          {/* Border Controls - only shown when border palette is expanded */}
          {expandedPalette === "border" && (
            <div className="mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              {/* Border width controls */}
              <div className="mb-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    Border Width: {borderWidth}px
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-toolbar-button="border-minus"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleBorderWidthChange(false)}
                    className="w-6 h-6 rounded flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
                    title="Decrease border width"
                    disabled={borderWidth <= MIN_BORDER_WIDTH}
                  >
                    <HiMinusSm
                      className={
                        borderWidth <= MIN_BORDER_WIDTH
                          ? "text-gray-300 dark:text-gray-600"
                          : ""
                      }
                    />
                  </button>

                  <div className="w-8 h-6 flex items-center justify-center text-sm bg-gray-50 dark:bg-gray-800 rounded">
                    {borderWidth}
                  </div>

                  <button
                    type="button"
                    data-toolbar-button="border-plus"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleBorderWidthChange(true)}
                    className="w-6 h-6 rounded flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
                    title="Increase border width"
                    disabled={borderWidth >= MAX_BORDER_WIDTH}
                  >
                    <HiPlusSm
                      className={
                        borderWidth >= MAX_BORDER_WIDTH
                          ? "text-gray-300 dark:text-gray-600"
                          : ""
                      }
                    />
                  </button>
                </div>
              </div>

              {/* Border direction controls */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    Border Position
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <Tooltip content="All borders" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-all"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange("all")}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                        borderDirection === "all"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      }`}
                      aria-label="All borders"
                    >
                      <BsBorder />
                    </button>
                  </Tooltip>

                  <Tooltip
                    content="Horizontal borders (left and right)"
                    direction="bottom"
                  >
                    <button
                      type="button"
                      data-toolbar-button="border-x"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange("x")}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                        borderDirection === "x"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      }`}
                      aria-label="Horizontal borders (left and right)"
                    >
                      <BsBorderLeft className="mr-[-3px]" />
                      <BsBorderRight className="ml-[-3px]" />
                    </button>
                  </Tooltip>

                  <Tooltip
                    content="Vertical borders (top and bottom)"
                    direction="bottom"
                  >
                    <button
                      type="button"
                      data-toolbar-button="border-y"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange("y")}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                        borderDirection === "y"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      }`}
                      aria-label="Vertical borders (top and bottom)"
                    >
                      <BsBorderTop className="mb-[-3px]" />
                      <BsBorderBottom className="mt-[-3px]" />
                    </button>
                  </Tooltip>

                  <Tooltip content="Top border" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-t"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange("t")}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                        borderDirection === "t"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      }`}
                      aria-label="Top border"
                    >
                      <BsBorderTop />
                    </button>
                  </Tooltip>

                  <Tooltip content="Bottom border" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-b"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange("b")}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                        borderDirection === "b"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      }`}
                      aria-label="Bottom border"
                    >
                      <BsBorderBottom />
                    </button>
                  </Tooltip>

                  <Tooltip content="Left border" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-l"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange("l")}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                        borderDirection === "l"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      }`}
                      aria-label="Left border"
                    >
                      <BsBorderLeft />
                    </button>
                  </Tooltip>

                  <Tooltip content="Right border" direction="bottom">
                    <button
                      type="button"
                      data-toolbar-button="border-r"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleDirectionChange("r")}
                      className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                        borderDirection === "r"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                          : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      }`}
                      title="Right border"
                    >
                      <BsBorderRight />
                    </button>
                  </Tooltip>
                </div>
              </div>
            </div>
          )}

          {/* Color grid */}
          <div className="grid grid-cols-11 auto-rows-min gap-2 overflow-y-auto max-h-60">
            {colorPalette.map((color) => (
              <div
                key={color.name}
                className="flex flex-col items-center"
              >
                {color.values.map((shade) => {
                  const colorClass = getColorClass(
                    color.name,
                    shade,
                    expandedPalette
                  );
                  const previewClass = getPreviewClass(color.name, shade);

                  // Check if this color is currently selected
                  const currentColorBase =
                    currentColors[expandedPalette]?.split("/")[0] || "";
                  const isSelected = currentColorBase === colorClass;

                  return (
                    <Tooltip
                      content={`${color.name}${shade ? `-${shade}` : ""}${
                        selectedOpacity < 100 ? ` (${selectedOpacity}%)` : ""
                      }`}
                      key={`${color.name}-${shade || "base"}`}
                      direction="top"
                      className=""
                    >
                        <button
                          key={`${color.name}-${shade || "base"}`}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) =>
                          handleDirectColorApply(
                            colorClass,
                            expandedPalette,
                            selectedOpacity,
                            e
                          )
                        }
                        className={`w-6 h-6 rounded-full cursor-pointer ${previewClass} ${
                          isSelected
                            ? "ring-2 ring-offset-1 ring-blue-500 animate-color-pulse"
                            : "hover:ring-1 hover:ring-offset-1 hover:ring-gray-400"
                        }`}
                        aria-label={`${color.name}${shade ? `-${shade}` : ""}${
                          selectedOpacity < 100 ? ` (${selectedOpacity}%)` : ""
                        }`}
                      ></button>
                    </Tooltip>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EditableToolbar;
