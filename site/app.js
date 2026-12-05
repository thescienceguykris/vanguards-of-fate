'use strict';

/*
 * Deck of Many Things tracker.
 * State lives in data/deck.json. The site is read-only; click a card to flip it
 * and read its effects. Full art is cropped from the reference deck sheet, with
 * the inline SVG silhouettes kept as a fallback.
 */

const DATA_URL = 'data/deck.json';
const EFFECTS = {
  none: 'No effect tracked',
  pending: 'Effect pending',
  resolved: 'Effect resolved',
};

/* ---------- card art ----------
 * Flat black silhouettes on a gold field with oxblood splatter, in the style
 * of the printed Deck of Many Things. Each entry is trusted, static SVG.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const ART_INK = '#1c1111';
const ART_RED = '#8e2020';
const ART_CREAM = '#efe0b6';

const ART = {
  back: `
    <g fill="${ART_INK}">
      <circle cx="100" cy="85" r="54" fill="none" stroke="${ART_INK}" stroke-width="6"/>
      <circle cx="100" cy="85" r="44" fill="none" stroke="${ART_INK}" stroke-width="2"/>
    </g>
    <g stroke="${ART_INK}" stroke-width="4" stroke-linecap="round">
      <path d="M100 20v14M100 136v14M35 85h14M151 85h14"/>
      <path d="M54 39l10 10M136 121l10 10M146 39l-10 10M64 121l-10 10"/>
    </g>
    <path d="M100 46l10 29 29 10-29 10-10 29-10-29-29-10 29-10z" fill="${ART_RED}"/>
    <circle cx="100" cy="85" r="8" fill="${ART_INK}"/>
    <g fill="${ART_RED}">
      <circle cx="100" cy="18" r="3"/><circle cx="100" cy="152" r="3"/>
      <circle cx="34" cy="85" r="3"/><circle cx="166" cy="85" r="3"/>
    </g>`,

  balance: `
    <g fill="${ART_RED}">
      <path d="M28 96h22l-4 12H32z"/><rect x="36" y="106" width="4" height="14"/>
      <path d="M150 96h22l-4 12h-14z"/><rect x="158" y="106" width="4" height="14"/>
    </g>
    <g fill="${ART_INK}">
      <rect x="96" y="38" width="8" height="100" rx="3"/>
      <rect x="36" y="44" width="128" height="6" rx="3"/>
      <circle cx="100" cy="33" r="7"/>
      <path d="M70 146h60l-9-11H79z"/>
      <path d="M40 52v34M160 52v34" stroke="${ART_INK}" stroke-width="3"/>
      <path d="M22 96h36l-10-15H32z"/>
      <path d="M142 96h36l-10-15h-16z"/>
      <circle cx="100" cy="47" r="4"/>
    </g>`,

  comet: `
    <g fill="${ART_RED}">
      <path d="M40 34c10-10 24-4 26 8 12-6 24 4 18 16 10 6 4 20-8 18 2 10-10 14-18 8-8 8-22 2-20-8-12-2-10-16 0-18-8-10-2-20 2-24z"/>
      <path d="M150 30c8-10 22-4 22 8 10 0 12 14 2 18 6 10-6 18-14 12-2 10-16 8-16-2-10 4-16-8-8-14-8-8 0-20 14-22z"/>
    </g>
    <g fill="${ART_INK}">
      <circle cx="94" cy="86" r="36"/>
      <path d="M118 54l28-24 4 12-16 14 20-2-22 16h20l-26 12 16 8-32 2z"/>
    </g>
    <g fill="${ART_RED}">
      <circle cx="70" cy="64" r="5"/><circle cx="104" cy="96" r="7"/>
      <circle cx="78" cy="98" r="4"/><circle cx="112" cy="70" r="4"/>
    </g>`,

  donjon: `
    <g fill="${ART_RED}">
      <rect x="78" y="26" width="5" height="74"/>
      <rect x="117" y="26" width="5" height="86"/>
      <path d="M100 78c-8-10-24-4-24 8 0 12 16 20 24 28 8-8 24-16 24-28 0-12-16-18-24-8z"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M64 58c0-22 14-34 36-34s36 12 36 34" fill="none" stroke="${ART_INK}" stroke-width="6"/>
      <rect x="64" y="56" width="7" height="64"/>
      <rect x="129" y="56" width="7" height="64"/>
      <rect x="81" y="42" width="4" height="78"/>
      <rect x="99" y="38" width="4" height="82"/>
      <rect x="116" y="42" width="4" height="78"/>
      <path d="M56 122h88v9H56z"/>
      <path d="M64 130l-8 14h88l-8-14z"/>
      <circle cx="100" cy="29" r="7"/>
    </g>`,

  euryale: `
    <g fill="${ART_RED}">
      <path d="M70 120c8-16 20-18 30-6 10-12 22-10 30 6 8-4 16 6 10 14H60c-6-8 2-18 10-14z"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M100 34c-20 0-34 14-34 34 0 14 6 24 16 30l-8 14h52l-8-14c10-6 16-16 16-30 0-20-14-34-34-34z"/>
      <path d="M68 56c-10-8-22-4-26 6-6 0-10-8-6-14-10-2-14-14-4-18 8-4 16 2 16 10 10-4 20 2 20 12z"/>
      <path d="M132 56c10-8 22-4 26 6 6 0 10-8 6-14 10-2 14-14 4-18-8-4-16 2-16 10-10-4-20 2-20 12z"/>
      <path d="M60 80c-8 2-12 12-6 18 2 6 10 8 14 4z"/>
      <path d="M140 80c8 2 12 12 6 18-2 6-10 8-14 4z"/>
      <circle cx="86" cy="72" r="5" fill="${ART_CREAM}"/>
      <circle cx="114" cy="72" r="5" fill="${ART_CREAM}"/>
      <path d="M84 106c6 6 26 6 32 0" fill="none" stroke="${ART_INK}" stroke-width="4"/>
    </g>
    <path d="M100 86c-4 6-4 12 0 18 4-6 4-12 0-18z" fill="${ART_CREAM}"/>`,

  fates: `
    <g fill="${ART_INK}">
      <ellipse cx="66" cy="34" rx="22" ry="18"/>
      <ellipse cx="134" cy="34" rx="22" ry="18"/>
    </g>
    <g stroke="${ART_RED}" stroke-width="3" fill="none">
      <path d="M76 48c10 14 20 18 24 32"/>
      <path d="M124 48c-10 14-20 18-24 32"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M78 84h44l-22 32z"/>
      <path d="M78 138h44l-22-32z"/>
      <rect x="72" y="78" width="56" height="7" rx="2"/>
      <rect x="72" y="135" width="56" height="7" rx="2"/>
    </g>
    <g fill="${ART_RED}">
      <path d="M100 112l9 20H91z"/>
      <rect x="96" y="128" width="8" height="8"/>
    </g>`,

  flames: `
    <g fill="${ART_RED}">
      <path d="M42 122c-16-14-18-38-4-52 0 14 10 20 14 30 6-18 2-38-10-50 20 4 32 22 30 42 8-14 8-32 0-44 18 10 24 34 12 52 10-4 18-16 18-30 14 18 8 42-10 52z"/>
      <path d="M158 62c8-8 8-22-2-28 2 10-4 16-10 18 0-10-8-16-16-14 8 6 8 16 2 22 10 2 18 6 26 2z"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M100 38c-14 0-24 10-24 24 0 10 4 16 10 20v22h28V82c6-4 10-10 10-20 0-14-10-24-24-24z"/>
      <path d="M78 46c-4-12-14-16-22-12 6 2 8 8 8 14-4-2-10 0-12 6 6 0 10 4 12 10z"/>
      <path d="M122 46c4-12 14-16 22-12-6 2-8 8-8 14 4-2 10 0 12 6-6 0-10 4-12 10z"/>
      <rect x="86" y="104" width="8" height="30"/>
      <rect x="106" y="104" width="8" height="30"/>
      <path d="M76 134h48v6H76z"/>
      <path d="M156 34v54M148 42h16M150 52h12" stroke="${ART_INK}" stroke-width="4" fill="none"/>
    </g>
    <g fill="${ART_RED}">
      <circle cx="92" cy="60" r="4"/><circle cx="108" cy="60" r="4"/>
    </g>`,

  fool: `
    <g fill="${ART_RED}">
      <path d="M42 42c14-6 26 4 24 16 12-2 18 10 10 18 12 4 10 18-2 20-6 10-20 8-22-2-12 4-20-8-14-16-10-8-4-22 6-22-8-8-2-14-2-14z"/>
      <path d="M158 92c10-10 26-4 26 10s-14 22-26 16c-2 8-10 12-18 8"/>
      <circle cx="52" cy="130" r="4"/><circle cx="146" cy="52" r="5"/>
    </g>
    <g fill="${ART_INK}">
      <circle cx="94" cy="42" r="12"/>
      <path d="M88 54c-10 6-16 16-16 30l-10 26c-2 6 6 10 10 4l14-22 4 24-10 30c-2 6 6 10 10 4l18-34c2-14-2-28-10-36z"/>
      <path d="M96 60c10 0 18-8 22-18 2-4 8-2 6 4-4 12-14 22-26 24z"/>
      <path d="M104 62c8 6 12 16 10 26l14 20c4 6-4 12-8 6l-16-22z"/>
      <path d="M80 88c-10 0-18-8-20-18-2-4 4-6 6-2 4 8 10 14 18 14z"/>
    </g>`,

  gem: `
    <g fill="${ART_INK}">
      <path d="M14 150l38-68 20 18 24-52 18 32 26-14 36 84z"/>
    </g>
    <g fill="${ART_RED}" stroke="${ART_INK}" stroke-width="3">
      <path d="M100 56l32 8 14 28-30 34-30-34 14-28z"/>
    </g>
    <path d="M100 56l4 70 10-70z" fill="${ART_INK}" opacity=".35"/>`,

  jester: `
    <g fill="${ART_RED}"><circle cx="142" cy="96" r="15"/></g>
    <g fill="${ART_INK}">
      <path d="M84 40c-10-2-16-12-12-20 8 2 14 8 16 16 4-8 12-12 20-10-2 8-8 14-14 16z"/>
      <circle cx="92" cy="46" r="12"/>
      <path d="M84 58c-12 4-20 16-20 32v44h44V90c0-16-8-28-20-32z"/>
      <path d="M86 74c-14 6-26 18-30 32-2 6 4 10 8 4 6-12 16-22 28-26z"/>
      <path d="M120 96c6 0 10 4 10 10s-4 10-10 10" fill="none" stroke="${ART_INK}" stroke-width="7"/>
      <path d="M70 134h44v6H70z"/>
      <circle cx="88" cy="64" r="3" fill="${ART_CREAM}"/>
    </g>`,

  key: `
    <g fill="${ART_INK}">
      <path fill-rule="evenodd" d="M126 32a23 23 0 1 0 0 46 23 23 0 0 0 0-46zm0 10a13 13 0 1 1 0 26 13 13 0 0 1 0-26z"/>
      <path d="M108 72L48 132l9 9 60-60z"/>
      <path d="M52 126l-12 2-2 12 9 9 12-2 2-12z"/>
      <path d="M58 138l-8 8" stroke="${ART_INK}" stroke-width="4"/>
      <path d="M88 100c-12-4-24 4-24 16 0 8 6 14 14 14 4 8 14 10 20 4 8 4 18-2 18-10 8-2 12-10 8-18-6-10-22-14-36-6z"/>
    </g>
    <g fill="${ART_RED}">
      <circle cx="126" cy="55" r="4"/>
      <rect x="58" y="142" width="4" height="10"/>
    </g>`,

  knight: `
    <g fill="${ART_INK}">
      <path d="M50 68c-9 0-15 8-13 16l4 8c-8 8-10 20-10 36h38c0-16-2-28-10-36l4-8c2-8-4-16-13-16z"/>
      <path d="M150 68c9 0 15 8 13 16l-4 8c8 8 10 20 10 36h-38c0-16 2-28 10-36l-4-8c-2-8 4-16-13-16z"/>
      <path d="M100 14l3 8 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1z"/>
    </g>
    <path d="M100 74c-8 10-12 18-12 26 0 8 6 12 12 12s12-4 12-12c0-8-4-16-12-26z" fill="${ART_RED}"/>
    <g fill="${ART_INK}">
      <path d="M78 96c4 2 6 6 6 10 0 6-4 10-10 10s-10-4-10-10" fill="none" stroke="${ART_INK}" stroke-width="4"/>
      <path d="M122 96c-4 2-6 6-6 10 0 6 4 10 10 10s10-4 10-10" fill="none" stroke="${ART_INK}" stroke-width="4"/>
    </g>`,

  moon: `
    <g fill="${ART_RED}">
      <path d="M100 12l14 16 20-8 2 22 20 10-12 20 10 20-22 6-6 22-18-12-20 12-8-22-22-6 10-20-12-20 20-10 2-22 20 8z"/>
      <circle cx="100" cy="88" r="54"/>
    </g>
    <circle cx="100" cy="88" r="43" fill="${ART_CREAM}"/>
    <g fill="#c2b491">
      <path d="M78 66c-10 8-10 24 0 32-6 10 6 20 16 14 10 6 22-4 18-16 8-8 2-22-10-22-4-8-18-10-24-8z" opacity=".8"/>
      <path d="M68 96a11 11 0 1 0 16-9 13 13 0 0 1-16 9z"/>
      <path d="M128 108a9 9 0 1 0 12-7 11 11 0 0 1-12 7z"/>
    </g>
    <g fill="${ART_RED}">
      <circle cx="156" cy="36" r="3"/><circle cx="44" cy="132" r="4"/>
      <circle cx="58" cy="34" r="2"/>
    </g>`,

  puzzle: `
    <g fill="${ART_RED}">
      <path d="M58 42l18-8 14 10 14-10 18 8 4 16 12 8-4 16 8 14-10 14-2 16-16 4-10 12-14-6-14 6-10-12-16-4-2-16-10-14 8-14-4-16 12-8z" opacity=".45"/>
      <path d="M138 40l20-2 2 20-20 2z"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M100 28c-18 0-30 10-32 24-12 2-18 12-14 24-10 6-8 22 4 26 2 12 16 18 26 10 4 10 18 12 24 2 8 6 20 0 20-10 12-2 18-14 10-24 8-8 4-22-6-26 0-14-14-24-32-24z"/>
    </g>
    <path d="M90 44l12 28-16 16 20 6 8 34" fill="none" stroke="${ART_RED}" stroke-width="3"/>`,

  rogue: `
    <g fill="${ART_RED}">
      <path d="M120 28a36 36 0 1 0 0 72 42 42 0 0 1 0-72z"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M96 152c-14-2-22-14-20-28l4-24 10 2-2 22 14 2z"/>
      <path d="M96 128l10 24h10l-8-26z"/>
      <path d="M84 98c-4-18 6-34 24-38 10-2 18 2 24 8l-10 10-18 4 6 10-14 10z"/>
      <circle cx="116" cy="78" r="8"/>
      <path d="M70 90l36-16 4 6-38 16z"/>
      <path d="M78 104l36-14 4 6-38 14z"/>
      <path d="M90 118l32-12 4 6-34 12z"/>
    </g>`,

  ruin: `
    <g fill="${ART_RED}">
      <path d="M100 16l10 16 18-6 2 18 18 4-8 16 12 14-16 8 2 18-18-2-6 18-14-10-14 10-6-18-18 2 2-18-16-8 12-14-8-16 18-4 2-18 18 6z"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M70 152V72l-8-10 10-8 2 8 6-12 8 4-4 10 10-4 4 12-8 6v74z"/>
      <path d="M104 152V86l8-8-4-12 12 2 2 10 8-4 2 12-6 6v60z"/>
    </g>`,

  sage: `
    <g fill="${ART_RED}">
      <path d="M100 72c-10 12-14 22-14 30 0 8 6 14 14 14s14-6 14-14c0-8-4-18-14-30z"/>
    </g>
    <g fill="${ART_INK}">
      <circle cx="100" cy="42" r="12"/>
      <path d="M100 56c-12 0-20 10-20 24v18l-20 24c-4 6 2 12 8 8l26-18h12l26 18c6 4 12-2 8-8l-20-24V80c0-14-8-24-20-24z"/>
      <path d="M62 122c8-10 24-12 38-4 14-8 30-6 38 4-10 12-26 18-38 18s-28-6-38-18z"/>
      <path d="M100 12l3 8 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1z"/>
    </g>`,

  skull: `
    <g fill="${ART_INK}">
      <path d="M100 30c-24 0-40 16-40 40 0 14 6 24 16 30l4 22h40l4-22c10-6 16-16 16-30 0-24-16-40-40-40z"/>
      <path d="M70 34c-6-8-14-10-20-6 6 2 8 8 8 14z"/>
      <path d="M130 34c6-8 14-10 20-6-6 2-8 8-8 14z"/>
    </g>
    <g fill="${ART_CREAM}">
      <circle cx="84" cy="72" r="11"/>
      <circle cx="116" cy="72" r="11"/>
      <path d="M92 96h16l-4 13h-8z"/>
    </g>
    <g fill="${ART_RED}">
      <path d="M100 24l4 10 10 1-8 8 3 10-9-5-9 5 3-10-8-8 10-1z"/>
      <circle cx="84" cy="77" r="4"/>
      <circle cx="116" cy="77" r="4"/>
      <path d="M84 86l6 20h-8z"/>
      <path d="M116 86l-6 20h8z"/>
    </g>`,

  star: `
    <g fill="${ART_RED}">
      <path d="M100 30l8 22 22 4-16 16 4 22-18-12-18 12 4-22-16-16 22-4z"/>
      <circle cx="120" cy="58" r="4"/>
      <circle cx="76" cy="112" r="4"/>
      <circle cx="150" cy="82" r="3"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M64 44l3 9 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1z"/>
      <path d="M136 104l3 9 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1z"/>
      <path d="M152 34l2 6 6 1-5 4 2 6-5-3-5 3 2-6-5-4 6-1z"/>
    </g>`,

  sun: `
    <g fill="${ART_RED}">
      <path d="M100 14l12 12 16-6 2 18 18 6-10 16 10 16-18 6-2 18-16-6-14 12-14-12-16 6-2-18-18-6 10-16-10-16 18-6 2-18 16 6z"/>
    </g>
    <path fill-rule="evenodd" fill="${ART_INK}" d="M100 24l8 14 12-10 4 16 16-4-2 16 16 2-8 14 12 10-14 8 6 16-16-2-2 16-14-8-10 12-10-12-14 8-2-16-16 2 6-16-14-8 12-10-8-14 16-2-2-16 16 4 4-16 12 10z M100 64a26 26 0 1 0 0 52 26 26 0 0 0 0-52z"/>
    <g fill="${ART_RED}">
      <circle cx="48" cy="44" r="4"/><circle cx="154" cy="118" r="4"/>
      <circle cx="152" cy="42" r="3"/><circle cx="46" cy="122" r="3"/>
    </g>`,

  talons: `
    <g fill="${ART_INK}">
      <path d="M8 0h42v18l-14 8 4 10H24l-2-12L8 34z"/>
      <path d="M24 16h42c7 0 12 5 12 12v8c0 5-2 9-6 11l-6 3H32c-7 0-12-5-12-12z"/>
      <path d="M30 44l9 2 6 26c1 5-8 8-10 2z"/>
      <path d="M44 46l9 0 2 29c0 5-9 6-10 0z"/>
      <path d="M58 46l9-2-2 27c-1 5-10 4-10-1z"/>
      <path d="M18 30l11-9-2 22-11 5z"/>
    </g>
    <g fill="${ART_INK}" transform="translate(200 0) scale(-1 1)">
      <path d="M8 0h42v18l-14 8 4 10H24l-2-12L8 34z"/>
      <path d="M24 16h42c7 0 12 5 12 12v8c0 5-2 9-6 11l-6 3H32c-7 0-12-5-12-12z"/>
      <path d="M30 44l9 2 6 26c1 5-8 8-10 2z"/>
      <path d="M44 46l9 0 2 29c0 5-9 6-10 0z"/>
      <path d="M58 46l9-2-2 27c-1 5-10 4-10-1z"/>
      <path d="M18 30l11-9-2 22-11 5z"/>
    </g>
    <g fill="${ART_INK}">
      <circle cx="100" cy="112" r="10"/>
      <path d="M82 154c-8-7-11-20-4-29 2-9 11-14 20-12 11-2 20 5 22 14 4 11 0 21-8 27l-14 4z"/>
    </g>
    <path d="M100 76l4 10 10 1-8 8 3 10-9-5-9 5 3-10-8-8 10-1z" fill="${ART_RED}"/>`,

  throne: `
    <g fill="${ART_RED}">
      <path d="M100 22l10 16 18-4-4 18 16 8-12 14 8 16-18 2-8 18-14-10-14 10-8-18-18-2 8-16-12-14 16-8-4-18 18 4z" opacity=".55"/>
    </g>
    <g fill="${ART_INK}">
      <path d="M72 40h56v18h-8v10h8v56l14 8v8H58v-8l14-8V68h8V58h-8z"/>
      <path d="M68 124h64v10H68z"/>
      <path d="M56 92l82-30 6 16-82 30z" fill="${ART_RED}"/>
      <path d="M58 84l14 4-4 14-14-4z"/>
      <path d="M140 62l16-4 4 14-16 4z"/>
    </g>`,

  void: `
    <g stroke="${ART_INK}" stroke-width="4" fill="none" stroke-linecap="round">
      <path d="M100 18c-6 14-20 16-30 10"/>
      <path d="M100 18c6 14 20 16 30 10"/>
      <path d="M60 32c0 16-12 22-24 18"/>
      <path d="M140 32c0 16 12 22 24 18"/>
      <path d="M30 48c-6 16 2 28 12 32"/>
      <path d="M170 48c6 16-2 28-12 32"/>
      <path d="M44 92c-14 6-18 20-12 32"/>
      <path d="M156 92c14 6 18 20 12 32"/>
      <path d="M40 134c-6 10-4 20 4 26"/>
      <path d="M160 134c6 10 4 20-4 26"/>
      <path d="M100 152c0-10 8-14 16-12"/>
      <path d="M100 152c0-10-8-14-16-12"/>
    </g>
    <circle cx="100" cy="82" r="36" fill="${ART_INK}"/>
    <circle cx="100" cy="82" r="24" fill="${ART_RED}"/>
    <circle cx="100" cy="82" r="10" fill="${ART_INK}"/>`,
};

const artCache = new Map();

function artSvg(card) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 170');
  svg.setAttribute('class', 'art-svg');
  svg.setAttribute('aria-hidden', 'true');
  const artKey = card.known === false ? 'back' : card.id;
  if (!ART[artKey]) {
    const text = document.createElementNS(SVG_NS, 'text');
    text.setAttribute('x', '100');
    text.setAttribute('y', '112');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '78');
    text.setAttribute('fill', ART_INK);
    text.textContent = card.sigil || card.name.charAt(0);
    svg.append(text);
    return svg;
  }
  let parsed = artCache.get(artKey);
  if (!parsed) {
    const doc = new DOMParser().parseFromString(
      `<svg xmlns="${SVG_NS}" viewBox="0 0 200 170">${ART[artKey]}</svg>`,
      'image/svg+xml',
    );
    parsed = doc.documentElement;
    artCache.set(artKey, parsed);
  }
  const node = parsed.cloneNode(true);
  node.setAttribute('class', 'art-svg');
  node.setAttribute('aria-hidden', 'true');
  return node;
}

const state = {
  data: null,
  view: 'party',
  filter: 'all',
};

/* ---------- tiny DOM helper (text only, never innerHTML) ---------- */

