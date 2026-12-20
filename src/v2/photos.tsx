import type { ImgHTMLAttributes } from 'react'

/* Photos retouchées (public/img/p) : un étalonnage commun, chaque cadrage exporté
   en plusieurs largeurs. Le navigateur choisit la plus petite qui suffit (srcset + sizes).
   Suffixes : -l paysage, -p portrait 4:5, -s carré. */
export const PHOTOS = {
  'terrasse-l':  { w: 1980, h: 1229, tailles: [480, 800, 1200, 1600, 1980] },
  'terrasse-p':  { w: 1188, h: 1480, tailles: [480, 800, 1188] },
  'soir-l':      { w: 1600, h: 1172, tailles: [480, 800, 1087, 1600] },
  'soir-p':      { w: 1087, h: 1447, tailles: [480, 800, 1087] },
  'jour-p':      { w: 1440, h: 1791, tailles: [480, 800, 1200, 1440] },
  'lounge-l':    { w: 1600, h: 1128, tailles: [480, 800, 1200, 1600] },
  'lounge-p':    { w: 950,  h: 1187, tailles: [480, 800] },
  'cocktails-l': { w: 2000, h: 1360, tailles: [480, 800, 1200, 1600, 2000] },
  'cocktails-p': { w: 1600, h: 2000, tailles: [480, 800, 1200, 1600] },
  'devanture-l': { w: 2400, h: 1108, tailles: [480, 800, 1200, 1600, 2000] },
  'grill-l':     { w: 1920, h: 1080, tailles: [480, 800, 1200, 1600, 1920] },
  'cote-l':      { w: 1920, h: 1016, tailles: [480, 800, 1200, 1600, 1920] },
  'tartare-p':   { w: 1264, h: 1572, tailles: [480, 800, 1200] },
  'poulpe-p':    { w: 928,  h: 936,  tailles: [480, 800] },
  'saumon-p':    { w: 1600, h: 1991, tailles: [480, 800, 1200, 1600] },
  'grillades-l': { w: 1600, h: 1280, tailles: [480, 800, 1200, 1600] },
  'grillades-p': { w: 1280, h: 1600, tailles: [480, 800, 1200] },
  'cesar-p':     { w: 1392, h: 1735, tailles: [480, 800, 1200, 1392] },
  'burger-l':    { w: 1504, h: 1128, tailles: [480, 800, 1200, 1504] },
  'cordon-l':    { w: 1536, h: 1128, tailles: [480, 800, 1200, 1536] },
  'cordon-p':    { w: 896,  h: 1128, tailles: [480, 800] },
  'burrata-l':   { w: 1600, h: 1008, tailles: [480, 800, 1200, 1600] },
  'burrata-s':   { w: 704,  h: 708,  tailles: [480, 704] },
} as const

export type Photo = keyof typeof PHOTOS

const fichier = (p: Photo, w: number) => `/img/p/${p}-${w}.webp`

/* la plus petite largeur disponible au moins égale à « min » (ou la plus grande) */
export function src(p: Photo, min = 800) {
  const t = PHOTOS[p].tailles
  return fichier(p, t.find(w => w >= min) ?? t[t.length - 1])
}

export const srcSet = (p: Photo) => PHOTOS[p].tailles.map(w => `${fichier(p, w)} ${w}w`).join(', ')

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & { p: Photo; sizes: string }

/* <img> responsive : dimensions intrinsèques fournies (aucun saut de mise en page),
   décodage asynchrone, chargement différé sauf demande contraire */
export function Img({ p, sizes, alt = '', loading = 'lazy', ...rest }: Props) {
  const { w, h } = PHOTOS[p]
  return (
    <img src={src(p)} srcSet={srcSet(p)} sizes={sizes} width={w} height={h}
         alt={alt} loading={loading} decoding="async" {...rest} />
  )
}
