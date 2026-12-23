import { Component, OnDestroy, signal } from '@angular/core';

interface Wpis { data: string; tytul: string; tresc: string; }

@Component({ selector: 'app-aktualnosci', templateUrl: './aktualnosci.html', styleUrl: './aktualnosci.css' })
export class Aktualnosci implements OnDestroy {
  readonly wpisy = signal<Wpis[]>([]);
  // Lista pobiera się na nowo co minutę, bez odświeżania strony.
  private readonly licznik = setInterval(() => this.pobierz(), 60_000);

  constructor() { this.pobierz(); }

  private async pobierz(): Promise<void> {
    try {
      const odp = await fetch('aktualnosci.json', { cache: 'no-store' });
      if (!odp.ok) return;
      const lista: Wpis[] = await odp.json();
      this.wpisy.set(lista.sort((a, b) => b.data.localeCompare(a.data)));
    } catch { /* zostaje poprzednia lista */ }
  }

  ngOnDestroy(): void { clearInterval(this.licznik); }
}
