import { Component, OnDestroy, OnInit, computed, signal, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WSZYSTKIE_GRY } from '../../dane/gry';
import { WynikiService } from '../../uslugi/wyniki.service';

type StanReakcji = 'start' | 'czekanie' | 'teraz' | 'zaWczesnie' | 'wynik';

@Component({
  selector: 'app-gra',
  imports: [RouterLink, Nawigacja],
  templateUrl: './gra.html',
  styleUrl: './gra.css'
})
export class Gra implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly wynikiService = inject(WynikiService);

  readonly nazwa = signal('Nie znaleziono gry');
  readonly opis = signal('Ta gra nie istnieje w katalogu.');
  readonly slug = signal('');
  readonly czyCzasReakcji = signal(false);
  readonly stan = signal<StanReakcji>('start');
  readonly ostatniCzas = signal<number | null>(null);

  readonly najlepszyWynik = computed(() => {
    const czasy = this.wynikiService.wyniki().map(wynik => wynik.czas);
    return czasy.length ? Math.min(...czasy) : null;
  });

  private timer: ReturnType<typeof setTimeout> | undefined;
  private momentStartu = 0;

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    const gra = WSZYSTKIE_GRY.find(element => element.slug === slug);

    if (!gra) return;

    this.slug.set(slug);
    this.nazwa.set(gra.nazwa);
    this.opis.set(gra.opis);
    this.czyCzasReakcji.set(gra.slug === 'czas-reakcji');
  }

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
  }

  kliknijPlansze(): void {
    const stan = this.stan();

    if (stan === 'start') {
      this.rozpocznijTest();
      return;
    }

    if (stan === 'czekanie') {
      if (this.timer) clearTimeout(this.timer);
      this.stan.set('zaWczesnie');
      return;
    }

    if (stan === 'teraz') {
      const czas = Math.round(performance.now() - this.momentStartu);
      this.ostatniCzas.set(czas);
      this.wynikiService.dodajWynik(czas);
      this.stan.set('wynik');
    }
  }

  rozpocznijTest(): void {
    if (this.timer) clearTimeout(this.timer);

    this.ostatniCzas.set(null);
    this.stan.set('czekanie');

    const opoznienie = 1200 + Math.floor(Math.random() * 2600);
    this.timer = setTimeout(() => {
      this.momentStartu = performance.now();
      this.stan.set('teraz');
    }, opoznienie);
  }
}
