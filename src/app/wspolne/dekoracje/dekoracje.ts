import { Component } from '@angular/core';

@Component({ selector: 'app-dekoracje', templateUrl: './dekoracje.html', styleUrl: './dekoracje.css' })
export class Dekoracje {
  // strona: l/p, gora: % wysokości okna, obrot: stopnie
  readonly ozdoby = [
    { typ: 'choinka', strona: 'l', gora: 12, obrot: -14 },
    { typ: 'balwan', strona: 'l', gora: 40, obrot: 8 },
    { typ: 'prezent', strona: 'l', gora: 66, obrot: -10 },
    { typ: 'choinka', strona: 'l', gora: 82, obrot: 16 },
    { typ: 'laska', strona: 'p', gora: 12, obrot: 18 },
    { typ: 'choinka', strona: 'p', gora: 34, obrot: 13 },
    { typ: 'balwan', strona: 'p', gora: 62, obrot: -9 },
    { typ: 'choinka', strona: 'p', gora: 82, obrot: -17 }
  ];
}
