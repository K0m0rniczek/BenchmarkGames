import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ReakcjaService {
  private readonly platformId = inject(PLATFORM_ID);
  private timeout: ReturnType<typeof setTimeout> | null = null;
  private frame: number | null = null;
  private context: AudioContext | null = null;

  readonly dzwiekWlaczone = signal(false);

  zaplanujSygnal(gotowy: (momentSygnalu: number) => void): void {
    this.anuluj();
    if (!isPlatformBrowser(this.platformId)) return;

    const opoznienie = this.losoweOpoznienie();
    this.timeout = setTimeout(() => {
      this.timeout = null;
      if (document.hidden) {
        this.zaplanujSygnal(gotowy);
        return;
      }
      this.frame = requestAnimationFrame(() => {
        this.frame = null;
        const moment = performance.now();
        gotowy(moment);
        if (this.dzwiekWlaczone()) this.zagrajSygnal();
      });
    }, opoznienie);
  }

  anuluj(): void {
    if (this.timeout !== null) clearTimeout(this.timeout);
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.timeout = null;
    this.frame = null;
  }

  przelaczDzwiek(): void {
    this.dzwiekWlaczone.update(wlaczony => !wlaczony);
    if (this.dzwiekWlaczone() && isPlatformBrowser(this.platformId)) {
      try {
        this.context ??= new AudioContext();
        void this.context.resume();
      } catch {
        // Dźwięk pozostaje opcjonalny.
      }
    }
  }

  private losoweOpoznienie(): number {
    const przedzialy = [[1400, 1900], [2100, 2600], [2800, 3400], [3600, 4200]] as const;
    const [minimum, maksimum] = przedzialy[Math.floor(Math.random() * przedzialy.length)];
    return minimum + Math.floor(Math.random() * (maksimum - minimum + 1));
  }

  private zagrajSygnal(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      this.context ??= new AudioContext();
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.frequency.value = 760;
      oscillator.type = 'sine';
      gain.gain.setValueAtTime(0.0001, this.context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, this.context.currentTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.09);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start();
      oscillator.stop(this.context.currentTime + 0.1);
    } catch {
      // Dźwięk jest opcjonalny i nie może blokować pomiaru.
    }
  }
}
