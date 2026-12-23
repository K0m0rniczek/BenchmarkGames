import { Component, OnDestroy, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Wpis { data: string; tytul: string; tresc: string; link?: string; linkTekst?: string; }

@Component({ selector: 'app-aktualnosci', imports: [RouterLink], templateUrl: './aktualnosci.html', styleUrl: './aktualnosci.css' })
export class Aktualnosci implements OnDestroy {
  readonly wpisy = signal<Wpis[]>([]);
  private readonly slowne = signal(new Set<string>());

  data(w: Wpis): string {
    if (!this.slowne().has(w.data + w.tytul)) return w.data.split('-').reverse().join('.');
    return new Date(w.data).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  }

  przelacz(w: Wpis): void {
    this.slowne.update(stare => {
      const nowe = new Set(stare), klucz = w.data + w.tytul;
      if (!nowe.delete(klucz)) nowe.add(klucz);
      return nowe;
    });
  }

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
