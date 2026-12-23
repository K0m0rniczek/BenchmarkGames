import { Component, ElementRef, OnDestroy, afterNextRender, inject, signal, viewChild } from '@angular/core';
import autoAnimate from '@formkit/auto-animate';
import { JezykService } from '../../uslugi/jezyk.service';
import { RouterLink } from '@angular/router';

interface Wpis { data: string; tytul: string; tresc: string; link?: string; linkTekst?: string; }

@Component({ selector: 'app-aktualnosci', imports: [RouterLink], templateUrl: './aktualnosci.html', styleUrl: './aktualnosci.css' })
export class Aktualnosci implements OnDestroy {
  readonly wpisy = signal<Wpis[]>([]);
  readonly tl = inject(JezykService);
  private readonly lista = viewChild.required<ElementRef<HTMLElement>>('lista');
  // AutoAnimate: nowe wpisy płynnie wsuwają się na listę.
  private readonly plynnie = afterNextRender(() => autoAnimate(this.lista().nativeElement));

  private readonly slowne = signal(new Set<string>());

  data(w: Wpis): string {
    if (!this.slowne().has(w.data + w.tytul)) return w.data.split('-').reverse().join('.');
    return new Date(w.data).toLocaleDateString(this.tl.locale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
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
