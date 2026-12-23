import { Component, inject } from '@angular/core';
import { JezykService } from '../../uslugi/jezyk.service';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';

@Component({ selector: 'app-wesprzyj', imports: [Nawigacja], templateUrl: './wesprzyj.html', styleUrl: '../kartka.css' })
export class Wesprzyj {
  readonly tl = inject(JezykService);
}
