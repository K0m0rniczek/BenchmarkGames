export interface MiniGra {
  slug: string;
  nazwa: string;
  opis: string;
  kategoria: string;
  symbol: string;
  kolor: string;
  gotowa: boolean;
}

export const WSZYSTKIE_GRY: MiniGra[] = [
  { slug: 'czas-reakcji', nazwa: 'Czas reakcji', opis: 'Jak szybko reagujesz na zielony sygnał?', kategoria: 'Refleks', symbol: '◉', kolor: '#7252a8', gotowa: true },
  { slug: 'trener-celnosci', nazwa: 'Trener celności', opis: 'Traf 30 celów i sprawdź szybkość oraz precyzję ruchów myszką.', kategoria: 'Precyzja', symbol: '⌖', kolor: '#477a9c', gotowa: true },
  { slug: 'pamiec-kwadraty', nazwa: 'Pamięć kwadratów', opis: 'Zapamiętaj układ podświetlonych pól.', kategoria: 'Pamięć', symbol: '▦', kolor: '#bd6581', gotowa: false },
  { slug: 'pamiec-liczb', nazwa: 'Pamięć liczb', opis: 'Ile cyfr zdołasz zapamiętać?', kategoria: 'Pamięć', symbol: '123', kolor: '#c77a36', gotowa: false },
  { slug: 'test-stroopa', nazwa: 'Test Stroopa', opis: 'Nie daj się zmylić kolorom i słowom.', kategoria: 'Koncentracja', symbol: 'Aa', kolor: '#548568', gotowa: false },
  { slug: 'szybkosc-pisania', nazwa: 'Szybkość pisania', opis: 'Przepisz tekst i sprawdź swoje tempo oraz dokładność.', kategoria: 'Pisanie', symbol: '⌨', kolor: '#438d88', gotowa: true },
  { slug: 'roznica-kolorow', nazwa: 'Różnica kolorów', opis: 'Znajdź pole o innym odcieniu.', kategoria: 'Spostrzegawczość', symbol: '◩', kolor: '#b18b35', gotowa: false },
  { slug: 'uderz-krecika', nazwa: 'Uderz krecika', opis: 'Klikaj szybko pojawiające się cele.', kategoria: 'Refleks', symbol: '✳', kolor: '#bc5b4e', gotowa: false }
];
