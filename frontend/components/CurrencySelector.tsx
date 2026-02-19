

import React, { useRef, useState, useLayoutEffect } from 'react';

interface CurrencySelectorProps {
  selected: string;
  onSelect: (currency: string) => void;
  currencies: string[];
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({ selected, onSelect, currencies }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Start with opacity 0 to prevent a flash of unstyled content
  const [sliderStyle, setSliderStyle] = useState<React.CSSProperties>({ opacity: 0 });

  // Ensure refs array is the correct size. This is safe to do during render.
  if (buttonRefs.current.length !== currencies.length) {
      buttonRefs.current = Array(currencies.length).fill(null);
  }

  // useLayoutEffect ensures we read element dimensions after the DOM has been painted,
  // preventing race conditions where dimensions might be calculated as 0.
  useLayoutEffect(() => {
    const selectedIndex = currencies.indexOf(selected);
    const activeButton = buttonRefs.current[selectedIndex];

    if (activeButton) {
      const { offsetLeft, offsetWidth, offsetTop, offsetHeight } = activeButton;
      
      setSliderStyle({
        transform: `translateX(${offsetLeft}px)`,
        width: `${offsetWidth}px`,
        height: `${offsetHeight}px`,
        top: `${offsetTop}px`,
        opacity: 1, // Fade in the slider for a smooth initial appearance
      });
    }
  }, [selected, currencies]);

  return (
    <div ref={containerRef} className="relative inline-flex bg-gray-200 rounded-full">
      <div
        aria-hidden="true"
        className="absolute bg-[#7c3aed] rounded-full transition-all duration-300 ease-in-out"
        style={sliderStyle}
      />
      {currencies.map((currency, index) => (
        <button
          key={currency}
          // Fix: The ref callback should not return a value. The implicit return of an assignment expression caused a type error.
          // Using a block statement {} ensures the function returns void.
          ref={(el) => { buttonRefs.current[index] = el; }}
          onClick={() => onSelect(currency)}
          className={`relative z-10 px-6 py-2 rounded-full text-sm font-medium transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#7c3aed] ${
            selected === currency ? 'text-white' : 'text-gray-600 hover:text-gray-800'
          }`}
          aria-pressed={selected === currency}
        >
          {currency}
        </button>
      ))}
    </div>
  );
};