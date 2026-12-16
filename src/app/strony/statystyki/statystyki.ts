import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WynikiService } from '../../uslugi/wyniki.service';
import { WyzwaniaService } from '../../uslugi/wyzwania.service';

@Component({
  selector: 'app-statystyki',
  imports: [RouterLink, Nawigacja],
  templateUrl: './statystyki.html',
  styleUrl: './statystyki.css'
})
export class Statystyki {
  private readonly wynikiService = inject(WynikiService);
  private readonly wyzwaniaService = inject(WyzwaniaService);
  readonly wyniki = this.wynikiService.wyniki;
  readonly wynikiPisania = this.wynikiService.wynikiPisania;
  readonly wynikiCelnosci = this.wynikiService.wynikiCelnosci;
  readonly aktywnaStrona = signal(0);
  readonly liczbaStron = 5;
  readonly podejsciaDzisiaj = this.wyzwaniaService.podejsciaDzisiaj;
  readonly historiaWyzwan = computed(() => [...this.wyzwaniaService.historia()]
    .sort((a, b) => Number(b.przypiete) - Number(a.przypiete) || Date.parse(b.data) - Date.parse(a.data)));

  readonly liczbaProb = computed(() => this.wyniki().length);
  readonly najlepszyWynik = computed(() => {
    const czasy = this.wyniki().map(wynik => wynik.czas);
    return czasy.length ? Math.min(...czasy) : null;
  });
  readonly sredniWynik = computed(() => {
    const czasy = this.wyniki().map(wynik => wynik.czas);
    return czasy.length ? Math.round(czasy.reduce((suma, czas) => suma + czas, 0) / czasy.length) : null;
  });
  readonly ostatnieWyniki = computed(() => [...this.wyniki()].reverse().slice(0, 10));
  readonly najlepszeWpm = computed(() => this.wynikiPisania().length
    ? Math.max(...this.wynikiPisania().map(w => w.wpm)) : null);
  readonly srednieWpm = computed(() => this.wynikiPisania().length
    ? Math.round(this.wynikiPisania().reduce((s, w) => s + w.wpm, 0) / this.wynikiPisania().length) : null);
  readonly sredniaDokladnoscPisania = computed(() => this.wynikiPisania().length
    ? Math.round(this.wynikiPisania().reduce((s, w) => s + w.dokladnosc, 0) / this.wynikiPisania().length) : null);
  readonly lacznaLiczbaBledowPisania = computed(() => this.wynikiPisania()
    .reduce((suma, wynik) => suma + wynik.bledy, 0));
  readonly ostatniePisanie = computed(() => [...this.wynikiPisania()].reverse().slice(0, 10));
  readonly liczbaTreningowCelnosci = computed(() => this.wynikiCelnosci().length);
  readonly najlepszyWynikCelnosci = computed(() => this.wynikiCelnosci().length
    ? Math.max(...this.wynikiCelnosci().map(w => w.punkty)) : null);
  readonly sredniaDokladnoscCelnosci = computed(() => this.wynikiCelnosci().length
    ? Math.round(this.wynikiCelnosci().reduce((s, w) => s + w.dokladnosc, 0) / this.wynikiCelnosci().length) : null);
  readonly najlepszaSeriaCelnosci = computed(() => this.wynikiCelnosci().length
    ? Math.max(...this.wynikiCelnosci().map(w => w.najlepszaSeria)) : null);
  readonly lacznaLiczbaTrafienCelnosci = computed(() => this.wynikiCelnosci()
    .reduce((s, w) => s + w.trafienia, 0));
  readonly ostatnieCelnosci = computed(() => [...this.wynikiCelnosci()].reverse().slice(0, 10));

  ustawStrone(numer: number): void {
    if (numer >= 0 && numer < this.liczbaStron) this.aktywnaStrona.set(numer);
  }

  poprzedniaStrona(): void { this.ustawStrone((this.aktywnaStrona() - 1 + this.liczbaStron) % this.liczbaStron); }
  nastepnaStrona(): void { this.ustawStrone((this.aktywnaStrona() + 1) % this.liczbaStron); }

  formatujDate(data: string): string {
    return new Date(data).toLocaleString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  etykietaTrybuCelnosci(tryb: string): string {
    return ({ klasyczny: 'Klasyczny', precyzja: 'Precyzja', ruchome: 'Ruchome cele' } as Record<string, string>)[tryb] ?? tryb;
  }

  etykietaDlugosci(dlugosc: string): string {
    return ({ krotki: 'Krótki', sredni: 'Średni', dlugi: 'Długi' } as Record<string, string>)[dlugosc] ?? dlugosc;
  }

  przelaczPrzypiecie(id: string): void { this.wyzwaniaService.przelaczPrzypiecie(id); }
}