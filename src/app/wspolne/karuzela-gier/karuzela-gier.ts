import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { animate } from 'motion';
import { WSZYSTKIE_GRY } from '../../dane/gry';
import { JezykService } from '../../uslugi/jezyk.service';

const POLA = 5;
const KROK = 360 / POLA;
const mod = (a: number, n: number) => ((a % n) + n) % n;
// Pole zmienia grę, gdy przechodzi przez tył koła.
const graNaPolu = (pole: number, kat: number) =>
  mod(pole + POLA * Math.floor((kat + pole * KROK + 180) / 360), WSZYSTKIE_GRY.length);

@Component({ selector: 'app-karuzela-gier', imports: [RouterLink], templateUrl: './karuzela-gier.html', styleUrl: './karuzela-gier.css' })
export class KaruzelaGier implements OnDestroy {
  readonly tl = inject(JezykService);
  private readonly kat = signal(0);
  readonly losuje = signal(false);
  readonly wylosowana = signal(false);
  wstrzymana = false;
  private obrot?: ReturnType<typeof animate>;
  readonly pola = computed(() => Array.from({ length: POLA }, (_, pole) => {
    const stopnie = this.kat() + pole * KROK;
    const rad = stopnie * Math.PI / 180;
    return {
      gra: WSZYSTKIE_GRY[graNaPolu(pole, this.kat())],
      x: Math.sin(rad),
      z: Math.cos(rad), // 1 = z przodu, -1 = z tyłu
      warstwa: 200 + Math.round(Math.cos(rad) * 100),
      skala: 0.8 + Math.cos(rad) * 0.2,
      // Z tyłu karta znika, więc podmiana gry nie mignie.
      widocznosc: Math.min(1, (Math.cos(rad) + 1) * 2.5),
      naFroncie: Math.abs(mod(stopnie + 180, 360) - 180) < KROK / 2
    };
  }));
  readonly gornaGra = computed(() => this.pola().find(p => p.naFroncie)!.gra);

  // Co chwilę płynnie przesuwa o jedno miejsce, więc jedna gra zawsze stoi z przodu.
  private readonly zegar = setInterval(() => {
    if (this.spokoj() || this.wstrzymana || this.losuje() || this.wylosowana()) return;
    const cel = (Math.round(this.kat() / KROK) - 1) * KROK;
    this.obrot = animate(this.kat(), cel, { duration: 1.2, ease: 'easeInOut', onUpdate: v => this.kat.set(v) });
  }, 3000);

  private spokoj(): boolean {
    return document.documentElement.classList.contains('ograniczone-animacje') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  losuj(): void {
    if (this.losuje()) return;
    const cel = Math.floor(Math.random() * WSZYSTKIE_GRY.length);
    // Co najmniej 4 pełne obroty, potem pierwszy przystanek z wylosowaną grą z przodu.
    let s = Math.ceil(-this.kat() / KROK) + 4 * POLA;
    while (graNaPolu(mod(s, POLA), -s * KROK) !== cel) s++;
    const koniec = () => { this.losuje.set(false); this.wylosowana.set(true); };
    this.obrot?.stop();
    this.wylosowana.set(false);
    this.losuje.set(true);
    if (this.spokoj()) { this.kat.set(-s * KROK); koniec(); return; }
    this.obrot = animate(this.kat(), -s * KROK, {
      duration: 6,
      ease: [0.4, 0, 0.1, 1], // rozpędza się, potem długo hamuje
      onUpdate: v => this.kat.set(v),
      onComplete: () => { this.kat.set(-s * KROK); koniec(); }
    });
  }

  ngOnDestroy(): void {
    clearInterval(this.zegar);
    this.obrot?.stop();
  }
}