function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    node.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return node;
}

const $ = (sel) => document.querySelector(sel);

/* ---------- data helpers ---------- */

const activeCards = () =>
  state.data.cards.filter((c) => Number(state.data.deck.variant) === 22 || c.in13);
const charById = (id) => state.data.characters.find((c) => c.id === id);
const locById = (id) => state.data.locations.find((l) => l.id === id);

function whereLabel(card) {
  if (card.holder) return charById(card.holder)?.name ?? 'Unknown character';
  return locById(card.location)?.name ?? 'Unknown';
}

function whereKey(card) {
  return card.holder ? `char:${card.holder}` : `loc:${card.location}`;
}

/* ---------- card artwork ---------- */

function artNode(card) {
  if (card.art) {
    const img = h('img', {
      class: 'art-image',
      src: card.art,
      alt: '',
      decoding: 'async',
      draggable: 'false',
    });
    img.addEventListener('error', () => { img.replaceWith(artSvg(card)); }, { once: true });
    return img;
  }
  return artSvg(card);
}

/* ---------- rendering ---------- */

function cardBadges(card) {
  return [
    card.known === false ? h('p', { class: 'badge badge-unknown' }, 'Face unknown') : null,
    card.destroyed ? h('p', { class: 'badge badge-destroyed' }, 'Card destroyed') : null,
    card.effectStatus && card.effectStatus !== 'none'
      ? h('p', { class: `badge badge-${card.effectStatus}` }, EFFECTS[card.effectStatus])
      : null,
  ];
}

