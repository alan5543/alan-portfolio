import type { SVGProps } from 'react'

/** One authored icon family: 20px grid, 1.6 stroke, round joins. */
const base = (p: SVGProps<SVGSVGElement>) => ({
  width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, ...p,
})

export const IconSearch = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4.5 4.5" /></svg>
)
export const IconSun = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><circle cx="10" cy="10" r="3.6" /><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" /></svg>
)
export const IconMoon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M16.5 12.4A7 7 0 0 1 7.6 3.5a7 7 0 1 0 8.9 8.9Z" /></svg>
)
export const IconDoc = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M5 2.5h6.5L15 6v11.5H5z" /><path d="M11.5 2.5V6H15M7.5 10h5M7.5 13h5" /></svg>
)
export const IconMail = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><rect x="2.5" y="4.5" width="15" height="11" rx="1.5" /><path d="m3 5.5 7 5.5 7-5.5" /></svg>
)
export const IconGithub = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M7.5 16.5c-3.5 1-3.5-1.8-5-2.3M12.5 18.5v-2.8a2.5 2.5 0 0 0-.7-1.9c2.3-.3 4.7-1.1 4.7-5a3.9 3.9 0 0 0-1-2.7 3.6 3.6 0 0 0-.1-2.7s-.9-.3-2.9 1a9.9 9.9 0 0 0-5.2 0c-2-1.3-2.9-1-2.9-1a3.6 3.6 0 0 0-.1 2.7 3.9 3.9 0 0 0-1 2.7c0 3.9 2.4 4.7 4.7 5a2.5 2.5 0 0 0-.7 1.9v2.8" /></svg>
)
export const IconLinkedin = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><rect x="2.5" y="2.5" width="15" height="15" rx="2" /><path d="M6.5 8.5v5M6.5 6v.01M9.5 13.5v-5M9.5 10.5a2 2 0 0 1 4 0v3" /></svg>
)
export const IconPhone = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M4 2.5h3l1.5 4-2 1.2a9 9 0 0 0 5.8 5.8l1.2-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A14.5 14.5 0 0 1 2.5 4.1 1.5 1.5 0 0 1 4 2.5Z" /></svg>
)
export const IconArrow = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M4 10h12M11 5l5 5-5 5" /></svg>
)
export const IconExternal = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base({ width: 11, height: 11, ...p })}><path d="M8 3H3.5v13.5H17V12M11 3h6v6M17 3l-8 8" /></svg>
)
export const IconList = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M3 5h14M3 10h14M3 15h9" /></svg>
)
export const IconClose = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="m5 5 10 10M15 5 5 15" /></svg>
)
export const IconGraph = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><circle cx="5" cy="6" r="2" /><circle cx="15" cy="5" r="2" /><circle cx="11" cy="15" r="2" /><path d="M6.9 6.5 13 5.3M6 7.8l4 5.5M14.4 6.9l-2.6 6.2" /></svg>
)
export const IconHistory = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}><path d="M3 10a7 7 0 1 0 2-4.9M3 3.5v3h3M10 6.5V10l2.5 2" /></svg>
)

/** Atlas mark: a wire globe assembled from facets, the living-wiki cousin of the encyclopedia globe. */
export function AtlasMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <circle cx="16" cy="16" r="13.2" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="16" cy="16" rx="6" ry="13.2" stroke="currentColor" strokeWidth="1.1" />
      <path d="M3.4 12h25.2M3.4 20h25.2" stroke="currentColor" strokeWidth="1.1" />
      <path d="M16 2.8v26.4" stroke="currentColor" strokeWidth="1.1" />
      <path d="M22 6.5 26.2 10l-4.6 1.6z" fill="var(--marker)" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
}
