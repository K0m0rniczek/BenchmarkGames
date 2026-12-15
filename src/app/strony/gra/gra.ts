import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
@Component({selector:'app-gra',imports:[RouterLink],templateUrl:'./gra.html',styleUrl:'./gra.css'})
export class Gra implements OnInit {
 readonly nazwa=signal('Minigra');readonly opis=signal('Ta minigra jest przygotowywana.');readonly symbol=signal('✦');
 private readonly gry:Record<string,{nazwa:string;opis:string;symbol:string}>={
 'czas-reakcji':{nazwa:'Czas reakcji',opis:'Sprawdź, jak szybko reagujesz na zmianę sygnału.',symbol:'◉'},
 'trener-celnosci':{nazwa:'Trener celności',opis:'Sprawdź precyzję i kontrolę ruchu myszką.',symbol:'⌖'},
 'pamiec-kwadraty':{nazwa:'Pamięć kwadratów',opis:'Zapamiętaj układ podświetlonych pól.',symbol:'▦'},
 'pamiec-liczb':{nazwa:'Pamięć liczb',opis:'Sprawdź, ile cyfr zdołasz zapamiętać.',symbol:'123'},
 'test-stroopa':{nazwa:'Test Stroopa',opis:'Sprawdź koncentrację w zadaniu z kolorami i słowami.',symbol:'Aa'},
 'szybkosc-pisania':{nazwa:'Szybkość pisania',opis:'Sprawdź swoje tempo przepisywania tekstu.',symbol:'⌨'},
 'roznica-kolorow':{nazwa:'Różnica kolorów',opis:'Znajdź pole różniące się od pozostałych.',symbol:'◩'},
 'uderz-krecika':{nazwa:'Uderz krecika',opis:'Klikaj pojawiające się cele i sprawdź swój refleks.',symbol:'✳'}
 };
 constructor(private route:ActivatedRoute){}
 ngOnInit(){const gra=this.gry[this.route.snapshot.paramMap.get('slug')??''];if(gra){this.nazwa.set(gra.nazwa);this.opis.set(gra.opis);this.symbol.set(gra.symbol);}}
}