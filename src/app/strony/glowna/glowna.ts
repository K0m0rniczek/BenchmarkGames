import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

export interface MiniGra { slug:string; nazwa:string; opis:string; kategoria:string; symbol:string; kolor:string; poziom:string; }

@Component({selector:'app-glowna',imports:[RouterLink],templateUrl:'./glowna.html',styleUrl:'./glowna.css'})
export class Glowna implements OnInit,OnDestroy {
 readonly wszystkieGry:MiniGra[]=[
 {slug:'czas-reakcji',nazwa:'Czas reakcji',opis:'Jak szybko reagujesz na sygnał?',kategoria:'REFLEKS',symbol:'◉',kolor:'fiolet',poziom:'Szybki test'},
 {slug:'trener-celnosci',nazwa:'Trener celności',opis:'Sprawdź precyzję swojej myszki.',kategoria:'PRECYZJA',symbol:'⌖',kolor:'niebieski',poziom:'Celność'},
 {slug:'pamiec-kwadraty',nazwa:'Pamięć kwadratów',opis:'Zapamiętaj układ podświetlonych pól.',kategoria:'PAMIĘĆ',symbol:'▦',kolor:'rozowy',poziom:'Zapamiętywanie'},
 {slug:'pamiec-liczb',nazwa:'Pamięć liczb',opis:'Ile cyfr zdołasz zapamiętać?',kategoria:'PAMIĘĆ',symbol:'123',kolor:'pomaranczowy',poziom:'Koncentracja'},
 {slug:'test-stroopa',nazwa:'Test Stroopa',opis:'Nie daj się zmylić kolorom i słowom.',kategoria:'KONCENTRACJA',symbol:'Aa',kolor:'zielony',poziom:'Skupienie'},
 {slug:'szybkosc-pisania',nazwa:'Szybkość pisania',opis:'Sprawdź swoje tempo pisania.',kategoria:'PISANIE',symbol:'⌨',kolor:'turkusowy',poziom:'WPM'},
 {slug:'roznica-kolorow',nazwa:'Różnica kolorów',opis:'Znajdź pole o innym odcieniu.',kategoria:'SPOSTRZEGAWCZOŚĆ',symbol:'◩',kolor:'zolty',poziom:'Spostrzegawczość'},
 {slug:'uderz-krecika',nazwa:'Uderz krecika',opis:'Klikaj szybko pojawiające się cele.',kategoria:'REFLEKS',symbol:'✳',kolor:'czerwony',poziom:'Szybkość'}
 ];
 readonly widoczneGry=signal<MiniGra[]>([]);
 readonly losowaMinigra=signal<MiniGra>(this.wszystkieGry[0]);
 readonly uruchamianaGra=signal<string|null>(null);
 private zegar:ReturnType<typeof setTimeout>|undefined;
 private opoznienie:ReturnType<typeof setTimeout>|undefined;
 constructor(private router:Router){}
 ngOnInit(){this.losujGry();this.zaplanujLosowanie();}
 ngOnDestroy(){if(this.zegar)clearTimeout(this.zegar);if(this.opoznienie)clearTimeout(this.opoznienie);}
 otworzGre(gra:MiniGra){if(this.uruchamianaGra())return;this.uruchamianaGra.set(gra.slug);this.opoznienie=setTimeout(()=>void this.router.navigate(['/gra',gra.slug]),520);}
 get codzienneWyzwanie(){return this.wszystkieGry[3];}
 private losujGry(){const pula=[...this.wszystkieGry],wynik:MiniGra[]=[];while(wynik.length<4){wynik.push(pula.splice(Math.floor(Math.random()*pula.length),1)[0]);}this.widoczneGry.set(wynik);const pozostale=this.wszystkieGry.filter(g=>!wynik.some(w=>w.slug===g.slug));this.losowaMinigra.set(pozostale[Math.floor(Math.random()*pozostale.length)]);}
 private zaplanujLosowanie(){this.zegar=setTimeout(()=>{this.losujGry();this.zaplanujLosowanie();},20000+Math.floor(Math.random()*10001));}
}