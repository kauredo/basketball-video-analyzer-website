/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      colors: {
        // The one accent, for pause and playback only. Rust on paper, orange
        // on ink, never swapped. Buttons are ink, not accent.
        primary: {
          400: "#FF964F", // orange, on ink. Ink text on it, never white.
          500: "#AD430D", // rust, on paper. White on it 5.86:1.
          600: "#8E360A", // rust pressed and hover, as in the app's light theme.
        },
        court: {
          wood: "#D4A574",
          line: "#FFFFFF",
          net: "#E8E8E8",
        },
        // Scorebook paper and ink under the old scale's names; each stop's job is beside it.
        warm: {
          50: "#F6F2EA", // paper. The page ground.
          100: "#EDE7DB", // paper-2. The alternate band. 1.10:1 against paper.
          200: "#E5DFD1", // fills that are not functional: stripes, inline code.
          300: "#DED5C4", // rule. The hairline on every band edge.
          400: "#BFB39C", // rule-2. Second weight, and the court line work.
          500: "#A39880", // between the rule and the micro-label. Non-text only.
          600: "#8B8272", // tx-3, micro-labels. 3.40:1 on paper: NOT body copy.
          700: "#5C5648", // tx-2. Body and secondary copy, 6.53:1 on paper.
          800: "#3B372E", // between the body ink and the headline.
          900: "#1B1813", // tx. Headline and primary ink, 15.85:1 on paper.
          950: "#100E0B", // the deepest ink. Reserved.
        },
        // The app's dark tones, for the ink bands and the drawings of the app.
        ink: {
          raised: "#23201A", // a raised surface or a hover on ink.
          rule: "#37322A", // the hairline on ink.
          "rule-2": "#4A443A", // the stronger rule on ink: outlines, keycaps.
        },
      },
      fontFamily: {
        display: [
          "Space Grotesk Variable",
          "Space Grotesk",
          "SF Pro Display",
          "system-ui",
          "sans-serif",
        ],
        body: ["DM Sans Variable", "DM Sans", "SF Pro Text", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SF Mono", "Consolas", "monospace"],
      },
      spacing: {
        18: "4.5rem",
        88: "22rem",
        128: "32rem",
      },
      maxWidth: {
        "8xl": "88rem",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
