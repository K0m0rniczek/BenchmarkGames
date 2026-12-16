import { Directive, EventEmitter, HostListener, Output } from '@angular/core';

/**
 * Wspólna obsługa spacji dla minigierek.
 * Przycisk z fokusem zachowuje natywne zachowanie klawiatury,
 * a spacja poza polami tekstowymi wywołuje akcję aktywnej minigry.
 */
@Directive({
  selector: '[obslugaSpacji]',
  standalone: true
})
export class ObslugaSpacji {
  @Output() spacja = new EventEmitter<void>();

  @HostListener('window:keydown', ['$event'])
  obsluzKlawisz(event: KeyboardEvent): void {
    if (event.code !== 'Space' || event.repeat || event.defaultPrevented) return;

    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'BUTTON' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || target?.isContentEditable) return;

    event.preventDefault();
    this.spacja.emit();
  }
}
