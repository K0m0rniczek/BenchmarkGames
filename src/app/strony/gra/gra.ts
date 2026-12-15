import { Component, OnDestroy, OnInit, computed, signal, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WSZYSTKIE_GRY } from '../../dane/gry';
import { WynikiService } from '../../uslugi/wyniki.service';

type StanReakcji = 'start' | 'czekanie' | 'teraz' | 'zaWczesnie' | 'wynik';
const TEKSTY = [
  'Szybkość to nie wszystko, liczy się również dokładność i spokojny rytm.',
  'Każda kolejna próba pomaga poprawić tempo pisania oraz kontrolę nad klawiaturą.',
  'BenchmarkGames pozwala sprawdzić refleks, pamięć, koncentrację i szybkość.'
];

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
  readonly czySzybkoscPisania = signal(false);
  readonly stan = signal<StanReakcji>('start');
  readonly ostatniCzas = signal<number | null>(null);
  readonly tekst = signal(TEKSTY[0]);
  readonly wpisanyTekst = signal('');
  readonly czasPisania = signal<number | null>(null);
  readonly zakonczonePisanie = signal(false);
  readonly startPisania = signal<number | null>(null);
  readonly literyTekstu = computed(() => Array.from(this.tekst()));
  readonly poprawneZnaki = computed(() => Array.from(this.wpisanyTekst()).filter((znak, i) => znak === this.literyTekstu()[i]).length);
  readonly bledyPisania = computed(() => Array.from(this.wpisanyTekst()).filter((znak, i) => znak !== this.literyTekstu()[i]).length);
  readonly dokladnosc = computed(() => this.wpisanyTekst().length ? Math.round(this.poprawneZnaki() / this.wpisanyTekst().length * 100) : 100);
  readonly wpm = computed(() => this.czasPisania() && this.czasPisania()! > 0
    ? Math.round((this.poprawneZnaki() / 5) / (this.czasPisania()! / 60000)) : 0);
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
    this.slug.set(slug); this.nazwa.set(gra.nazwa); this.opis.set(gra.opis);
    this.czyCzasReakcji.set(gra.slug === 'czas-reakcji');
    this.czySzybkoscPisania.set(gra.slug === 'szybkosc-pisania');
  }

  ngOnDestroy(): void { if (this.timer) clearTimeout(this.timer); }

  kliknijPlansze(): void {
    const stan = this.stan();
    if (stan === 'start') { this.rozpocznijTest(); return; }
    if (stan === 'czekanie') {
      if (this.timer) clearTimeout(this.timer);
      this.stan.set('zaWczesnie'); return;
    }
    if (stan === 'teraz') {
      const czas = Math.round(performance.now() - this.momentStartu);
      this.ostatniCzas.set(czas); this.wynikiService.dodajWynik(czas); this.stan.set('wynik');
    }
  }

  rozpocznijTest(): void {
    if (this.timer) clearTimeout(this.timer);
    this.ostatniCzas.set(null); this.stan.set('czekanie');
    const opoznienie = 1200 + Math.floor(Math.random() * 2600);
    this.timer = setTimeout(() => { this.momentStartu = performance.now(); this.stan.set('teraz'); }, opoznienie);
  }

  aktualizujPisanie(event: Event): void {
    if (this.zakonczonePisanie()) return;
    const pole = event.target as HTMLTextAreaElement;
    const wartosc = pole.value.slice(0, this.tekst().length);
    if (wartosc.length > 0 && this.startPisania() === null) this.startPisania.set(performance.now());
    this.wpisanyTekst.set(wartosc);
    if (wartosc.length === this.tekst().length) {
      const start = this.startPisania() ?? performance.now();
      this.czasPisania.set(Math.max(1, Math.round(performance.now() - start)));
      this.zakonczonePisanie.set(true);
    }
  }

  nowaProbaPisania(): void {
    const pozostale = TEKSTY.filter(t => t !== this.tekst());
    const nowy = pozostale[Math.floor(Math.random() * pozostale.length)] ?? TEKSTY[0];
    this.tekst.set(nowy); this.wpisanyTekst.set(''); this.czasPisania.set(null);
    this.startPisania.set(null); this.zakonczonePisanie.set(false);
  }
}