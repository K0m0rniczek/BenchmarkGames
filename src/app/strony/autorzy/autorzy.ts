import { Component, inject } from '@angular/core';
import { JezykService } from '../../uslugi/jezyk.service';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';

@Component({ selector: 'app-autorzy', imports: [Nawigacja], templateUrl: './autorzy.html', styleUrl: '../kartka.css' })
export class Autorzy {
  readonly tl = inject(JezykService);
}
