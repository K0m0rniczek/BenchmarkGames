import { Component, ElementRef, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WSZYSTKIE_GRY } from '../../dane/gry';
import { JezykService } from '../../uslugi/jezyk.service';

@Component({ selector: 'app-karuzela-gier', imports: [RouterLink], templateUrl: './karuzela-gier.html', styleUrl: './karuzela-gier.css' })
export class KaruzelaGier implements OnDestroy {
  readonly tl = inject(JezykService);
  readonly gry = WSZYSTKIE_GRY;
  readonly wylosowana = signal('');
  private readonly tasma = viewChild.required<ElementRef<HTMLElement>>('tasma');
  wstrzymana = false;
  private pauzaDo = 0;
  private readonly zegar = setInterval(() => {
    const spokoj = document.documentElement.classList.contains('ograniczone-animacje') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!spokoj && !this.wstrzymana && Date.now() > this.pauzaDo) this.przesun(1);
  }, 3000);

  // Po ostatniej karcie wraca na początek (i odwrotnie).
  przesun(kierunek: 1 | -1): void {
    const el = this.tasma().nativeElement;
    const koniec = el.scrollWidth - el.clientWidth;
    if (kierunek === 1 && el.scrollLeft >= koniec - 5) el.scrollTo({ left: 0, behavior: 'smooth' });
    else if (kierunek === -1 && el.scrollLeft <= 5) el.scrollTo({ left: koniec, behavior: 'smooth' });
    else el.scrollBy({ left: kierunek * 246, behavior: 'smooth' });
  }

  losuj(): void {
    const i = Math.floor(Math.random() * this.gry.length);
    const el = this.tasma().nativeElement;
    const karta = el.children[i] as HTMLElement;
    this.wylosowana.set(this.gry[i].slug);
    this.pauzaDo = Date.now() + 8000;
    el.scrollTo({ left: karta.offsetLeft - (el.clientWidth - karta.offsetWidth) / 2, behavior: 'smooth' });
  }

  ngOnDestroy(): void { clearInterval(this.zegar); }
}