function cardTile(card, { showWhere = true } = {}) {
  const frontBadges = cardBadges(card);
  const backBadges = cardBadges(card);
  const hasMeta = showWhere || frontBadges.some(Boolean);
  const tile = h('article', {
    class: `card${card.effectStatus === 'pending' ? ' is-pending' : ''}`,
    tabindex: '0',
    role: 'button',
    'aria-label': `Show effects for ${card.name}`,
    'aria-expanded': 'false',
  },
    h('div', { class: 'card-inner' },
      h('div', { class: 'card-face card-front' },
        h('div', { class: 'card-frame' },
          h('div', { class: 'card-art' }, artNode(card)),
          h('div', { class: 'card-banner' },
            h('h3', {}, card.name),
            h('span', { class: 'flip-icon', 'aria-hidden': 'true' }, '↻')),
          hasMeta
            ? h('div', { class: 'card-body' },
                showWhere ? h('p', { class: 'where' }, whereLabel(card)) : null,
                frontBadges)
            : null,
        ),
      ),
      h('div', { class: 'card-face card-back', 'aria-hidden': 'true' },
        h('div', { class: 'card-frame card-back-frame' },
          h('div', { class: 'card-banner' },
            h('h3', {}, card.name),
            h('span', { class: 'flip-icon', 'aria-hidden': 'true' }, '↺')),
          h('div', { class: 'card-back-body' },
            showWhere ? h('p', { class: 'where' }, whereLabel(card)) : null,
            backBadges,
            card.effects?.immediate
              ? h('div', { class: 'flip-effect' },
                  h('p', { class: 'flip-label' }, 'Immediate'),
                  h('p', {}, card.effects.immediate))
              : null,
            card.effects?.action
              ? h('div', { class: 'flip-effect' },
                  h('p', { class: 'flip-label' }, 'Action'),
                  h('p', {}, card.effects.action))
              : null,
            !card.effects?.immediate && card.summary
              ? h('p', { class: 'flip-summary' }, card.summary)
              : null,
            card.notes ? h('p', { class: 'flip-notes' }, card.notes) : null,
            !card.summary && !card.effects?.immediate && card.known === false
              ? h('p', { class: 'flip-summary' }, 'The card’s face has not been revealed.')
              : null,
          ),
        ),
      ),
    ),
  );

  const front = tile.querySelector('.card-front');
  const back = tile.querySelector('.card-back');
  const backBody = back.querySelector('.card-back-body');
  backBody.addEventListener('wheel', (ev) => {
    const max = backBody.scrollHeight - backBody.clientHeight;
    if (max <= 0) return;
    const unit = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? backBody.clientHeight : 1;
    const delta = ev.deltaY * unit;
    if (!delta) return;
    if ((backBody.scrollTop <= 0 && delta < 0) || (backBody.scrollTop >= max - 1 && delta > 0)) return;
    ev.preventDefault();
    ev.stopPropagation();
    backBody.scrollTop = Math.max(0, Math.min(max, backBody.scrollTop + delta));
  }, { passive: false });

  const toggle = () => {
    const flipped = tile.classList.toggle('is-flipped');
    tile.setAttribute('aria-expanded', String(flipped));
    tile.setAttribute('aria-label', flipped ? `Show front of ${card.name}` : `Show effects for ${card.name}`);
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
  };

  let pointerStart = null;
  tile.addEventListener('pointerdown', (ev) => {
    pointerStart = { x: ev.clientX, y: ev.clientY };
  });
  tile.addEventListener('click', (ev) => {
    const moved = pointerStart && Math.hypot(ev.clientX - pointerStart.x, ev.clientY - pointerStart.y) > 8;
    pointerStart = null;
    if (moved) return;
    // Let the back's text pane scroll without flipping the card shut.
    if (tile.classList.contains('is-flipped') && ev.target.closest('.card-back-body')) return;
    toggle();
  });
  tile.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); return; }
    if (!tile.classList.contains('is-flipped')) return;
    const body = back.querySelector('.card-back-body');
    if (ev.key === 'ArrowDown' || ev.key === 'PageDown') {
      ev.preventDefault();
      body.scrollBy({ top: ev.key === 'PageDown' ? body.clientHeight * 0.8 : 40 });
    } else if (ev.key === 'ArrowUp' || ev.key === 'PageUp') {
      ev.preventDefault();
      body.scrollBy({ top: ev.key === 'PageUp' ? -body.clientHeight * 0.8 : -40 });
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      body.scrollTo({ top: 0 });
    } else if (ev.key === 'End') {
      ev.preventDefault();
      body.scrollTo({ top: body.scrollHeight });
    }
  });
  return tile;
}

