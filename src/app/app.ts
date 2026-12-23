import { Component, ElementRef, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { animujWejscia } from './wejscia';
import { Dekoracje } from './wspolne/dekoracje/dekoracje';
import { Snieg } from './wspolne/snieg/snieg';
import { UstawieniaService } from './uslugi/ustawienia.service';

@Component({ selector: 'app-root', imports: [RouterOutlet, Dekoracje, Snieg], templateUrl: './app.html', styleUrl: './app.css' })
export class App {
  private readonly ustawienia = inject(UstawieniaService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    inject(Router).events.subscribe(zdarzenie => {
      if (!(zdarzenie instanceof NavigationEnd)) return;
      // Chwila na wyrenderowanie strony i pobranie list z plików JSON.
      setTimeout(() => animujWejscia(this.host.nativeElement), 60);
    });
  }
}