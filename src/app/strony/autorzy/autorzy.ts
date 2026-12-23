import { Component, inject, signal } from '@angular/core';
import { JezykService } from '../../uslugi/jezyk.service';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';

@Component({ selector: 'app-autorzy', imports: [Nawigacja], templateUrl: './autorzy.html', styleUrls: ['../kartka.css', './autorzy.css'] })
export class Autorzy {
  readonly tl = inject(JezykService);
  readonly autorzy = signal<{ nazwa: string; rola: string; opis: string; zdjecie: string }[]>([]);

  constructor() {
    fetch('autorzy.json', { cache: 'no-store' }).then(o => o.json()).then(l => this.autorzy.set(l)).catch(() => {});
  }
}
