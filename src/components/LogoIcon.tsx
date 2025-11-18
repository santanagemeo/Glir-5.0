import React from 'react';

const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <defs>
      <mask id="slash-mask">
        <rect width="24" height="24" fill="white" />
        <line x1="4" y1="20" x2="20" y2="14" stroke="black" strokeWidth="2.5" />
      </mask>
    </defs>
    <path
      d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-5.5-4-4 2.5-5.5 4-3 3.5-3 5.5a7 7 0 0 0 7 7z"
      fill="currentColor"
      mask="url(#slash-mask)"
    />
  </svg>
);

export default LogoIcon;
