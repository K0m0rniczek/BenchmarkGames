import { Component, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WyzwaniaService } from '../../uslugi/wyzwania.service';
import { ObslugaSpacji } from '../../wspolne/dyrektywy/obsluga-spacji.directive';
import { TrenerCelnosci } from '../gra/trener-celnosci/trener-celnosci';
import { JezykService } from '../../uslugi/jezyk.service';

type GraDnia = { slug: string; nazwa: string; quirk: string; opis: string; ukonczona: boolean; };
type StanReakcji = 'start' | 'czekaj' | 'gotowy' | 'wynik' | 'falstart';
const GRY: Omit<GraDnia, 'ukonczona'>[] = [
  { slug: 'czas-reakcji', nazwa: 'Czas reakcji', quirk: 'Zatrzymaj licznik jak najbliżej 3,00 sekundy. Masz 3 próby, a idealny wynik mieści się w granicy ±100 ms.', opis: 'Kliknij przycisk, aby rozpocząć. Poczekaj na sygnał i kliknij ponownie możliwie blisko 3 sekund.' },
  { slug: 'trener-celnosci', nazwa: 'Trener celności', quirk: 'Traf 10 celów, a każdy następny będzie mniejszy. Masz 45 sekund i możesz spudłować najwyżej 2 razy.', opis: 'Zacznij od dużego celu i stopniowo przechodź do coraz mniejszych. Kliknięcie poza celem liczy się jako pudło.' },
  { slug: 'pamiec-kwadraty', nazwa: 'Pamięć: kwadraty', quirk: 'Zapamiętaj układ po krótkim podglądzie.', opis: 'Specjalna wersja Pamięci kwadratów jest jeszcze przygotowywana.' },
  { slug: 'pamiec-liczb', nazwa: 'Pamięć liczb', quirk: 'Zapamiętaj ciąg cyfr bez ponownego podglądu.', opis: 'Specjalna wersja Pamięci liczb jest jeszcze przygotowywana.' },
  { slug: 'test-stroopa', nazwa: 'Test Stroopa', quirk: 'Odpowiedz poprawnie na 10 pytań z krótkim limitem czasu.', opis: 'Specjalna wersja Testu Stroopa jest jeszcze przygotowywana.' },
  { slug: 'szybkosc-pisania', nazwa: 'Szybkość pisania', quirk: 'Przepisz tekst bez żadnego błędu.', opis: 'Specjalna wersja Szybkości pisania jest jeszcze przygotowywana.' },
  { slug: 'roznica-kolorow', nazwa: 'Różnica kolorów', quirk: 'Znajdź odmienny kolor wśród bardzo podobnych odcieni.', opis: 'Specjalna wersja Różnicy kolorów jest jeszcze przygotowywana.' },
  { slug: 'uderz-krecika', nazwa: 'Uderz krecika', quirk: 'Zdobądź wymagany wynik i unikaj fałszywych celów.', opis: 'Specjalna wersja Uderz krecika jest jeszcze przygotowywana.' }
];

