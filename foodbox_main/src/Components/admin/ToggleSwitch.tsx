import React, { useState } from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  tooltipActive?: string;    // text to show when toggle is active (checked = true)
  tooltipInactive?: string;  // text to show when toggle is inactive (checked = false)
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  disabled = false,
  onChange,
  tooltipActive = 'Click to disable',
  tooltipInactive = 'Click to enable',
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`relative inline-block ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <label className="flex items-center">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="sr-only"
        />
        <div
          className={`w-11 h-6 rounded-full transition-colors
            ${checked ? 'bg-green-600' : 'bg-gray-300'}
          `}
        />
        <div
          className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform
            ${checked ? 'translate-x-5' : 'translate-x-0'}
          `}
        />
      </label>

      {/* Tooltip text on hover */}
      {isHovered && !disabled && (
        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs rounded px-2 py-1 whitespace-nowrap select-none pointer-events-none z-10">
          {checked ? tooltipActive : tooltipInactive}
        </div>
      )}
    </div>
  );
};

export default ToggleSwitch;
