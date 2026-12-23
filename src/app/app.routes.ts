import { Routes } from '@angular/router';
import { Pomoc } from './strony/pomoc/pomoc';
import { Autorzy } from './strony/autorzy/autorzy';
import { Wesprzyj } from './strony/wesprzyj/wesprzyj';
import { Nowosci } from './strony/nowosci/nowosci';
import { Glowna } from './strony/glowna/glowna';
import { Gra } from './strony/gra/gra';
import { Statystyki } from './strony/statystyki/statystyki';
import { Wyzwanie } from './strony/wyzwanie/wyzwanie';
import { WszystkieGry } from './strony/wszystkie-gry/wszystkie-gry';
import { Ustawienia } from './strony/ustawienia/ustawienia';

export const routes: Routes = [
  { path: '', component: Glowna, title: 'BenchmarkGames — sprawdź swoje możliwości' },
  { path: 'gry', component: WszystkieGry, title: 'Wszystkie gry — BenchmarkGames' },
  { path: 'statystyki', component: Statystyki, title: 'Statystyki — BenchmarkGames' },
  { path: 'wyzwanie', component: Wyzwanie, title: 'Wyzwanie dnia — BenchmarkGames' },
  { path: 'ustawienia', component: Ustawienia, title: 'Ustawienia — BenchmarkGames' },
  { path: 'nowosci', component: Nowosci, title: 'Nowości — BenchmarkGames' },
  { path: 'pomoc', component: Pomoc, title: 'Pomoc — BenchmarkGames' },
  { path: 'autorzy', component: Autorzy, title: 'Autorzy — BenchmarkGames' },
  { path: 'wesprzyj', component: Wesprzyj, title: 'Wesprzyj — BenchmarkGames' },
  { path: 'gra/:slug', component: Gra, title: 'Minigra — BenchmarkGames' },
  { path: '**', redirectTo: '' }
];
