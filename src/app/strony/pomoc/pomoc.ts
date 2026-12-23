import { Component, inject } from '@angular/core';
import { JezykService } from '../../uslugi/jezyk.service';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';

@Component({ selector: 'app-pomoc', imports: [Nawigacja], templateUrl: './pomoc.html', styleUrl: '../kartka.css' })
export class Pomoc {
  readonly tl = inject(JezykService);
}
