// Helper to get proper class for special colors
export const getColorClass = (
  color: string,
  shade: string,
  type: "text" | "bg" | "border"
): string => {
  if (color === "white") {
    return `${type}-white`;
  } else if (color === "black") {
    return `${type}-black`;
  } else {
    return `${type}-${color}-${shade}`;
  }
};

// Helper to get proper preview class for color buttons
export const getPreviewClass = (color: string, shade: string): string => {
  if (color === "white") {
    return "bg-white border border-gray-200";
  } else if (color === "black") {
    return "bg-black";
  } else {
    return `bg-${color}-${shade}`;
  }
};
