import type { OgrenciKodu } from "@/data/oyunlar/empati";

/*
 * Onun Yerinde: her öğrencinin kendi mekânı.
 * Harita (her karakter 2 m × 2 m'lik bir kare):
 *   #  duvar            L  dolaplı duvar     W  pencereli duvar
 *   .  iç zemin         g  çim               o  taş döşeme
 *   S  başlangıç        G  sınıf kapısı (kuzey duvarda)   M  müzik odası (güney duvarda)
 *   A  görevli          D  dar kapı          T  merdiven (doğu-batı yönünde, 3 kare)
 *   R  rampa            K  kabartmalı yol    N  kantin zemini (gürültü)
 *   b  kantin masası    c  sıra ve sandalye  h  kitaplık
 *   t  ağaç             p  saksı bitkisi     f  bank
 *   Q  sessiz köşe      P  resimli pano      x  çöp kutusu
 *   v  içecek otomatı   u  su sebili         l  bahçe lambası     k  çiçek tarhı
 */

export type Sign = { text: string; x: number; y: number; side: "n" | "s" | "e" | "w"; bg: string };

export type Venue = {
  map: string[];
  outdoor: boolean;
  sky: string;
  floorA: string;
  floorB: string;
  wall: string;
  wallTop: string;
  trim: string;
  locker: string[];
  /** Yürüyen öğrenciler: [ax, ay, bx, by, hız] (aynı satır ya da sütunda) */
  walkers: [number, number, number, number, number][];
  /** Oturan öğrenciler: [x, y] — en yakın masaya ya da sıraya döner */
  seated: [number, number][];
  signs: Sign[];
};

