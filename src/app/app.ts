import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Dekoracje } from './wspolne/dekoracje/dekoracje';
import { UstawieniaService } from './uslugi/ustawienia.service';

@Component({ selector: 'app-root', imports: [RouterOutlet, Dekoracje], templateUrl: './app.html', styleUrl: './app.css' })
export class App {
  private readonly ustawienia = inject(UstawieniaService);
}