function renderStats() {
  const cards = activeCards();
  const held = cards.filter((c) => c.holder).length;
  const withParty = cards.filter((c) => !c.holder && c.location === 'party').length;
  const inDeck = cards.filter((c) => !c.holder && c.location === 'deck').length;
  const elsewhere = cards.length - held - withParty - inDeck;
  const pending = cards.filter((c) => c.effectStatus === 'pending').length;
  const bits = [
    `${cards.length}-card deck`,
    `${held + withParty} with the party`,
  ];
  if (inDeck) bits.push(`${inDeck} still in the deck`);
  if (elsewhere) bits.push(`${elsewhere} elsewhere`);
  if (pending) bits.push(`${pending} effect${pending === 1 ? '' : 's'} pending`);
  const nodes = [];
  bits.forEach((bit, i) => {
    if (i) nodes.push(h('span', { class: 'stat-sep', 'aria-hidden': 'true' }, '✦'));
    nodes.push(h('span', { class: 'stat' }, bit));
  });
  $('#stats').replaceChildren(...nodes);
}

function cardStrip(cards, options) {
  const strip = h('div', { class: 'grid' }, cards.map((c) => cardTile(c, options)));
  const prev = h('button', {
    type: 'button',
    class: 'strip-nav prev',
    'aria-label': 'Scroll cards left',
  }, '‹');
  const next = h('button', {
    type: 'button',
    class: 'strip-nav next',
    'aria-label': 'Scroll cards right',
  }, '›');
  const wrap = h('div', { class: 'strip-wrap' }, prev, strip, next);
  let drag = null;

  const step = () => {
    const card = strip.querySelector('.card');
    return (card?.getBoundingClientRect().width || 210) + 16;
  };
  const updateNav = () => {
    const max = strip.scrollWidth - strip.clientWidth;
    prev.disabled = strip.scrollLeft <= 2;
    next.disabled = max <= 2 || strip.scrollLeft >= max - 2;
  };
  prev.addEventListener('click', () => strip.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => strip.scrollBy({ left: step(), behavior: 'smooth' }));
  strip.addEventListener('scroll', updateNav, { passive: true });
  strip.addEventListener('wheel', (ev) => {
    if (!ev.shiftKey) return;
    const max = strip.scrollWidth - strip.clientWidth;
    if (max <= 0) return;
    ev.preventDefault();
    strip.scrollLeft += ev.deltaY || ev.deltaX;
    updateNav();
  }, { passive: false });
  requestAnimationFrame(updateNav);

  strip.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType !== 'mouse' || ev.button !== 0) return;
    drag = {
      id: ev.pointerId,
      x: ev.clientX,
      y: ev.clientY,
      left: strip.scrollLeft,
      captured: false,
    };
  });

  strip.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.x;
    const dy = ev.clientY - drag.y;
    if (!drag.captured && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      drag.captured = true;
      strip.classList.add('is-dragging');
      try { strip.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
    }
    if (!drag.captured) return;
    ev.preventDefault();
    strip.scrollLeft = drag.left - dx;
  });

  const finish = () => {
    if (!drag) return;
    if (drag.captured) {
      try { strip.releasePointerCapture(drag.id); } catch { /* ignore */ }
      strip.classList.remove('is-dragging');
    }
    drag = null;
  };
  strip.addEventListener('pointerup', finish);
  strip.addEventListener('pointercancel', finish);
  strip.addEventListener('lostpointercapture', finish);
  return wrap;
}

