/**
 * Decorative risograph-textured asterisk accents
 * framed at the upper-right and lower-left corners of the home screen.
 */
export function HeroDecorations() {
  return (
    <div className="hero-decor" aria-hidden="true">
      {/* Shared SVG risograph grain filter */}
      <svg className="hero-decor-defs" width="0" height="0" focusable="false">
        <defs>
          <filter id="hero-grain" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="3"
              seed="7"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 1
                      0 0 0 0 1
                      0 0 0 0 1
                      0 0 0 1.45 -0.42"
              in="noise"
              result="grainMask"
            />
            <feComposite in="SourceGraphic" in2="grainMask" operator="in" />
          </filter>
        </defs>
      </svg>

      {/* Top-right grainy asterisk */}
      <svg className="decor-item decor-asterisk-tr" viewBox="0 0 220 220" fill="none">
        <g filter="url(#hero-grain)">
          <path
            d="M95 10L128 12L122 86L188 46L206 75L139 109L206 145L188 174L122 134L128 208L95 210L100 134L34 174L16 145L83 109L16 75L34 46L100 86L95 10Z"
            fill="#3b82f6"
          />
        </g>
      </svg>

      {/* Lower-left larger grainy asterisk */}
      <svg className="decor-item decor-asterisk-bl" viewBox="0 0 220 220" fill="none">
        <g filter="url(#hero-grain)">
          <path
            d="M95 10L128 12L122 86L188 46L206 75L139 109L206 145L188 174L122 134L128 208L95 210L100 134L34 174L16 145L83 109L16 75L34 46L100 86L95 10Z"
            fill="#3b82f6"
          />
        </g>
      </svg>
    </div>
  );
}
