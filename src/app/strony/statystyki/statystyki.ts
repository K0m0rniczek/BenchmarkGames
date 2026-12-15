import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WynikiService } from '../../uslugi/wyniki.service';

@Component({
  selector: 'app-statystyki',
  imports: [RouterLink, Nawigacja],
  templateUrl: './statystyki.html',
  styleUrl: './statystyki.css'
})
export class Statystyki {
  private readonly wynikiService = inject(WynikiService);
  readonly wyniki = this.wynikiService.wyniki;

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

  formatujDate(data: string): string {
    return new Date(data).toLocaleString('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
