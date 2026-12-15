import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class MotywService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly klucz = 'benchmarkgames-motyw';

  readonly ciemny = signal(false);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    let ciemny: boolean;
    try {
      const zapis = localStorage.getItem(this.klucz);
      ciemny = zapis === null
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : zapis === 'ciemny';
    } catch {
      ciemny = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    this.ciemny.set(ciemny);
    this.zastosuj(ciemny);
  }

  przelacz(): void {
    const ciemny = !this.ciemny();
    this.ciemny.set(ciemny);
    this.zastosuj(ciemny);
  }

  private zastosuj(ciemny: boolean): void {
    document.documentElement.dataset['theme'] = ciemny ? 'dark' : 'light';
    try {
      localStorage.setItem(this.klucz, ciemny ? 'ciemny' : 'jasny');
    } catch {
      // Preferencja motywu nie musi blokować działania aplikacji.
    }
  }
}
