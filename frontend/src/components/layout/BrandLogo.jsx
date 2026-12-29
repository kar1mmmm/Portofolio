/**
 * Ikon vektor murni </> bergaya informatika tanpa latar belakang.
 */
export default function BrandLogo({ className = '' }) {
  const svgClassName = className ? `fp-brand-svg ${className}` : 'fp-brand-svg';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={svgClassName}
    >
      {/* Angle brackets < and > */}
      <path
        className="fp-brand-chevron fp-brand-chevron-left"
        d="M 20 18 L 6 32 L 20 46"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="fp-brand-chevron fp-brand-chevron-right"
        d="M 44 18 L 58 32 L 44 46"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Center slash / */}
      <path
        className="fp-brand-slash"
        d="M 35.8 18.5 L 28.2 45.5"
        strokeWidth="5.2"
        strokeLinecap="round"
      />

      {/* Collinear circuit-node terminal dots */}
      <circle className="fp-brand-node" cx="38.1" cy="10.7" r="2.7" />
      <circle className="fp-brand-node" cx="25.9" cy="53.3" r="2.7" />
    </svg>
  );
}
