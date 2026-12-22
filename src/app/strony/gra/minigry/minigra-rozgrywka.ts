import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, inject, signal } from '@angular/core';
import { JezykService } from '../../../uslugi/jezyk.service';
import { WynikiService } from '../../../uslugi/wyniki.service';

type StanMinigry = 'start' | 'podglad' | 'gra' | 'wynik';
interface KolorOpcja { klucz: string; hex: string; }

@Component({
  selector: 'app-minigra-rozgrywka',
  standalone: true,
  templateUrl: './minigra-rozgrywka.html',
  styleUrl: './minigra-rozgrywka.css'
})
export class MinigraRozgrywka implements OnChanges, OnDestroy {
  readonly tl = inject(JezykService);
  private readonly wynikiService = inject(WynikiService);
  @Input() slug = '';
  @Input() wariant = 'standard';
  @Input() trybWyzwania = false;
  @Input() restartToken = 0;
  @Output() zaliczono = new EventEmitter<void>();
  @Output() niezaliczono = new EventEmitter<void>();

  readonly stan = signal<StanMinigry>('start');
  readonly sukces = signal(false);
  readonly punkty = signal(0);
  readonly runda = signal(0);
  readonly pudla = signal(0);
  readonly czasPozostaly = signal(20);

  readonly wzorPodgladu = signal<number[]>([]);
  readonly zaznaczoneKwadraty = signal<number[]>([]);
  private wzorDocelowy: number[] = [];
  readonly ciagLiczb = signal('');
  readonly wpisanyCiag = signal('');
  readonly slowoStroopa = signal('Czerwony');
  readonly kolorStroopa = signal('Niebieski');
  readonly opcjeKolorow: KolorOpcja[] = [
    { klucz: 'Czerwony', hex: '#e65e67' },
    { klucz: 'Niebieski', hex: '#4c86d8' },
    { klucz: 'Zielony', hex: '#389b75' },
    { klucz: 'Żółty', hex: '#d8ad32' }
  ];
  readonly polaKolorow = signal<string[]>([]);
  readonly celKoloru = signal(0);
  private specjalnyKolor = '#000000';
  private bazowyKolor = '#777777';
  readonly pozycjaKrecika = signal(-1);
  readonly pozycjaPulapki = signal(-1);
  readonly trafieniaKrecika = signal(0);
  readonly katWskazowki = signal(0);
  readonly katyCelu = signal<number[]>([110]);
  readonly trafieniaSkill = signal(0);
  readonly pudlaSkill = signal(0);
  readonly kierunekWskazowki = signal(1);
  readonly tekstDoWpisania = signal('');
  readonly wpisanyTekst = signal('');
  readonly bledyPisania = signal(0);

  private timeout: ReturnType<typeof setTimeout> | null = null;
  private interval: ReturnType<typeof setInterval> | null = null;
  private ruchInterval: ReturnType<typeof setInterval> | null = null;
  private czasInterval: ReturnType<typeof setInterval> | null = null;
  private wyemitowanoWynik = false;
  private zapisanoSamodzielnyWynik = false;

  get nazwaKlucza(): string {
    return ({
      'pamiec-kwadraty': 'Pamięć kwadratów', 'pamiec-liczb': 'Pamięć liczb',
      'test-stroopa': 'Test Stroopa', 'roznica-kolorow': 'Różnica kolorów',
      'uderz-krecika': 'Uderz krecika', 'skill-check': 'Próba zręczności',
      'szybkosc-pisania': 'Szybkość pisania'
    } as Record<string, string>)[this.slug] ?? 'Minigra';
  }

  get opisKlucza(): string {
    return ({
      'pamiec-kwadraty': 'Zapamiętaj podświetlone pola i odtwórz ich układ.',
      'pamiec-liczb': 'Zapamiętaj ciąg cyfr, zanim zniknie z ekranu.',
      'test-stroopa': 'Wybierz odpowiedź zgodną z poleceniem, ignorując rozpraszające informacje.',
      'roznica-kolorow': 'Znajdź jedno pole o innym odcieniu.',
      'uderz-krecika': 'Klikaj pojawiający się cel, zanim zniknie.',
      'skill-check': 'Naciśnij w odpowiednim momencie, gdy wskaźnik znajdzie się w zaznaczonym polu.',
      'szybkosc-pisania': 'Przepisz krótki tekst możliwie szybko i dokładnie.'
    } as Record<string, string>)[this.slug] ?? '';
  }

