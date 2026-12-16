import { Component, inject } from '@angular/core';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { UstawieniaService } from '../../uslugi/ustawienia.service';

@Component({
  selector: 'app-ustawienia',
  imports: [Nawigacja],
  templateUrl: './ustawienia.html',
  styleUrl: './ustawienia.css'
})
export class Ustawienia {
  readonly ustawienia = inject(UstawieniaService);

  zmienMotyw(event: Event): void {
    this.ustawienia.ustawTrybCiemny((event.target as HTMLInputElement).checked);
  }

  zmienAnimacje(event: Event): void {
    this.ustawienia.ustawOgraniczenieAnimacji((event.target as HTMLInputElement).checked);
  }
}
