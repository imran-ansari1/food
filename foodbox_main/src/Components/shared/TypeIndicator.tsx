import React from "react";

const TypeIndicator = ({ type }: { type: string }) => {
  const lowerType = type?.toLowerCase();

  return (
    <span className="flex items-center gap-2 capitalize">
      {lowerType === "veg" && (
        <>
          <span className="w-3 h-3 rounded-full bg-green-600 inline-block" />
          <span>Veg</span>
        </>
      )}
      {lowerType === "non-veg" && (
        <>
          <span className="w-3 h-3 rounded-full bg-red-600 inline-block" />
          <span>Non-Veg</span>
        </>
      )}
      {lowerType === "both" && (
        <>
          <span className="w-3 h-3 rounded-full bg-green-600 inline-block" />
          <span className="w-3 h-3 rounded-full bg-red-600 inline-block ml-1" />
          <span>Veg & Non-Veg</span>
        </>
      )}
    </span>
  );
};

export default TypeIndicator;
