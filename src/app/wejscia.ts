import { animate, stagger } from 'motion';

type Klatki = Parameters<typeof animate>[1];

// Każdy rodzaj elementu pojawia się inaczej. Strona główna ma własne animacje.
const WEJSCIA: [string, Klatki][] = [
  ['main h1, .naglowek-podstrony', { opacity: [0, 1], y: [-24, 0] }],
  ['.karta-katalogu, .kafelek-stat', { opacity: [0, 1], scale: [0.85, 1] }],
  ['details, .ustawienia-sekcja', { opacity: [0, 1], y: [28, 0] }],
  ['.historia, .panel-glowny, .lista-panel', { opacity: [0, 1] }]
];

export function animujWejscia(strona: ParentNode): void {
  if (document.documentElement.classList.contains('ograniczone-animacje') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const [selektor, klatki] of WEJSCIA) {
    const elementy = strona.querySelectorAll(selektor);
    if (elementy.length) animate(elementy, klatki, { duration: 0.5, delay: stagger(0.07) });
  }
}
