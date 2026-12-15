import { Component, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WyzwaniaService } from '../../uslugi/wyzwania.service';
import { ReakcjaService } from '../../uslugi/reakcja.service';

type GraDnia = { slug: string; nazwa: string; quirk: string; opis: string; ukonczona: boolean; };
type StanReakcji = 'start' | 'czekaj' | 'gotowy' | 'wynik' | 'falstart';
const GRY: Omit<GraDnia, 'ukonczona'>[] = [
  { slug: 'czas-reakcji', nazwa: 'Czas reakcji', quirk: 'Wykonaj 3 próby i zareaguj jak najszybciej po zielonym sygnale.', opis: 'Kliknij przycisk, poczekaj na zielony sygnał i kliknij ponownie możliwie szybko.' },
  { slug: 'trener-celnosci', nazwa: 'Trener celności', quirk: 'Traf 30 celów, a każdy kolejny będzie coraz mniej dostrzegalny.', opis: 'Klikaj pojawiające się cele możliwie szybko i precyzyjnie. Pudła obniżają dokładność.' },
  { slug: 'pamiec-kwadraty', nazwa: 'Pamięć: kwadraty', quirk: 'Zapamiętaj układ po krótkim podglądzie.', opis: 'To zadanie jest planowane i zostanie dodane w kolejnej aktualizacji.' },
  { slug: 'pamiec-liczb', nazwa: 'Pamięć liczb', quirk: 'Zapamiętaj ciąg cyfr bez ponownego podglądu.', opis: 'To zadanie jest planowane i zostanie dodane w kolejnej aktualizacji.' },
  { slug: 'test-stroopa', nazwa: 'Test Stroopa', quirk: 'Odpowiedz poprawnie na 10 pytań z krótkim limitem czasu.', opis: 'To zadanie jest planowane i zostanie dodane w kolejnej aktualizacji.' },
  { slug: 'szybkosc-pisania', nazwa: 'Szybkość pisania', quirk: 'Przepisz tekst bez żadnego błędu.', opis: 'Ta specjalna wersja zadania zostanie dodana w kolejnej aktualizacji.' },
  { slug: 'roznica-kolorow', nazwa: 'Różnica kolorów', quirk: 'Znajdź odmienny kolor wśród bardzo podobnych odcieni.', opis: 'To zadanie jest planowane i zostanie dodane w kolejnej aktualizacji.' },
  { slug: 'uderz-krecika', nazwa: 'Uderz krecika', quirk: 'Zdobądź wymagany wynik i unikaj fałszywych celów.', opis: 'To zadanie jest planowane i zostanie dodane w kolejnej aktualizacji.' }
];

