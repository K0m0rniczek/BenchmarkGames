import { Component, OnDestroy, OnInit, computed, signal, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WSZYSTKIE_GRY } from '../../dane/gry';
import { WynikiService } from '../../uslugi/wyniki.service';
import { ReakcjaService } from '../../uslugi/reakcja.service';

type StanReakcji = 'start' | 'czekanie' | 'teraz' | 'zaWczesnie' | 'wynik';
type StanCelnosci = 'start' | 'gra' | 'wynik';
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
  private readonly reakcjaService = inject(ReakcjaService);
  readonly nazwa = signal('Nie znaleziono gry');
  readonly opis = signal('Ta gra nie istnieje w katalogu.');
  readonly slug = signal('');
  readonly czyCzasReakcji = signal(false);
  readonly czySzybkoscPisania = signal(false);
  readonly czyTrenerCelnosci = signal(false);
  readonly stan = signal<StanReakcji>('start');
  readonly ostatniCzas = signal<number | null>(null);
  readonly tekst = signal(TEKSTY[0]);
  readonly wpisanyTekst = signal('');
  readonly czasPisania = signal<number | null>(null);
  readonly zakonczonePisanie = signal(false);
  readonly startPisania = signal<number | null>(null);
  readonly czasyProb = signal<number[]>([]);
  readonly dzwiekWlaczone = this.reakcjaService.dzwiekWlaczone;
  readonly medianaCzasu = computed(() => this.mediana(this.czasyProb()));
  readonly stanCelnosci = signal<StanCelnosci>('start');
  readonly celX = signal(50);
  readonly celY = signal(50);
  readonly rozmiarCelu = signal(64);
  readonly trafienia = signal(0);
  readonly pudla = signal(0);
  readonly czasCelnosci = signal(0);
  readonly wynikCelnosci = signal<number | null>(null);
  readonly sredniaMiedzyKlikami = signal<number | null>(null);
  readonly dokladnoscCelnosci = computed(() => {
    const razem = this.trafienia() + this.pudla();
    return razem ? Math.round(this.trafienia() / razem * 100) : 100;
  });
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

  private momentStartu = 0;
  private startCelnosci = 0;
  private ostatniKlikCelu = 0;
  private przerwyMiedzyKlikami: number[] = [];
  private timerCelnosci: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    const gra = WSZYSTKIE_GRY.find(element => element.slug === slug);
    if (!gra) return;
    this.slug.set(slug); this.nazwa.set(gra.nazwa); this.opis.set(gra.opis);
    this.czyCzasReakcji.set(gra.slug === 'czas-reakcji');
    this.czySzybkoscPisania.set(gra.slug === 'szybkosc-pisania');
    this.czyTrenerCelnosci.set(gra.slug === 'trener-celnosci');
  }

  ngOnDestroy(): void {
    this.reakcjaService.anuluj();
    if (this.timerCelnosci !== null) clearInterval(this.timerCelnosci);
  }

  rozpocznijTrenerCelnosci(): void {
    if (this.timerCelnosci !== null) clearInterval(this.timerCelnosci);
    this.trafienia.set(0); this.pudla.set(0); this.czasCelnosci.set(0);
    this.wynikCelnosci.set(null); this.sredniaMiedzyKlikami.set(null); this.rozmiarCelu.set(64);
    this.przerwyMiedzyKlikami = [];
    this.startCelnosci = performance.now();
    this.ostatniKlikCelu = this.startCelnosci;
    this.stanCelnosci.set('gra');
    this.przesunCel();
    this.timerCelnosci = setInterval(() => {
      this.czasCelnosci.set(Math.round(performance.now() - this.startCelnosci));
    }, 50);
  }

  kliknijCel(event: Event): void {
    event.stopPropagation();
    if (this.stanCelnosci() !== 'gra') return;
    const teraz = performance.now();
    if (this.trafienia() > 0) this.przerwyMiedzyKlikami.push(teraz - this.ostatniKlikCelu);
    this.ostatniKlikCelu = teraz;
    const noweTrafienia = this.trafienia() + 1;
    this.trafienia.set(noweTrafienia);
    if (noweTrafienia >= 30) {
      const wynik = Math.round(performance.now() - this.startCelnosci);
      if (this.timerCelnosci !== null) clearInterval(this.timerCelnosci);
      this.timerCelnosci = null;
      this.czasCelnosci.set(wynik); this.wynikCelnosci.set(wynik);
      const srednia = this.przerwyMiedzyKlikami.length
        ? Math.round(this.przerwyMiedzyKlikami.reduce((suma, przerwa) => suma + przerwa, 0) / this.przerwyMiedzyKlikami.length)
        : 0;
      this.sredniaMiedzyKlikami.set(srednia);
      this.stanCelnosci.set('wynik');
      this.wynikiService.dodajWynikCelnosci(wynik, noweTrafienia, this.pudla(), srednia);
      return;
    }
    this.rozmiarCelu.set(Math.max(28, 64 - noweTrafienia * 1.2));
    this.przesunCel();
  }

  kliknijPlanszeCelnosci(): void {
    if (this.stanCelnosci() === 'gra') this.pudla.update(pudla => pudla + 1);
  }

  private przesunCel(): void {
    const margines = 9;
    this.celX.set(margines + Math.random() * (100 - margines * 2));
    this.celY.set(margines + Math.random() * (100 - margines * 2));
  }

  kliknijPlansze(): void {
    const stan = this.stan();
    if (stan === 'start') { this.rozpocznijTest(); return; }
    if (stan === 'czekanie') {
      this.reakcjaService.anuluj();
      this.stan.set('zaWczesnie'); return;
    }
    if (stan === 'teraz') {
      const czas = Math.round(performance.now() - this.momentStartu);
      if (czas < 80) {
        this.reakcjaService.anuluj();
        this.stan.set('zaWczesnie');
        return;
      }
      this.ostatniCzas.set(czas); this.wynikiService.dodajWynik(czas); this.stan.set('wynik');
      this.czasyProb.update(czasy => [...czasy, czas].slice(-3));
    }
  }

  rozpocznijTest(): void {
    this.reakcjaService.anuluj();
    if (this.czasyProb().length >= 3) this.czasyProb.set([]);
    this.ostatniCzas.set(null); this.stan.set('czekanie');
    this.reakcjaService.zaplanujSygnal(moment => {
      this.momentStartu = moment;
      this.stan.set('teraz');
    });
  }

  przelaczDzwiek(): void { this.reakcjaService.przelaczDzwiek(); }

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
      const czas = this.czasPisania()!;
      const wpm = Math.round((this.poprawneZnaki() / 5) / (czas / 60000));
      this.wynikiService.dodajWynikPisania(wpm, this.dokladnosc(), this.bledyPisania(), czas);
    }
  }

  zablokujWklejenie(event: ClipboardEvent): void {
    event.preventDefault();
  }

  zablokujUpuszczenie(event: DragEvent): void {
    event.preventDefault();
  }

  zablokujMenu(event: Event): void {
    event.preventDefault();
  }

  nowaProbaPisania(): void {
    const pozostale = TEKSTY.filter(t => t !== this.tekst());
    const nowy = pozostale[Math.floor(Math.random() * pozostale.length)] ?? TEKSTY[0];
    this.tekst.set(nowy); this.wpisanyTekst.set(''); this.czasPisania.set(null);
    this.startPisania.set(null); this.zakonczonePisanie.set(false);
  }

  private mediana(czasy: number[]): number | null {
    if (!czasy.length) return null;
    const posortowane = [...czasy].sort((a, b) => a - b);
    const srodek = Math.floor(posortowane.length / 2);
    return posortowane.length % 2
      ? posortowane[srodek]
      : Math.round((posortowane[srodek - 1] + posortowane[srodek]) / 2);
  }
}