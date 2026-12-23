import { Component, OnDestroy, OnInit, inject, signal, ElementRef, afterNextRender } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MiniGra, WSZYSTKIE_GRY } from '../../dane/gry';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { Aktualnosci } from '../../wspolne/aktualnosci/aktualnosci';
import confetti from 'canvas-confetti';
import { animate, inView } from 'motion';
import { JezykService } from '../../uslugi/jezyk.service';

@Component({
  selector: 'app-glowna',
  imports: [RouterLink, Nawigacja, Aktualnosci],
  templateUrl: './glowna.html',
  styleUrl: './glowna.css'
})
export class Glowna implements OnInit, OnDestroy {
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
  readonly widoczneGry = signal<MiniGra[]>([]);
  readonly losowaMinigra = signal<MiniGra>(WSZYSTKIE_GRY[1]);
  readonly uruchamianaGra = signal<string | null>(null);
  readonly zmianaZestawu = signal(false);

  private zegar: ReturnType<typeof setTimeout> | undefined;
  private opoznienie: ReturnType<typeof setTimeout> | undefined;
  private przejscieTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    this.losujGry();
    this.zaplanujLosowanie();
  }

  ngOnDestroy(): void {
    if (this.zegar) clearTimeout(this.zegar);
    if (this.opoznienie) clearTimeout(this.opoznienie);
    if (this.przejscieTimer) clearTimeout(this.przejscieTimer);
  }

  otworzGre(gra: MiniGra): void {
    if (this.uruchamianaGra()) return;

    this.uruchamianaGra.set(gra.slug);
    this.opoznienie = setTimeout(() => {
      void this.router.navigate(['/gra', gra.slug]);
    }, 220);
  }

  private losujGry(): void {
    // Fisher–Yates: każda kolejność jest równie prawdopodobna.
    const pula = [...WSZYSTKIE_GRY];
    for (let i = pula.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pula[i], pula[j]] = [pula[j], pula[i]];
    }
    const wybrane = pula.slice(0, 4);
    const pozostale = pula.slice(4);

    this.widoczneGry.set(wybrane);
    this.losowaMinigra.set(pozostale[Math.floor(Math.random() * pozostale.length)]);
  }

  private zaplanujLosowanie(): void {
    this.zegar = setTimeout(() => {
      this.zmianaZestawu.set(true);
      this.przejscieTimer = setTimeout(() => {
        this.losujGry();
        this.zmianaZestawu.set(false);
        this.zaplanujLosowanie();
      }, 280);
    }, 20000 + Math.floor(Math.random() * 10001));
  }
}
