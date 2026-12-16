import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface WynikReakcji {
  czas: number;
  data: string;
}

export interface WynikPisania {
  wpm: number;
  dokladnosc: number;
  bledy: number;
  czasMs: number;
  dlugosc: string;
  data: string;
}

@Injectable({ providedIn: 'root' })
export class WynikiService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly klucz = 'benchmarkgames-wyniki-reakcji-v1';
  private readonly kluczPisania = 'benchmarkgames-wyniki-pisania-v1';

  readonly wyniki = signal<WynikReakcji[]>(this.odczytaj<WynikReakcji[]>(this.klucz, []));
  readonly wynikiPisania = signal<WynikPisania[]>(this.odczytaj<WynikPisania[]>(this.kluczPisania, []));

  dodajWynik(czas: number): void {
    if (!Number.isFinite(czas) || czas <= 0) return;
    const noweWyniki = [...this.wyniki(), { czas: Math.round(czas), data: new Date().toISOString() }].slice(-100);
    this.wyniki.set(noweWyniki);
    this.zapisz(this.klucz, noweWyniki);
  }

  dodajWynikPisania(wynik: Omit<WynikPisania, 'data'>): void {
    if (!Number.isFinite(wynik.wpm) || !Number.isFinite(wynik.dokladnosc) ||
        !Number.isFinite(wynik.bledy) || !Number.isFinite(wynik.czasMs)) return;
    const nowe = [...this.wynikiPisania(), { ...wynik, data: new Date().toISOString() }].slice(-100);
    this.wynikiPisania.set(nowe);
    this.zapisz(this.kluczPisania, nowe);
  }

  private odczytaj<T>(klucz: string, domyslne: T): T {
    if (!isPlatformBrowser(this.platformId)) return domyslne;
    try {
      const zapis = localStorage.getItem(klucz);
      return zapis ? JSON.parse(zapis) as T : domyslne;
    } catch { return domyslne; }
  }

  private zapisz(klucz: string, wartosc: unknown): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try { localStorage.setItem(klucz, JSON.stringify(wartosc)); }
    catch { /* Brak miejsca lub blokada pamięci nie powinna zatrzymać gry. */ }
  }
}
