import { Component, inject } from '@angular/core';
import { Aktualnosci } from '../../wspolne/aktualnosci/aktualnosci';
import { JezykService } from '../../uslugi/jezyk.service';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';

@Component({ selector: 'app-nowosci', imports: [Nawigacja, Aktualnosci], templateUrl: './nowosci.html', styleUrl: '../kartka.css' })
export class Nowosci {
  readonly tl = inject(JezykService);
}