function renderParty(main) {
  const cards = activeCards();

  main.append(h('section', { class: 'band' },
    h('h2', {}, 'The party'),
    state.data.characters.length
      ? h('div', { class: 'heroes' }, state.data.characters.map((ch) => {
          const held = cards.filter((c) => c.holder === ch.id);
          const meta = [ch.class, ch.player && `played by ${ch.player}`].filter(Boolean).join(' · ');
          return h('section', { class: 'hero' },
            h('header', { class: 'hero-head' },
              h('div', {},
                h('h3', {}, ch.name),
                meta ? h('p', { class: 'meta' }, meta) : null),
              h('span', { class: 'count', title: 'Cards held' }, held.length),
            ),
            held.length
              ? cardStrip(held, { showWhere: false })
              : h('p', { class: 'empty' }, 'No cards yet.'),
          );
        }))
      : h('p', { class: 'empty' }, 'No characters yet. Add them in deck.json.'),
  ));

  const locations = [];
  for (const loc of state.data.locations) {
    const here = cards.filter((c) => !c.holder && c.location === loc.id);
    if (!here.length && loc.id !== 'deck') continue;
    const hidden = loc.id === 'deck' && !state.data.deck.showRemaining;
    locations.push(h('section', { class: 'location-panel', 'data-count': here.length },
      h('header', { class: 'location-head' },
        h('h3', {}, loc.name),
        h('span', { class: 'count', title: 'Cards here' }, here.length),
      ),
      hidden
        ? h('p', { class: 'empty' }, `${here.length} card${here.length === 1 ? '' : 's'} remain. Their faces are hidden.`)
        : here.length
          ? h('div', { class: 'location-cards' }, here.map((c) => cardTile(c, { showWhere: false })))
          : h('p', { class: 'empty' }, 'The deck is empty.'),
    ));
  }

  if (locations.length) {
    main.append(h('section', { class: 'band locations-band' },
      h('h2', {}, 'Elsewhere', h('span', { class: 'count' }, cards.filter((c) => !c.holder).length)),
      h('div', { class: 'locations-grid' }, locations),
    ));
  }
}

