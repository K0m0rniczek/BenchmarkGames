import { Component, inject } from '@angular/core';
import { JezykService } from '../../uslugi/jezyk.service';
import { Dekoracje } from '../../wspolne/dekoracje/dekoracje';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';

@Component({ selector: 'app-nowosci', imports: [Nawigacja, Dekoracje], templateUrl: './nowosci.html', styleUrl: './nowosci.css' })
export class Nowosci {
  readonly tl = inject(JezykService);
  // Nowe wpisy dodawaj na górze listy.
  readonly wpisy = [
    { tytul: 'Świąteczny wystrój', opis: 'Nowe kolory, choinki, bałwanki, prezenty i śnieg.' },
    { tytul: 'Strona Nowości', opis: 'Tutaj znajdziesz informacje o zmianach na stronie.' },
    { tytul: 'Zeszytowa strona główna', opis: 'Linie i margines jak w szkolnym zeszycie.' }
  ];
}
