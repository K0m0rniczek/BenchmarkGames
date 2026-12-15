import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface HistoriaWyzwania {
  id: string;
  data: string;
  nazwyGier: string[];
  liczbaGier: number;
  testowe: boolean;
  przypiete: boolean;
}

@Injectable({ providedIn: 'root' })
export class WyzwaniaService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly klucz = 'benchmarkgames-historia-wyzwan-v1';
  readonly historia = signal<HistoriaWyzwania[]>(this.odczytaj());

  dodajUkonczone(nazwyGier: string[], testowe: boolean): void {
    if (!isPlatformBrowser(this.platformId) || !nazwyGier.length) return;
    const wpis: HistoriaWyzwania = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      data: new Date().toISOString(),
      nazwyGier: [...nazwyGier],
      liczbaGier: nazwyGier.length,
      testowe,
      przypiete: false
    };
    this.zapisz([wpis, ...this.historia()].slice(0, 100));
  }

  przelaczPrzypiecie(id: string): void {
    this.zapisz(this.historia().map(wpis => wpis.id === id ? { ...wpis, przypiete: !wpis.przypiete } : wpis));
  }

  private odczytaj(): HistoriaWyzwania[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      const dane: unknown = JSON.parse(localStorage.getItem(this.klucz) ?? '[]');
      if (!Array.isArray(dane)) return [];
      return dane.filter((w): w is HistoriaWyzwania =>
        !!w && typeof w.id === 'string' && typeof w.data === 'string' &&
        Array.isArray(w.nazwyGier) && w.nazwyGier.every((n: unknown) => typeof n === 'string') &&
        typeof w.testowe === 'boolean' && typeof w.przypiete === 'boolean'
      ).slice(0, 100);
    } catch { return []; }
  }

  private zapisz(wpisy: HistoriaWyzwania[]): void {
    this.historia.set(wpisy);
    if (!isPlatformBrowser(this.platformId)) return;
    try { localStorage.setItem(this.klucz, JSON.stringify(wpisy)); } catch { /* Pamięć może być niedostępna. */ }
  }
}