export const VENUES: Record<OgrenciKodu, Venue> = {
  // Ali: geniş bahçeden ana binaya. Merdiven kısa yol, yan kapı dar; rampa bahçenin altından dolanır,
  // içeride iki dolap sırası arasındaki geçitlerden sınıfa çıkılır.
  ali: {
    map: [
      "##################################",
      "#ggtggkkkggglggtg#p..u.....x...G.#",
      "#gSgggggggggggTTT#...............#",
      "#ggggtgggfggggTTT....f.....f.....#",
      "#gtgggggggggggTTT#..............p#",
      "#gggggfgggtgggpppWLLLLLL...LLLLLL#",
      "#ggkkkggggggggggg#...............#",
      "#gggggggltgggggggW.v.....p.....x.#",
      "#gtggggggggggggggD...............#",
      "#ggggfggggggkkkggW..f.........f..#",
      "#gggggggtgggggggg#LLLL#.....#LLLL#",
      "#gglgggggggggtgggW...............#",
      "#ggggtggfgggggglg#p.....u.....p..#",
      "#gkkkggggggggggggW...............#",
      "#ggRRRRRRRRRRRRRRR...............#",
      "#gtgggfgggtggggfgW.x....f....f..p#",
      "#ggggggggggggtggg#...............#",
      "##################################",
    ],
    outdoor: true,
    sky: "#cfe2f6",
    floorA: "#eef1fb",
    floorB: "#e3e8f8",
    wall: "#e9d7c3",
    wallTop: "#c98f6b",
    trim: "#b9c6ee",
    locker: ["#6d84e3", "#93d3be", "#f6b89c"],
    walkers: [
      [7, 2, 7, 11, 0.067],
      [4, 11, 11, 11, 0.086],
      [19, 2, 31, 2, 0.05],
      [19, 8, 31, 8, 0.05],
      [20, 13, 31, 13, 0.055],
      [28, 11, 28, 16, 0.1],
      [24, 6, 24, 9, 0.1],
    ],
    seated: [],
    signs: [
      { text: "ANA GİRİŞ", x: 16, y: 1, side: "e", bg: "#4c63c9" },
      { text: "4-A ↑", x: 23, y: 6, side: "n", bg: "#2b8a6c" },
      { text: "SINIFLAR ↑", x: 19, y: 11, side: "n", bg: "#2b8a6c" },
    ],
  },

  // Elif: üst koridorda boş sınıf, ortada başka bir sınıf ve okuma köşesi, alttaki salonda resimli pano;
  // müzik odası en uçta.
  elif: {
    map: [
      "#####LLLL##WW#WW###LLLL##WWW##LLL#",
      "#S..............G...............u#",
      "#..f....p...........f......p.....#",
      "#.....######.######...h..h..h....#",
      "W.....#c.c.c...c.c#..............W",
      "#..x..#...........#...h..h..h....#",
      "W.....#c.c.c...c.c#..............W",
      "#.....#...........#..f......f....#",
      "#..p..#c.c.c...c.c#..............#",
      "#.....######.######LLLL....LLLLLL#",
      "#................................#",
      "#.p.....v.......f.......f....x...#",
      "#................................#",
      "#...LLLLLL....LLLLLL....LLLLLL...#",
      "#................................#",
      "#..h.h.........P.........p...h.h.#",
      "#.............x..............M...#",
      "####LLLL##WWWW##LLLL##WWWW##LLLL##",
    ],
    outdoor: false,
    sky: "#dfe6fb",
    floorA: "#eef1fb",
    floorB: "#e4e9f9",
    wall: "#dfe4f6",
    wallTop: "#a9b4e0",
    trim: "#c3b4ef",
    locker: ["#f4d985", "#c3b4ef", "#97a9ef"],
    walkers: [
      [2, 10, 31, 10, 0.021],
      [1, 12, 32, 12, 0.02],
      [2, 14, 31, 14, 0.021],
      [19, 4, 19, 8, 0.1],
      [32, 3, 32, 8, 0.1],
    ],
    seated: [
      [8, 4],
      [10, 6],
      [16, 4],
      [16, 8],
      [12, 8],
      [8, 8],
    ],
    signs: [
      { text: "♪ → ↓", x: 32, y: 14, side: "e", bg: "#8b74d6" },
    ],
  },

  // Can: kalabalık ve gürültülü büyük kantin kısa yol; alttaki koridor uzun ama sakin, iki sessiz köşesi var.
  can: {
    map: [
      "#####WWWW######WWWW######WWW######",
      "#S...#NNNNNNNNNNNNNNNNNNNN#.....G#",
      "#....NNNbNNNbNNNbNNNbNNNNNN....u.#",
      "#....#NNNNNNNNNNNNNNNNNNNN#......#",
      "#.v..#NNbNNNbNNNbNNNbNNNNN#..f...#",
      "#....#NNNNNNNNNNNNNNNNNNNN#......#",
      "#.x..#NNbNNNbNNNbNNNbNNNNN#.p....#",
      "#....#NNNNNNNNNNNNNNNNNNNN#......#",
      "#.p..###LLLL....LLLL#######..x...#",
      "#................................#",
      "#..f.....p..........p.......f....#",
      "#................................#",
      "#...LLLLLL...LLLLLLLL...LLLLLL...#",
      "#................................#",
      "#..Q....f.....u......v.....x..Q..#",
      "#................................#",
      "#..p.....f.....p.......f......p..#",
      "####LLLL##WWWW##LLLL##WWWW##LLLL##",
    ],
    outdoor: false,
    sky: "#e6e2fb",
    floorA: "#f1eefb",
    floorB: "#e7e3f7",
    wall: "#e4dff5",
    wallTop: "#b3a7dd",
    trim: "#f6b89c",
    locker: ["#93d3be", "#f6b89c", "#97a9ef"],
    walkers: [
      [6, 3, 25, 3, 0.032],
      [6, 5, 25, 5, 0.032],
      [6, 7, 25, 7, 0.032],
      [10, 1, 10, 7, 0.1],
      [14, 1, 14, 7, 0.1],
      [18, 1, 18, 7, 0.1],
      [22, 1, 22, 7, 0.1],
      [2, 9, 31, 9, 0.021],
      [1, 2, 1, 7, 0.1],
    ],
    seated: [
      [7, 2],
      [9, 2],
      [11, 4],
      [13, 4],
      [15, 6],
      [17, 6],
      [19, 2],
      [21, 2],
      [7, 6],
      [21, 4],
      [13, 2],
      [17, 4],
    ],
    signs: [
      { text: "KANTİN", x: 4, y: 1, side: "e", bg: "#f0a35e" },
      { text: "SESSİZ KÖŞE", x: 2, y: 16, side: "s", bg: "#6d84e3" },
      { text: "SESSİZ KÖŞE", x: 30, y: 16, side: "s", bg: "#6d84e3" },
    ],
  },

  // Zeynep: geniş bahçede çok kez dönen kabartmalı yol, okul binasının kapısına çıkar.
  zeynep: {
    map: [
      "#WWW##WWW##WWW##WWWW##WWW##WWW####",
      "#oooooooooooooooooooooooGoooooooo#",
      "#ggggglggggggggggglgggggKgggglggg#",
      "#ggtgggtgggggtggggggtgggKgggggtgg#",
      "#gggggggggggggkkggggggggKKKKggggg#",
      "#ggggfgggggggggggggggggggggKgggkg#",
      "#ggggggggKKKKKKKKKgggggggggKgggkg#",
      "#ggggggggKgggggggKggggtggggKggggg#",
      "#ggggtgggKggfggggKggkkgggggKggtgg#",
      "#lgggggggKgggtgggKgggggggggKggggg#",
      "#gggkkgggKgggggggKKKKKKKKKKKggggg#",
      "#ggggggggKggggggggggggggggggggggl#",
      "#gKKKKKKKKggggglgggggfggggggggggg#",
      "#gKgggggggggggggggggggtggggggfggg#",
      "#gKgggtgggggggtgggggggggggggggtgg#",
      "#gKggggggggfggggggggggggglggggggg#",
      "#gSgggggpgggggggggpgggggggggpgggg#",
      "##################################",
    ],
    outdoor: true,
    sky: "#05060c",
    floorA: "#d9d4c7",
    floorB: "#cfc9bb",
    wall: "#e9d7c3",
    wallTop: "#c98f6b",
    trim: "#b9c6ee",
    locker: ["#6d84e3"],
    walkers: [
      [3, 1, 20, 1, 0.035],
      [14, 5, 14, 11, 0.1],
      [22, 12, 31, 12, 0.067],
      [29, 5, 29, 12, 0.086],
    ],
    seated: [],
    signs: [],
  },

  // Mert: büyük kütüphaneden idare katına. Merdiven ve dar kapı kapalı; rampa en altta,
  // idare katında iki dolap sırası arasından görevliye ulaşılır.
  mert: {
    map: [
      "####WWWW####WWWW######WWWW######W#",
      "#S..h.h.h.h..p####p.....u.....G..#",
      "#.............TTT#..........A....#",
      "#..h.h.h.h.h..TTTD..f...f...f....#",
      "#.............TTT#...............#",
      "#.h.h.h.h.h...####LLLLL.....LLLLL#",
      "#.............####...............#",
      "#..f...f...x..####.p.....x.....p.#",
      "#.............####...............#",
      "#.p....v....p.####...f.......f...#",
      "#.............####...............#",
      "#...h.h.h.....####LLLL.....LLLLLL#",
      "#.............####...............#",
      "#.............RRRR...............#",
      "#.x...f....p..####.v....p....u...#",
      "#.............####...............#",
      "#..p....u.....####..f.....p...x..#",
      "####LLLL##WWWW##LLLL##WWWW##LLLL##",
    ],
    outdoor: false,
    sky: "#e3e9f7",
    floorA: "#f3efe6",
    floorB: "#ebe5d8",
    wall: "#e6e1d4",
    wallTop: "#b9a98a",
    trim: "#97a9ef",
    locker: ["#e0566a", "#6d84e3", "#f4d985"],
    walkers: [
      [2, 6, 12, 6, 0.06],
      [2, 12, 12, 12, 0.06],
      [19, 6, 31, 6, 0.05],
      [19, 12, 31, 12, 0.05],
      [26, 3, 26, 12, 0.067],
    ],
    seated: [],
    signs: [
      { text: "KÜTÜPHANE", x: 3, y: 1, side: "n", bg: "#2b8a6c" },
      { text: "İDARE", x: 25, y: 1, side: "n", bg: "#4c63c9" },
      { text: "♿ RAMPA ↓", x: 13, y: 6, side: "e", bg: "#4c63c9" },
    ],
  },
};
