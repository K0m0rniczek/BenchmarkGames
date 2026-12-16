import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UstawieniaService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly dokument = inject(DOCUMENT);
  private readonly kluczMotywu = 'benchmarkgames-motyw-ciemny-v1';
  private readonly kluczAnimacji = 'benchmarkgames-ogranicz-animacje-v1';

  readonly trybCiemny = signal(this.odczytaj(this.kluczMotywu, false));
  readonly ograniczAnimacje = signal(this.odczytaj(this.kluczAnimacji, false));

  constructor() {
    this.zastosujMotyw();
    this.zastosujAnimacje();
  }

  ustawTrybCiemny(aktywny: boolean): void {
    this.trybCiemny.set(aktywny);
    this.zapisz(this.kluczMotywu, aktywny);
    this.zastosujMotyw();
  }

  ustawOgraniczenieAnimacji(aktywne: boolean): void {
    this.ograniczAnimacje.set(aktywne);
    this.zapisz(this.kluczAnimacji, aktywne);
    this.zastosujAnimacje();
  }

  private odczytaj(klucz: string, wartoscDomyslna: boolean): boolean {
    if (!isPlatformBrowser(this.platformId)) return wartoscDomyslna;
    try { return localStorage.getItem(klucz) === 'true'; }
    catch { return wartoscDomyslna; }
  }

  private zapisz(klucz: string, wartosc: boolean): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try { localStorage.setItem(klucz, String(wartosc)); }
    catch { /* Ustawienie pozostaje aktywne do końca bieżącej sesji. */ }
  }

  private zastosujMotyw(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.dokument.documentElement.classList.toggle('motyw-ciemny', this.trybCiemny());
  }

  private zastosujAnimacje(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.dokument.documentElement.classList.toggle('ograniczone-animacje', this.ograniczAnimacje());
  }
}