  pobierzHexKoloru(klucz: string): string {
    return this.opcjeKolorow.find(k => k.klucz === klucz)?.hex ?? '#ffffff';
  }

  ngOnChanges(changes: SimpleChanges): void {
    const zmieniono = ['slug', 'wariant', 'restartToken'].some(key =>
      !!changes[key] && !changes[key].firstChange);
    if (!zmieniono) return;
    this.wyczyscTimery();
    this.wyczyscStan();
    this.stan.set('start');
    this.wyemitowanoWynik = false;
    this.zapisanoSamodzielnyWynik = false;
  }

  ngOnDestroy(): void { this.wyczyscTimery(); }

  rozpocznij(): void {
    this.wyczyscTimery();
    this.wyczyscStan();
    this.wyemitowanoWynik = false;
    this.zapisanoSamodzielnyWynik = false;
    switch (this.slug) {
      case 'pamiec-kwadraty': this.noweKwadraty(); break;
      case 'pamiec-liczb': this.nowyCiagLiczb(); break;
      case 'test-stroopa': this.nowyStroop(); break;
      case 'roznica-kolorow': this.noweKolory(); break;
      case 'uderz-krecika': this.rozpocznijKrecika(); break;
      case 'skill-check': this.rozpocznijSkillCheck(); break;
      case 'szybkosc-pisania': this.rozpocznijPisanie(); break;
      default: this.zakoncz(false);
    }
  }

  ponow(): void { this.rozpocznij(); }

  // Pamięć kwadratów
  kliknijKwadrat(indeks: number): void {
    if (this.stan() !== 'gra') return;
    this.zaznaczoneKwadraty.update(lista => lista.includes(indeks)
      ? lista.filter(v => v !== indeks) : [...lista, indeks]);
  }

  sprawdzKwadraty(): void {
    const zaznaczone = this.zaznaczoneKwadraty();
    const trafione = zaznaczone.filter(v => this.wzorDocelowy.includes(v)).length;
    const pomylki = zaznaczone.length - trafione;
    const brakujace = this.wzorDocelowy.length - trafione;
    const poprawnie = this.wariant === 'kwadraty-jedna-pomylka'
      ? pomylki + brakujace <= 1 : pomylki === 0 && brakujace === 0;
    if (!poprawnie) { this.pudla.update(v => v + 1); this.zakoncz(false); return; }
    this.punkty.update(v => v + 100);
    if (this.runda() >= 4) this.zakoncz(true);
    else { this.runda.update(v => v + 1); this.noweKwadraty(); }
  }

