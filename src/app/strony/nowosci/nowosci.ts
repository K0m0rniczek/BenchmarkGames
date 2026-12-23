import { Component, inject, signal } from '@angular/core';
import { JezykService } from '../../uslugi/jezyk.service';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';

interface Wydanie { nazwa: string; wersja: string; logi: string[]; }

@Component({ selector: 'app-nowosci', imports: [Nawigacja], templateUrl: './nowosci.html', styleUrls: ['../kartka.css', './nowosci.css'] })
export class Nowosci {
  readonly tl = inject(JezykService);
  readonly wydania = signal<Wydanie[]>([]);

  constructor() {
    fetch('nowosci.json', { cache: 'no-store' }).then(o => o.json()).then(l => this.wydania.set(l)).catch(() => {});
  }
}
