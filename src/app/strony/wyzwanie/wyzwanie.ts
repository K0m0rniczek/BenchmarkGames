import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WynikiService } from '../../uslugi/wyniki.service';

@Component({
  selector: 'app-wyzwanie',
  imports: [RouterLink, Nawigacja],
  templateUrl: './wyzwanie.html',
  styleUrl: './wyzwanie.css'
})
export class Wyzwanie {
  private readonly wynikiService = inject(WynikiService);
  readonly wyniki = this.wynikiService.wyniki;
  readonly dzisiaj = new Date().toLocaleDateString('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  readonly liczbaProbDzisiaj = computed(() => {
    const dzis = new Date().toDateString();
    return this.wyniki().filter(wynik => new Date(wynik.data).toDateString() === dzis).length;
  });
  readonly postep = computed(() => Math.min(100, Math.round((this.liczbaProbDzisiaj() / 5) * 100)));
  readonly ukonczone = computed(() => this.liczbaProbDzisiaj() >= 5);
  readonly najlepszyDzisiaj = computed(() => {
    const dzis = new Date().toDateString();
    const czasy = this.wyniki()
      .filter(wynik => new Date(wynik.data).toDateString() === dzis)
      .map(wynik => wynik.czas);
    return czasy.length ? Math.min(...czasy) : null;
  });
}
