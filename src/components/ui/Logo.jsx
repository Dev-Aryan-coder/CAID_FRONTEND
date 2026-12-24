/** The CAID logo in one colour, taken from public/caid-logo-transparent.svg. */
export default function Logo({ className }) {
  return (
    <svg viewBox="48 26 160 204" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <path className="logo-shield" pathLength="1" d="M128 38 L194 74 V136 C194 173 166 198 128 218 C90 198 62 173 62 136 V74 Z" strokeWidth="8.5" />
      <g strokeWidth="6.5" strokeLinecap="square">
        <polyline className="logo-branch" pathLength="1" points="118,86 88,104 88,142" />
        <polyline className="logo-branch" pathLength="1" points="97,158 128,176" />
        <polyline className="logo-branch" pathLength="1" points="138,86 168,104 168,142" />
        <polyline className="logo-branch" pathLength="1" points="159,158 138,170" />
        <polyline className="logo-branch" pathLength="1" points="128,94 128,108 109,119 109,140 128,151 128,176" />
        <polyline className="logo-branch" pathLength="1" points="128,151 148,140 148,128" />
      </g>
      <polyline className="logo-check" pathLength="1" points="116,130 125,139 148,116" strokeWidth="7.5" />
      <circle className="logo-dot" cx="88" cy="151" r="9.5" strokeWidth="6" />
      <circle className="logo-dot" cx="168" cy="151" r="9.5" strokeWidth="6" />
      <circle className="logo-dot" cx="128" cy="80" r="10.5" strokeWidth="6.5" />
    </svg>
  );
}