function renderCards(main) {
  const cards = activeCards();
  const select = h('select', { id: 'filter', 'aria-label': 'Filter by location' },
    h('option', { value: 'all' }, 'Everywhere'),
    h('optgroup', { label: 'Held by' },
      state.data.characters.map((c) => h('option', { value: `char:${c.id}` }, c.name))),
    h('optgroup', { label: 'Locations' },
      state.data.locations.map((l) => h('option', { value: `loc:${l.id}` }, l.name))),
    h('option', { value: 'pending' }, 'Effect pending'),
  );
  select.value = state.filter;
  select.addEventListener('change', () => { state.filter = select.value; render(); });

  const hideDeck = !state.data.deck.showRemaining;
  const shown = cards
    .filter((c) => {
      if (hideDeck && !c.holder && c.location === 'deck') return false;
      if (state.filter === 'all') return true;
      if (state.filter === 'pending') return c.effectStatus === 'pending';
      return whereKey(c) === state.filter;
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
      || whereLabel(a).localeCompare(whereLabel(b), 'en', { sensitivity: 'base' }));

  main.append(h('section', { class: 'band' },
    h('div', { class: 'band-head' },
      h('h2', {}, 'Every card', h('span', { class: 'count' }, shown.length)),
      h('label', { class: 'filter' }, 'Show ', select)),
    shown.length
      ? h('div', { class: 'grid' }, shown.map((c) => cardTile(c)))
      : h('p', { class: 'empty' }, 'Nothing matches that filter.'),
  ));
}

function renderEffects(main) {
  const cards = activeCards()
    .filter((c) => c.effects?.immediate)
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
  if (!cards.length) return;
  main.append(h('section', { class: 'band effects-band' },
    h('h2', {}, 'Card effects', h('span', { class: 'count' }, cards.length)),
    h('p', { class: 'lede' }, 'Immediate effects when drawn, and the action the card can take as a magic item.'),
    h('div', { class: 'effects' }, cards.map((c) => h('details', { class: 'effect' },
      h('summary', {},
        h('span', { class: 'effect-name' }, c.name),
        h('span', { class: 'effect-where' }, whereLabel(c))),
      h('div', { class: 'effect-body' },
        h('p', {}, h('strong', {}, 'Immediate: '), c.effects.immediate),
        h('p', {}, h('strong', {}, 'Action: '), c.effects.action),
      ),
    ))),
  ));
}

function renderRumours(main) {
  const rumours = state.data.rumours ?? [];
  if (!rumours.length) return;
  main.append(h('section', { class: 'band rumours-band' },
    h('h2', {}, 'What we have heard', h('span', { class: 'count' }, rumours.length)),
    h('p', { class: 'lede' }, 'Facts and rumours about cards we have not fully identified or located.'),
    h('ul', { class: 'rumours' }, rumours.map((r) => h('li', {},
      h('strong', { class: 'rumour-card' }, r.card),
      h('span', { class: 'rumour-fact' }, r.fact),
    ))),
  ));
}

function render() {
  document.title = `Deck of Many Things · ${state.data.party.name}`;
  $('#party-name').textContent = state.data.party.name;
  $('#tagline').textContent = state.data.party.tagline || '';
  renderStats();

  $('#tab-party').setAttribute('aria-selected', String(state.view === 'party'));
  $('#tab-cards').setAttribute('aria-selected', String(state.view === 'cards'));

  const main = $('#main');
  main.replaceChildren();
  if (state.view === 'party') renderParty(main);
  else renderCards(main);
  renderEffects(main);
  renderRumours(main);
}

/* ---------- boot ---------- */

function wire() {
  $('#tab-party').addEventListener('click', () => { state.view = 'party'; render(); });
  $('#tab-cards').addEventListener('click', () => { state.view = 'cards'; render(); });
}

async function boot() {
  wire();
  try {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();
  } catch (err) {
    $('#main').replaceChildren(h('p', { class: 'empty' }, `Couldn't load ${DATA_URL} (${err.message}).`));
    return;
  }
  render();
}

boot();
