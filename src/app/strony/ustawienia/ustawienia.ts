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
  readonly pozycjeMapy: Record<KodJezyka, { x: number; y: number }> = {
    pl: { x: 55, y: 29 }, en: { x: 48, y: 27 }, es: { x: 45, y: 38 },
    fr: { x: 51, y: 34 }, hi: { x: 68, y: 51 }, zh: { x: 75, y: 35 }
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
