import { Component, computed, inject } from '@angular/core';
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
  readonly wynikiCelnosci = computed(() => [...this.wynikiService.wynikiCelnosci()].reverse());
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
  readonly medianaWyniku = computed(() => {
    const czasy = this.wyniki().map(wynik => wynik.czas).sort((a, b) => a - b);
    if (!czasy.length) return null;
    const srodek = Math.floor(czasy.length / 2);
    return czasy.length % 2
      ? czasy[srodek]
      : Math.round((czasy[srodek - 1] + czasy[srodek]) / 2);
  });
  readonly ostatnieWyniki = computed(() => [...this.wyniki()].reverse().slice(0, 10));
  readonly najlepszyWynikCelnosci = computed(() => {
    const czasy = this.wynikiService.wynikiCelnosci().map(wynik => wynik.czas);
    return czasy.length ? Math.min(...czasy) : null;
  });
  readonly liczbaProbCelnosci = computed(() => this.wynikiService.wynikiCelnosci().length);
  readonly wynikiPisania = computed(() => [...this.wynikiService.wynikiPisania()].reverse());
  readonly najlepszyWpm = computed(() => {
    const wyniki = this.wynikiPisania();
    return wyniki.length ? Math.max(...wyniki.map(wynik => wynik.wpm)) : null;
  });
  readonly sredniaDokladnoscPisania = computed(() => {
    const wyniki = this.wynikiPisania();
    return wyniki.length
      ? Math.round(wyniki.reduce((suma, wynik) => suma + wynik.dokladnosc, 0) / wyniki.length)
      : null;
  });
  readonly sredniaMiedzyKlikamiCelnosci = computed(() => {
    const srednie = this.wynikiService.wynikiCelnosci()
      .map(wynik => wynik.sredniaMiedzyKlikami)
      .filter((wartosc): wartosc is number => typeof wartosc === 'number' && Number.isFinite(wartosc));
    return srednie.length ? Math.round(srednie.reduce((suma, wartosc) => suma + wartosc, 0) / srednie.length) : null;
  });

  formatujDate(data: string): string {
    return new Date(data).toLocaleString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  przelaczPrzypiecie(id: string): void { this.wyzwaniaService.przelaczPrzypiecie(id); }
}