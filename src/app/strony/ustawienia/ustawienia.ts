import { Component, computed, inject, signal } from '@angular/core';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { UstawieniaService } from '../../uslugi/ustawienia.service';
import { JezykService, type KodJezyka } from '../../uslugi/jezyk.service';

@Component({
  selector: 'app-ustawienia',
  imports: [Nawigacja],
  templateUrl: './ustawienia.html',
  styleUrl: './ustawienia.css'
})
export class Ustawienia {
  readonly ustawienia = inject(UstawieniaService);
  readonly tl = inject(JezykService);
  readonly podswietlonyJezyk = signal<KodJezyka | null>(null);
  readonly opcjaPodgladu = computed(() => this.tl.opcje.find(opcja => opcja.kod === (this.podswietlonyJezyk() ?? this.tl.jezyk())) ?? this.tl.opcje[0]);
  // Przybliżone położenie państw na podkładzie mapy politycznej świata.
  readonly pozycjeMapy: Record<KodJezyka, { x: number; y: number }> = {
    // x = (długość + 180) / 360, y = (85 - szerokość) / 143 — zgodnie z mapa-swiata.svg
    pl: { x: 56.9, y: 21 }, en: { x: 47.8, y: 17.5 }, es: { x: 47.2, y: 35.7 },
    fr: { x: 50.8, y: 26.6 }, hi: { x: 71.7, y: 44 }, zh: { x: 79.2, y: 35 }
  };

  podgladJezyka(kod: KodJezyka | null): void { this.podswietlonyJezyk.set(kod); }
  wybierzJezyk(kod: KodJezyka): void { this.tl.ustaw(kod); this.podswietlonyJezyk.set(kod); }

  zmienMotyw(event: Event): void {
    this.ustawienia.ustawTrybCiemny((event.target as HTMLInputElement).checked);
  }

  zmienAnimacje(event: Event): void {
    this.ustawienia.ustawOgraniczenieAnimacji((event.target as HTMLInputElement).checked);
  }
}
