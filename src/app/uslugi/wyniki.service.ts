import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface WynikReakcji {
  czas: number;
  data: string;
}
export interface WynikCelnosci {
  czas: number;
  trafienia: number;
  pudla: number;
  dokladnosc: number;
  sredniaMiedzyKlikami?: number;
  data: string;
}
export interface WynikPisania {
  wpm: number;
  dokladnosc: number;
  bledy: number;
  czas: number;
  data: string;
}

@Injectable({ providedIn: 'root' })
export class WynikiService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly klucz = 'benchmarkgames-wyniki-reakcji-v1';
  private readonly kluczCelnosci = 'benchmarkgames-wyniki-celnosci-v1';
  private readonly kluczPisania = 'benchmarkgames-wyniki-pisania-v1';

  readonly wyniki = signal<WynikReakcji[]>(this.odczytaj());
  readonly wynikiCelnosci = signal<WynikCelnosci[]>(this.odczytajCelnosci());
  readonly wynikiPisania = signal<WynikPisania[]>(this.odczytajPisania());

  dodajWynik(czas: number): void {
    if (!Number.isFinite(czas) || czas <= 0) return;

    const noweWyniki = [
      ...this.wyniki(),
      { czas: Math.round(czas), data: new Date().toISOString() }
    ].slice(-100);

    this.wyniki.set(noweWyniki);
    this.zapisz(noweWyniki);
  }

  dodajWynikCelnosci(czas: number, trafienia: number, pudla: number, sredniaMiedzyKlikami: number): void {
    if (!Number.isFinite(czas) || czas <= 0) return;
    const poprawneTrafienia = Math.max(0, Math.round(trafienia));
    const poprawnePudla = Math.max(0, Math.round(pudla));
    const wszystkieKlikniecia = poprawneTrafienia + poprawnePudla;
    const dokladnosc = wszystkieKlikniecia ? Math.round(poprawneTrafienia / wszystkieKlikniecia * 100) : 100;
    const noweWyniki = [...this.wynikiCelnosci(), {
      czas: Math.round(czas), trafienia: poprawneTrafienia, pudla: poprawnePudla,
      dokladnosc,
      sredniaMiedzyKlikami: Number.isFinite(sredniaMiedzyKlikami) ? Math.max(0, Math.round(sredniaMiedzyKlikami)) : 0,
      data: new Date().toISOString()
    }].slice(-100);
    this.wynikiCelnosci.set(noweWyniki);
    this.zapiszCelnosci(noweWyniki);
  }

  dodajWynikPisania(wpm: number, dokladnosc: number, bledy: number, czas: number): void {
    if (!Number.isFinite(wpm) || !Number.isFinite(dokladnosc) || !Number.isFinite(czas) || czas <= 0) return;
    const noweWyniki = [...this.wynikiPisania(), {
      wpm: Math.max(0, Math.round(wpm)),
      dokladnosc: Math.max(0, Math.min(100, Math.round(dokladnosc))),
      bledy: Math.max(0, Math.round(bledy)),
      czas: Math.round(czas),
      data: new Date().toISOString()
    }].slice(-100);
    this.wynikiPisania.set(noweWyniki);
    this.zapiszPisania(noweWyniki);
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

  private odczytajCelnosci(): WynikCelnosci[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      const zapis = localStorage.getItem(this.kluczCelnosci);
      if (!zapis) return [];
      const dane: unknown = JSON.parse(zapis);
      if (!Array.isArray(dane)) return [];
      return dane.filter((element): element is WynikCelnosci => {
        if (typeof element !== 'object' || element === null) return false;
        if (!('czas' in element) || !('trafienia' in element) || !('pudla' in element)
          || !('dokladnosc' in element) || !('data' in element)) return false;
        return typeof element.czas === 'number' && element.czas > 0
          && typeof element.trafienia === 'number' && typeof element.pudla === 'number'
          && typeof element.dokladnosc === 'number'
          && (!('sredniaMiedzyKlikami' in element) || typeof element.sredniaMiedzyKlikami === 'number')
          && typeof element.data === 'string' && Number.isFinite(Date.parse(element.data));
      }).slice(-100);
    } catch {
      return [];
    }
  }

  private zapiszCelnosci(wyniki: WynikCelnosci[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try { localStorage.setItem(this.kluczCelnosci, JSON.stringify(wyniki)); }
    catch { /* Pamięć może być niedostępna. */ }
  }

  private odczytajPisania(): WynikPisania[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      const zapis = localStorage.getItem(this.kluczPisania);
      if (!zapis) return [];
      const dane: unknown = JSON.parse(zapis);
      if (!Array.isArray(dane)) return [];
      return dane.filter((element): element is WynikPisania => {
        if (typeof element !== 'object' || element === null) return false;
        if (!('wpm' in element) || !('dokladnosc' in element) || !('bledy' in element)
          || !('czas' in element) || !('data' in element)) return false;
        return typeof element.wpm === 'number' && typeof element.dokladnosc === 'number'
          && typeof element.bledy === 'number' && typeof element.czas === 'number'
          && element.czas > 0 && typeof element.data === 'string'
          && Number.isFinite(Date.parse(element.data));
      }).slice(-100);
    } catch {
      return [];
    }
  }

  private zapiszPisania(wyniki: WynikPisania[]): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try { localStorage.setItem(this.kluczPisania, JSON.stringify(wyniki)); }
    catch { /* Pamięć może być niedostępna. */ }
  }
}
