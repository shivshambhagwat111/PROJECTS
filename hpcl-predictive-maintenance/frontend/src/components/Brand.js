import React, { useState } from 'react';

// Brand block. Drop the official logo at frontend/public/hpcl_logo.png
// (PNG) and it appears automatically; until then a text wordmark is shown.
// onLight: render dark text for white backgrounds (login/register pages).
const Brand = ({ onLight = false, className = '' }) => {
  const [hasLogo, setHasLogo] = useState(true);
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {hasLogo && (
        <img
          src={`${process.env.PUBLIC_URL}/hpcl_logo.png`}
          alt="HPCL"
          className="h-10 w-auto bg-white rounded p-1"
          onError={() => setHasLogo(false)}
        />
      )}
      <div className="leading-tight border-l-4 border-hpcl-orange pl-3">
        {!hasLogo && <div className="text-xs tracking-widest text-hpcl-orange font-semibold">HPCL</div>}
        <div className={`text-2xl font-bold ${onLight ? 'text-hpcl-blue-900' : ''}`}>Asset Health</div>
      </div>
    </div>
  );
};

export default Brand;