@Component({ selector: 'app-wyzwanie', imports: [Nawigacja, ObslugaSpacji, TrenerCelnosci], templateUrl: './wyzwanie.html', styleUrl: './wyzwanie.css' })
export class Wyzwanie implements OnInit, OnDestroy {
  readonly tl = inject(JezykService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly historiaService = inject(WyzwaniaService);
  private timer: ReturnType<typeof setTimeout> | null = null;
  private startedAt = 0;
  private readonly klucz = 'benchmarkgames-wyzwanie-dnia-v2';
  private zapisanoHistorie = false;

  readonly dzisiaj = computed(() => new Date().toLocaleDateString(this.tl.locale(), { weekday: 'long', day: 'numeric', month: 'long' }));
  readonly etapy = signal<GraDnia[]>([]);
  readonly indeks = signal(0);
  readonly stan = signal<StanReakcji>('start');
  readonly proby = signal(0);
  readonly roznice = signal<number[]>([]);
  readonly komunikat = signal('');
  readonly trybTestera = signal(false);
  readonly aktywny = computed(() => this.etapy()[this.indeks()] ?? null);
  readonly zakonczone = computed(() => this.etapy().length > 0 && this.etapy().every(g => g.ukonczona));
  readonly liczbaUkonczonych = computed(() => this.etapy().filter(g => g.ukonczona).length);
  readonly postep = computed(() => this.etapy().length ? Math.round((this.liczbaUkonczonych() / this.etapy().length) * 100) : 0);
  readonly najlepszaRoznica = computed(() => this.roznice().length ? Math.min(...this.roznice()) : null);
  readonly podejsciaDzisiaj = this.historiaService.podejsciaDzisiaj;
  readonly czyZaliczone = computed(() => this.roznice().some(roznica => roznica <= 100));

  ngOnInit(): void { if (isPlatformBrowser(this.platformId)) this.wczytajLubLosuj(); }
  ngOnDestroy(): void { this.wyczyscTimer(); }

  obsluzSpacje(): void {
    if (this.aktywny()?.slug === 'czas-reakcji') this.kliknijPole();
  }

  rozpocznijProbe(): void {
    if (!['start', 'wynik', 'falstart'].includes(this.stan()) || this.proby() >= 3) return;
    this.komunikat.set(this.tl.t('Obserwuj pole. Kliknij ponownie, gdy zmieni kolor.'));
    this.stan.set('czekaj');
    this.timer = setTimeout(() => { this.stan.set('gotowy'); this.startedAt = performance.now(); }, 1400 + Math.random() * 2600);
  }

  kliknijPole(): void {
    if (this.stan() === 'czekaj') {
      this.wyczyscTimer(); this.proby.update(v => v + 1); this.stan.set('falstart');
      this.komunikat.set(this.tl.t('Za wcześnie! To była próba.')); return;
    }
    if (this.stan() !== 'gotowy') return;
    const roznica = Math.round(Math.abs((performance.now() - this.startedAt) - 3000));
    this.roznice.update(v => [...v, roznica]); this.proby.update(v => v + 1); this.stan.set('wynik');
    this.komunikat.set(roznica <= 100 ? this.tl.t('Świetnie! Trafiłeś w tolerancję ±100 ms.') : this.tl.t('Różnica od celu: {difference} ms. Spróbuj ponownie.').replace('{difference}', String(roznica)));
  }

  kolejnaProbaLubDalej(): void {
    if (this.proby() < 3) { this.stan.set('start'); this.komunikat.set(''); return; }
    if (this.roznice().some(roznica => roznica <= 100)) {
      this.ukonczBiezace();
      return;
    }
    this.nieudanePodejscie();
  }
  pominWersjeRobocza(): void { this.ukonczBiezace(); }
  zakonczTrenerWyzwanie(): void { this.ukonczBiezace(); }
  niezaliczTrenerWyzwanie(): void { this.nieudanePodejscie(); }
  przejdzDalej(): void {
    this.indeks.update(v => v + 1); this.resetReakcji(); this.zapisz();
  }

  powtorzJakoTester(): void {
    this.wyczyscTimer();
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

  private nieudanePodejscie(): void {
    if (!this.trybTestera()) this.historiaService.dodajNieudanePodejscie();
    this.etapy.update(lista => lista.map(gra => ({ ...gra, ukonczona: false })));
    this.indeks.set(0);
    this.zapisanoHistorie = false;
    this.resetReakcji();
    this.komunikat.set(this.tl.t('Nie spełniono wymogu. Dzisiejsze wyzwanie zaczyna się od początku.'));
    this.zapisz();
  }

  private resetReakcji(): void {
    this.wyczyscTimer(); this.stan.set('start'); this.proby.set(0); this.roznice.set([]); this.komunikat.set('');
  }

  private wczytajLubLosuj(): void {
    const dzien = this.dzienKlucz();
    try {
      const zapis = localStorage.getItem(this.klucz);
      if (zapis) {
        const dane = JSON.parse(zapis) as { dzien?: string; etapy?: GraDnia[]; indeks?: number; trybTestera?: boolean };
        if (dane.dzien === dzien && Array.isArray(dane.etapy) && dane.etapy.length >= 3 &&
            dane.etapy.some(g => g.slug === 'trener-celnosci' && g.quirk === 'Traf 10 celów, a każdy następny będzie mniejszy. Masz 45 sekund i możesz spudłować najwyżej 2 razy.')) {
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
    const trenerCelnosci = GRY.find(g => g.slug === 'trener-celnosci')!;
    const wybrane = [GRY[0], trenerCelnosci, ...pula.filter(g =>
      g.slug !== 'czas-reakcji' && g.slug !== 'trener-celnosci').slice(0, liczba - 2)];
    for (let i = wybrane.length - 1; i > 0; i--) { const j = Math.floor(losuj() * (i + 1)); [wybrane[i], wybrane[j]] = [wybrane[j], wybrane[i]]; }
    this.etapy.set(wybrane.map(g => ({ ...g, ukonczona: false }))); this.indeks.set(0); this.trybTestera.set(false); this.zapisz();
  }

  private dzienKlucz(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private zapisz(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.setItem(this.klucz, JSON.stringify({
        dzien: this.dzienKlucz(), etapy: this.etapy(),
        indeks: this.indeks(), trybTestera: this.trybTestera()
      }));
    } catch { /* Pamięć przeglądarki może być niedostępna. */ }
  }
  private wyczyscTimer(): void { if (this.timer !== null) clearTimeout(this.timer); this.timer = null; }
}