  private noweKwadraty(): void {
    const liczba = 3 + Math.min(this.runda(), 3);
    const pula = Array.from({ length: 9 }, (_, i) => i);
    for (let i = pula.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pula[i], pula[j]] = [pula[j], pula[i]];
    }
    const wzor = pula.slice(0, liczba);
    this.wzorPodgladu.set(wzor);
    this.wzorDocelowy = this.wariant === 'kwadraty-lustro'
      ? wzor.map(i => Math.floor(i / 3) * 3 + (2 - i % 3)) : [...wzor];
    this.zaznaczoneKwadraty.set([]);
    this.stan.set('podglad');
    this.timeout = setTimeout(() => { this.timeout = null; this.stan.set('gra'); },
      this.wariant === 'kwadraty-szybko' ? 550 : 1100);
  }

  // Pamięć liczb
  private nowyCiagLiczb(): void {
    const dlugosc = 4 + Math.floor(this.runda() / 2);
    let liczby = '';
    if (this.wariant === 'liczby-bez-powtorzen') {
      const pula = '0123456789'.split('');
      while (liczby.length < dlugosc) {
        const indeks = Math.floor(Math.random() * pula.length);
        liczby += pula.splice(indeks, 1)[0];
      }
    } else {
      for (let i = 0; i < dlugosc; i++) liczby += Math.floor(Math.random() * 10);
    }
    this.ciagLiczb.set(liczby);
    this.wpisanyCiag.set('');
    this.stan.set('podglad');
    this.timeout = setTimeout(() => { this.timeout = null; this.stan.set('gra'); },
      this.wariant === 'liczby-szybko' ? 650 : 1450);
  }

  sprawdzLiczby(): void {
    const oczekiwane = this.wariant === 'liczby-odwrotnie'
      ? [...this.ciagLiczb()].reverse().join('') : this.ciagLiczb();
    if (this.wpisanyCiag().trim() !== oczekiwane) {
      this.pudla.update(v => v + 1); this.zakoncz(false); return;
    }
    this.punkty.update(v => v + 100);
    if (this.runda() >= 3) this.zakoncz(true);
    else { this.runda.update(v => v + 1); this.nowyCiagLiczb(); }
  }

  // Test Stroopa
  private nowyStroop(): void {
    const opcje = this.opcjeKolorow;
    const slowo = opcje[Math.floor(Math.random() * opcje.length)].klucz;
    let kolor = opcje[Math.floor(Math.random() * opcje.length)].klucz;
    while (kolor === slowo) kolor = opcje[Math.floor(Math.random() * opcje.length)].klucz;
    this.slowoStroopa.set(slowo);
    this.kolorStroopa.set(kolor);
    this.stan.set('gra');
    if (this.wariant === 'stroop-szybko') {
      this.timeout = setTimeout(() => {
        this.timeout = null; this.nastepnyStroop(false);
      }, 1700);
    }
  }

  odpowiedzStroop(odpowiedz: string): void {
    if (this.stan() !== 'gra') return;
    if (this.timeout !== null) clearTimeout(this.timeout);
    this.timeout = null;
    const cel = this.wariant === 'stroop-odwrotnie' ? this.slowoStroopa() : this.kolorStroopa();
    this.nastepnyStroop(odpowiedz === cel);
  }

  private nastepnyStroop(poprawnie: boolean): void {
    if (!poprawnie && this.wariant !== 'stroop-seria') { this.zakoncz(false); return; }
    if (!poprawnie) this.pudla.update(v => v + 1);
    else this.punkty.update(v => v + 100);
    if (this.wariant === 'stroop-seria' && this.pudla() >= 2) { this.zakoncz(false); return; }
    if (this.runda() >= (this.wariant === 'stroop-seria' ? 11 : 9)) { this.zakoncz(true); return; }
    this.runda.update(v => v + 1);
    this.nowyStroop();
  }

  // Różnica kolorów
  private noweKolory(): void {
    const hue = Math.floor(Math.random() * 360);
    const roznica = this.wariant === 'kolory-trudne' ? 7 : this.wariant === 'kolory-szybko' ? 12 : 20;
    this.bazowyKolor = 'hsl(' + hue + ' 58% 55%)';
    this.specjalnyKolor = 'hsl(' + hue + ' 72% ' + Math.min(78, 55 + roznica) + '%)';
    const pola = Array.from({ length: 16 }, () => this.bazowyKolor);
    const cel = Math.floor(Math.random() * pola.length);
    pola[cel] = this.specjalnyKolor;
    this.polaKolorow.set(pola);
    this.celKoloru.set(cel);
    this.stan.set('gra');
    if (this.wariant === 'kolory-szybko' && this.runda() === 0) {
      this.czasPozostaly.set(12);
      this.czasInterval = setInterval(() => this.czasPozostaly.update(v => Math.max(0, v - 1)), 1000);
      this.timeout = setTimeout(() => { this.timeout = null; this.zakoncz(false); }, 12_000);
    }
    if (this.wariant === 'kolory-ruchome' && this.ruchInterval === null) {
      this.ruchInterval = setInterval(() => {
        if (this.stan() !== 'gra') return;
        const polaNowe = [...this.polaKolorow()];
        const poprzedni = this.celKoloru();
        let nastepny = Math.floor(Math.random() * polaNowe.length);
        while (nastepny === poprzedni) nastepny = Math.floor(Math.random() * polaNowe.length);
        polaNowe[poprzedni] = this.bazowyKolor;
        polaNowe[nastepny] = this.specjalnyKolor;
        this.polaKolorow.set(polaNowe);
        this.celKoloru.set(nastepny);
      }, 900);
    }
  }

  kliknijKolor(indeks: number): void {
    if (this.stan() !== 'gra') return;
    if (indeks !== this.celKoloru()) {
      this.pudla.update(v => v + 1);
      if (this.wariant === 'kolory-trudne' || this.pudla() >= 2) this.zakoncz(false);
      return;
    }
    this.punkty.update(v => v + 100);
    if (this.runda() >= (this.wariant === 'kolory-szybko' ? 7 : 4)) { this.zakoncz(true); return; }
    this.runda.update(v => v + 1);
    this.noweKolory();
  }

  // Uderz krecika
  private rozpocznijKrecika(): void {
    this.trafieniaKrecika.set(0);
    const limit = this.wariant === 'krecik-szybko' ? 15 : 20;
    this.czasPozostaly.set(limit);
    this.stan.set('gra');
    this.losujPozycjeKrecika();
    this.interval = setInterval(() => this.losujPozycjeKrecika(),
      this.wariant === 'krecik-szybko' ? 480 : 820);
    this.czasInterval = setInterval(() => this.czasPozostaly.update(v => Math.max(0, v - 1)), 1000);
    this.timeout = setTimeout(() => {
      this.timeout = null; this.zakoncz(this.trafieniaKrecika() >= this.celTrafienKrecika());
    }, limit * 1000);
  }

  private celTrafienKrecika(): number { return this.wariant === 'krecik-seria' ? 14 : 10; }

  private losujPozycjeKrecika(): void {
    const pozycja = Math.floor(Math.random() * 9);
    this.pozycjaKrecika.set(pozycja);
    this.pozycjaPulapki.set(this.wariant === 'krecik-pulapki'
      ? (pozycja + 1 + Math.floor(Math.random() * 8)) % 9 : -1);
  }

  kliknijPoleKrecika(indeks: number): void {
    if (this.stan() !== 'gra') return;
    if (indeks === this.pozycjaKrecika()) {
      this.trafieniaKrecika.update(v => v + 1);
      this.punkty.update(v => v + 100);
      if (this.trafieniaKrecika() >= this.celTrafienKrecika()) { this.zakoncz(true); return; }
      this.losujPozycjeKrecika();
      return;
    }
    const trafionoPulapke = indeks === this.pozycjaPulapki();
    this.pudla.update(v => v + 1);
    if (this.wariant === 'krecik-seria' || (trafionoPulapke && this.wariant === 'krecik-pulapki') || this.pudla() >= 3) {
      this.zakoncz(false);
    }
  }

  // Próba zręczności na obracającym się pierścieniu
  private rozpocznijSkillCheck(): void {
    this.trafieniaSkill.set(0);
    this.pudlaSkill.set(0);
    this.kierunekWskazowki.set(this.wariant === 'skillcheck-odwrotnie' ? -1 : 1);
    this.katWskazowki.set(Math.floor(Math.random() * 360));
    this.losujStrefySkillCheck();
    this.stan.set('gra');
    this.interval = setInterval(() => {
      this.katWskazowki.update(kat => (kat + this.kierunekWskazowki() * 2.5 + 360) % 360);
    }, 16);
  }

  private losujStrefySkillCheck(): void {
    const pierwsza = Math.floor(Math.random() * 300) + 30;
    this.katyCelu.set(this.wariant === 'skillcheck-dwa'
      ? [pierwsza, (pierwsza + 155) % 360] : [pierwsza]);
  }

  kliknijSkillCheck(): void {
    if (this.stan() !== 'gra') return;
    const kat = this.katWskazowki();
    const trafienie = this.katyCelu().some(cel => {
      const roznica = Math.abs(((kat - cel + 540) % 360) - 180);
      return roznica <= (this.wariant === 'skillcheck-waski' ? 5 : 12);
    });
    if (trafienie) {
      this.trafieniaSkill.update(v => v + 1);
      this.punkty.update(v => v + (this.wariant === 'skillcheck-waski' ? 200 : 150));
      if (this.trafieniaSkill() >= 5) { this.zakoncz(true); return; }
      this.losujStrefySkillCheck();
    } else {
      this.pudlaSkill.update(v => v + 1);
      if (this.pudlaSkill() >= 3) { this.zakoncz(false); return; }
      this.losujStrefySkillCheck();
    }
  }

  // Szybkość pisania w wyzwaniu
  private rozpocznijPisanie(): void {
    const tekst = this.wariant === 'pisanie-dlugi'
      ? 'Dokładność, rytm i koncentracja pomagają osiągać lepsze wyniki podczas każdego treningu.'
      : 'Spokojny rytm pomaga pisać szybko i dokładnie.';
    this.tekstDoWpisania.set(this.tl.t(tekst));
    this.wpisanyTekst.set('');
    this.bledyPisania.set(0);
    if (this.wariant === 'pisanie-pamiec') {
      this.stan.set('podglad');
      this.timeout = setTimeout(() => { this.timeout = null; this.stan.set('gra'); }, 1800);
    } else this.stan.set('gra');
  }

  aktualizujPisanie(event: Event): void {
    if (this.stan() !== 'gra') return;
    const wartosc = (event.target as HTMLInputElement).value.slice(0, this.tekstDoWpisania().length);
    this.wpisanyTekst.set(wartosc);
    const tekst = [...this.tekstDoWpisania()];
    const bledy = [...wartosc].filter((znak, i) => znak !== tekst[i]).length;
    this.bledyPisania.set(bledy);
    if (wartosc.length === tekst.length) {
      const bezBledow = wartosc === this.tekstDoWpisania();
      const poprawnie = bezBledow || (this.wariant !== 'pisanie-bezbledne' && bledy <= 2);
      this.punkty.set(poprawnie ? Math.max(100, 1000 - bledy * 100) : 0);
      this.zakoncz(poprawnie);
    }
  }

  private zakoncz(sukces: boolean): void {
    if (this.stan() === 'wynik') return;
    this.wyczyscTimery();
    this.sukces.set(sukces);
    this.stan.set('wynik');
    if (!this.trybWyzwania && !this.zapisanoSamodzielnyWynik) {
      this.zapisanoSamodzielnyWynik = true;
      this.wynikiService.dodajWynikMinigry(this.slug, this.punkty(), sukces);
    }
    if (this.trybWyzwania && !this.wyemitowanoWynik) {
      this.wyemitowanoWynik = true;
      if (sukces) this.zaliczono.emit();
      else this.niezaliczono.emit();
    }
  }

  private wyczyscStan(): void {
    this.sukces.set(false); this.punkty.set(0); this.runda.set(0); this.pudla.set(0);
    this.wzorPodgladu.set([]); this.zaznaczoneKwadraty.set([]);
    this.ciagLiczb.set(''); this.wpisanyCiag.set('');
    this.polaKolorow.set([]); this.pozycjaKrecika.set(-1); this.pozycjaPulapki.set(-1);
    this.trafieniaKrecika.set(0); this.trafieniaSkill.set(0); this.pudlaSkill.set(0);
    this.wpisanyTekst.set(''); this.bledyPisania.set(0); this.czasPozostaly.set(20);
  }

  private wyczyscTimery(): void {
    if (this.timeout !== null) clearTimeout(this.timeout);
    if (this.interval !== null) clearInterval(this.interval);
    if (this.ruchInterval !== null) clearInterval(this.ruchInterval);
    if (this.czasInterval !== null) clearInterval(this.czasInterval);
    this.timeout = this.interval = this.ruchInterval = this.czasInterval = null;
  }
}