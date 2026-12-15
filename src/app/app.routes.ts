import { Routes } from '@angular/router';
import { Glowna } from './strony/glowna/glowna';
import { Gra } from './strony/gra/gra';

export const routes: Routes = [
  { path: '', component: Glowna, title: 'BenchmarkGames — sprawdź swoje możliwości' },
  { path: 'gra/:slug', component: Gra, title: 'Test — BenchmarkGames' },
  { path: '**', redirectTo: '' }
];