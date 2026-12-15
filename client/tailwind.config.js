/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        dm: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        nb: {
          // --nb-accent / --nb-accent-dark are set per "mode" by Navbar.jsx
          accent: 'var(--nb-accent, #06A3DA)',
          dark: 'var(--nb-accent-dark, #0484B8)',
          navy: '#0B1F3F',
          coral: '#F57E57',
          'tint-sm': 'color-mix(in srgb, var(--nb-accent, #06A3DA) 6%, transparent)',
          tint: 'color-mix(in srgb, var(--nb-accent, #06A3DA) 10%, transparent)',
          'tint-lg': 'color-mix(in srgb, var(--nb-accent, #06A3DA) 18%, transparent)',
        },
      },
      backgroundImage: {
        'nb-grad': 'linear-gradient(135deg, var(--nb-accent, #06A3DA), var(--nb-accent-dark, #0484B8))',
        'nb-grad-hot': 'linear-gradient(135deg, #F57E57, #d05c35)',
        'nb-soft':
          'linear-gradient(135deg, color-mix(in srgb, var(--nb-accent, #06A3DA) 8%, transparent), rgba(245,126,87,.05))',
      },
      boxShadow: {
        'nb-brand': '0 4px 14px rgba(11,31,63,.22)',
        'nb-ring': '0 0 0 4px color-mix(in srgb, var(--nb-accent, #06A3DA) 14%, transparent)',
        'nb-focus': '0 0 0 4px color-mix(in srgb, var(--nb-accent, #06A3DA) 14%, transparent)',
        'nb-focus-dark': '0 0 0 4px color-mix(in srgb, var(--nb-accent, #06A3DA) 22%, transparent)',
      },
      keyframes: {
        apptModalFadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        apptModalSlideUp: {
          from: { transform: 'translateY(28px) scale(.97)', opacity: '0' },
          to: { transform: 'translateY(0) scale(1)', opacity: '1' },
        },
        itemSlideIn: { from: { opacity: '0', transform: 'translateX(-6px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        pdItemIn: { from: { opacity: '0', transform: 'translateY(5px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        statusPulse: {
          '0%, 100%': { boxShadow: '0 0 0 3px rgba(34,197,94,.18)' },
          '50%': { boxShadow: '0 0 0 5px rgba(34,197,94,.08)' },
        },
        sosSirenTilt: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '15%': { transform: 'rotate(-9deg)' },
          '30%': { transform: 'rotate(9deg)' },
          '45%': { transform: 'rotate(-5deg)' },
          '60%': { transform: 'rotate(5deg)' },
          '75%': { transform: 'rotate(0deg)' },
        },
        sosPulse: {
          '0%': { transform: 'scale(1)', opacity: '.9' },
          '75%, 100%': { transform: 'scale(1.45)', opacity: '0' },
        },
        sosOverlayIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        sosModalIn: {
          from: { opacity: '0', transform: 'translateY(16px) scale(.97)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        sosStepPulse: {
          '0%, 100%': { boxShadow: '0 0 0 4px rgba(239,68,68,.18)' },
          '50%': { boxShadow: '0 0 0 7px rgba(239,68,68,.08)' },
        },
        sosDrive: { '0%, 100%': { left: '14px' }, '50%': { left: 'calc(100% - 36px)' } },
        botBob: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-2px)' } },
        aiPulse: {
          '0%': { transform: 'scale(1)', opacity: '.8' },
          '80%, 100%': { transform: 'scale(1.5)', opacity: '0' },
        },
      },
      animation: {
        apptFade: 'apptModalFadeIn .22s cubic-bezier(.16,1,.3,1)',
        apptSlide: 'apptModalSlideUp .28s cubic-bezier(.16,1,.3,1)',
        apptSubFade: 'apptModalFadeIn .2s ease-out',
        apptSubSlide: 'apptModalSlideUp .2s ease-out',
        // "backwards" (not "both") so hover transforms still work after the intro animation ends
        itemIn: 'itemSlideIn 280ms cubic-bezier(.22,1,.36,1) backwards',
        pdIn: 'pdItemIn 300ms cubic-bezier(.22,1,.36,1) backwards',
        statusPulse: 'statusPulse 2.5s ease-in-out infinite',
        sirenTilt: 'sosSirenTilt 3s ease-in-out infinite',
        sosPulse: 'sosPulse 2.4s cubic-bezier(.215,.61,.355,1) infinite',
        sosOverlayIn: 'sosOverlayIn .22s ease both',
        sosModalIn: 'sosModalIn .26s cubic-bezier(.22,1,.36,1) both',
        sosStepPulse: 'sosStepPulse 1.4s ease-in-out infinite',
        sosDrive: 'sosDrive 3.2s ease-in-out infinite',
        botBob: 'botBob 3s ease-in-out infinite',
        aiPulse: 'aiPulse 2.2s ease-out infinite',
      },
    },
  },
  plugins: [],
};