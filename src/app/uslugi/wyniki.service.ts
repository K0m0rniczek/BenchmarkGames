import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface WynikReakcji {
  czas: number;
  data: string;
}

@Injectable({ providedIn: 'root' })
export class WynikiService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly klucz = 'benchmarkgames-wyniki-reakcji-v1';

  readonly wyniki = signal<WynikReakcji[]>(this.odczytaj());

  dodajWynik(czas: number): void {
    if (!Number.isFinite(czas) || czas <= 0) return;

    const noweWyniki = [
      ...this.wyniki(),
      { czas: Math.round(czas), data: new Date().toISOString() }
    ].slice(-100);

    this.wyniki.set(noweWyniki);
    this.zapisz(noweWyniki);
  }

  private odczytaj(): WynikReakcji[] {
    if (!isPlatformBrowser(this.platformId)) return [];

    try {
      const zapis = localStorage.getItem(this.klucz);
      if (!zapis) return [];

      const dane: unknown = JSON.parse(zapis);
      if (!Array.isArray(dane)) return [];

      return dane.filter((element): element is WynikReakcji => {
        if (typeof element !== 'object' || element === null) return false;
        if (!('czas' in element) || !('data' in element)) return false;

        return typeof element.czas === 'number'
          && Number.isFinite(element.czas)
          && element.czas > 0
          && typeof element.data === 'string'
          && Number.isFinite(Date.parse(element.data));
      }).slice(-100);
    } catch {
      return [];
    }
  }

  private zapisz(wyniki: WynikReakcji[]): void {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      localStorage.setItem(this.klucz, JSON.stringify(wyniki));
    } catch {
      // Brak miejsca lub blokada pamięci przeglądarki nie powinna zatrzymać gry.
    }
  }
}