@Component({ selector: 'app-wyzwanie', imports: [Nawigacja], templateUrl: './wyzwanie.html', styleUrl: './wyzwanie.css' })
export class Wyzwanie implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly historiaService = inject(WyzwaniaService);
  private readonly reakcjaService = inject(ReakcjaService);
  private startedAt = 0;
  private readonly klucz = 'benchmarkgames-wyzwanie-dnia-v2';
  private zapisanoHistorie = false;

  readonly dzisiaj = new Date().toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
  readonly etapy = signal<GraDnia[]>([]);
  readonly indeks = signal(0);
  readonly stan = signal<StanReakcji>('start');
  readonly proby = signal(0);
  readonly roznice = signal<number[]>([]);
  readonly komunikat = signal('');
  readonly trybTestera = signal(false);
  readonly dzwiekWlaczone = this.reakcjaService.dzwiekWlaczone;
  readonly aktywny = computed(() => this.etapy()[this.indeks()] ?? null);
  readonly zakonczone = computed(() => this.etapy().length > 0 && this.etapy().every(g => g.ukonczona));
  readonly liczbaUkonczonych = computed(() => this.etapy().filter(g => g.ukonczona).length);
  readonly postep = computed(() => this.etapy().length ? Math.round((this.liczbaUkonczonych() / this.etapy().length) * 100) : 0);
  readonly najlepszaRoznica = computed(() => this.roznice().length ? Math.min(...this.roznice()) : null);
  readonly medianaCzasu = computed(() => this.mediana(this.roznice()));
  przelaczDzwiek(): void { this.reakcjaService.przelaczDzwiek(); }

  ngOnInit(): void { if (isPlatformBrowser(this.platformId)) this.wczytajLubLosuj(); }
  ngOnDestroy(): void { this.reakcjaService.anuluj(); }

  rozpocznijProbe(): void {
    if (!['start', 'wynik', 'falstart'].includes(this.stan()) || this.proby() >= 3) return;
    this.komunikat.set('Obserwuj pole. Kliknij ponownie, gdy zmieni kolor.');
    this.stan.set('czekaj');
    this.reakcjaService.zaplanujSygnal(moment => {
      this.startedAt = moment;
      this.stan.set('gotowy');
    });
  }

  kliknijPole(): void {
    if (this.stan() === 'czekaj') {
      this.reakcjaService.anuluj(); this.proby.update(v => v + 1); this.stan.set('falstart');
      this.komunikat.set('Za wcześnie! To była próba.'); return;
    }
    if (this.stan() !== 'gotowy') return;
    const czas = Math.round(performance.now() - this.startedAt);
    if (czas < 80) {
      this.reakcjaService.anuluj();
      this.proby.update(v => v + 1);
      this.stan.set('falstart');
      this.komunikat.set('Zbyt szybki klik! To falstart i próba nie zostanie zaliczona.');
      return;
    }
    this.roznice.update(v => [...v, czas]); this.proby.update(v => v + 1); this.stan.set('wynik');
    this.komunikat.set(czas <= 250 ? 'Bardzo szybka reakcja!' : czas <= 400 ? 'Dobry wynik!' : 'Spróbuj ponownie — możesz być szybszy.');
  }

  kolejnaProbaLubDalej(): void {
    if (this.proby() < 3) { this.stan.set('start'); this.komunikat.set(''); return; }
    this.ukonczBiezace();
  }
  pominWersjeRobocza(): void { this.ukonczBiezace(); }
  przejdzDalej(): void {
    this.indeks.update(v => v + 1); this.resetReakcji(); this.zapisz();
  }

  powtorzJakoTester(): void {
    this.reakcjaService.anuluj();
    this.etapy.update(lista => lista.map(g => ({ ...g, ukonczona: false })));
    this.indeks.set(0); this.trybTestera.set(true); this.zapisanoHistorie = false;
    this.resetReakcji(); this.zapisz();
  }

  private ukonczBiezace(): void {
    const aktualne = this.aktywny();
    if (!aktualne || aktualne.ukonczona) return;
    this.etapy.update(lista => lista.map((gra, i) => i === this.indeks() ? { ...gra, ukonczona: true } : gra));
    this.zapisz();
    if (this.etapy().every(g => g.ukonczona) && !this.zapisanoHistorie) {
      this.historiaService.dodajUkonczone(this.etapy().map(g => g.nazwa), this.trybTestera());
      this.zapisanoHistorie = true;
    }
  }

  private resetReakcji(): void {
    this.reakcjaService.anuluj(); this.stan.set('start'); this.proby.set(0); this.roznice.set([]); this.komunikat.set('');
  }

  private wczytajLubLosuj(): void {
    const dzien = new Date().toISOString().slice(0, 10);
    try {
      const zapis = localStorage.getItem(this.klucz);
      if (zapis) {
        const dane = JSON.parse(zapis) as { dzien?: string; etapy?: GraDnia[]; indeks?: number; trybTestera?: boolean };
        if (dane.dzien === dzien && Array.isArray(dane.etapy) && dane.etapy.length >= 3) {
          this.etapy.set(dane.etapy); this.indeks.set(Math.min(dane.indeks ?? 0, dane.etapy.length - 1));
          this.trybTestera.set(dane.trybTestera ?? false);
          this.zapisanoHistorie = dane.etapy.every(g => g.ukonczona);
          return;
        }
      }
    } catch { /* Uszkodzony zapis zostanie zastąpiony nowym zestawem. */ }
    let seed = Number(dzien.replaceAll('-', ''));
    const losuj = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const pula = [...GRY];
    for (let i = pula.length - 1; i > 0; i--) { const j = Math.floor(losuj() * (i + 1)); [pula[i], pula[j]] = [pula[j], pula[i]]; }
    const liczba = 3 + Math.floor(losuj() * 3);
    const wybrane = [GRY[0], ...pula.filter(g => g.slug !== 'czas-reakcji').slice(0, liczba - 1)];
    for (let i = wybrane.length - 1; i > 0; i--) { const j = Math.floor(losuj() * (i + 1)); [wybrane[i], wybrane[j]] = [wybrane[j], wybrane[i]]; }
    this.etapy.set(wybrane.map(g => ({ ...g, ukonczona: false }))); this.indeks.set(0); this.trybTestera.set(false); this.zapisz();
  }

  private zapisz(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.setItem(this.klucz, JSON.stringify({
        dzien: new Date().toISOString().slice(0, 10), etapy: this.etapy(),
        indeks: this.indeks(), trybTestera: this.trybTestera()
      }));
    } catch { /* Pamięć przeglądarki może być niedostępna. */ }
  }
  private wyczyscTimer(): void { this.reakcjaService.anuluj(); }

  private mediana(czasy: number[]): number | null {
    if (!czasy.length) return null;
    const posortowane = [...czasy].sort((a, b) => a - b);
    const srodek = Math.floor(posortowane.length / 2);
    return posortowane.length % 2
      ? posortowane[srodek]
      : Math.round((posortowane[srodek - 1] + posortowane[srodek]) / 2);
  }
}