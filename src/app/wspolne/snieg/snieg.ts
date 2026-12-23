import { Component, ElementRef, OnDestroy, afterNextRender, inject, viewChild } from '@angular/core';

@Component({
  selector: 'app-snieg',
  template: '<canvas #plotno aria-hidden="true"></canvas>',
  styles: 'canvas { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; opacity: .6; }'
})
export class Snieg implements OnDestroy {
  private readonly plotno = viewChild.required<ElementRef<HTMLCanvasElement>>('plotno');
  private klatka = 0;

  constructor() {
    afterNextRender(() => this.start());
  }

  private start(): void {
    const c = this.plotno().nativeElement, ctx = c.getContext('2d');
    if (!ctx) return;
    const platki = Array.from({ length: 140 }, () => ({
      x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 2.5,
      faza: Math.random() * 6.3, fala: 8 + Math.random() * 22
    }));
    const klasy = document.documentElement.classList;
    let poprzedni = 0;
    const rysuj = (czas: number) => {
      const stoi = klasy.contains('ograniczone-animacje') || matchMedia('(prefers-reduced-motion: reduce)').matches;
      const dt = stoi ? 0 : Math.min(czas - poprzedni, 50) / 1000;
      poprzedni = czas;
      if (c.width !== c.clientWidth || c.height !== c.clientHeight) { c.width = c.clientWidth; c.height = c.clientHeight; }
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = klasy.contains('motyw-ciemny') ? '#fff' : '#86b4dc';
      for (const p of platki) {
        p.y = (p.y + dt * p.r * 12 / (c.height || 1)) % 1;
        ctx.beginPath();
        ctx.arc(p.x * c.width + Math.sin(czas / 1100 + p.faza) * (stoi ? 0 : p.fala), p.y * c.height, p.r, 0, 7);
        ctx.fill();
      }
      this.klatka = requestAnimationFrame(rysuj);
    };
    this.klatka = requestAnimationFrame(rysuj);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.klatka);
  }
}
