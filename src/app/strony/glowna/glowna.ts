import { Component, inject, ElementRef, afterNextRender } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KaruzelaGier } from '../../wspolne/karuzela-gier/karuzela-gier';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { Aktualnosci } from '../../wspolne/aktualnosci/aktualnosci';
import confetti from 'canvas-confetti';
import { animate, inView } from 'motion';
import { JezykService } from '../../uslugi/jezyk.service';

@Component({
  selector: 'app-glowna',
  imports: [RouterLink, Nawigacja, Aktualnosci, KaruzelaGier],
  templateUrl: './glowna.html',
  styleUrl: './glowna.css'
})
export class Glowna {
  private readonly strona = inject<ElementRef<HTMLElement>>(ElementRef);

  // Motion: sekcje wjeżdżają, gdy pojawią się na ekranie.
  private readonly wjazd = afterNextRender(() => {
    if (document.documentElement.classList.contains('ograniczone-animacje') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const el of this.strona.nativeElement.querySelectorAll<HTMLElement>('.hero, .sekcja-gier, .dolny-pasek, .aktualnosci')) {
      inView(el, () => { animate(el, { opacity: [0, 1], y: [40, 0] }, { duration: 0.6 }); }, { amount: 0.15 });
    }
  });

  // canvas-confetti: świąteczny wystrzał po kliknięciu życzeń.
  swietuj(): void {
    if (document.documentElement.classList.contains('ograniczone-animacje')) return;
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.3 }, colors: ['#c8202f', '#1f6b43', '#f4c542', '#ffffff'], disableForReducedMotion: true });
  }

  readonly tl = inject(JezykService);
}
