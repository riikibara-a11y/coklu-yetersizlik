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
 *   Q  sessiz köşe      P  resimli pano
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
  // Ali: bahçeden ana girişe. Merdiven kısa yol, rampa uzun yol, yan kapı dar.
  ali: {
    map: [
      "######################",
      "#ggtgggggTTT#.p...pG.#",
      "#gSggggggTTT.........#",
      "#ggggggggTTTW........#",
      "#gtgggfggppp#........#",
      "#gggggggggtg#LLL.LLLL#",
      "#ggggpggggggW........#",
      "#gtgggggggggD........#",
      "#gggggggggggW.h.h.h..#",
      "#gggfgggtggg#........#",
      "#gRRRRRRRRRRR........#",
      "#ggggtggggggW.p..p...#",
      "######################",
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
      [4, 3, 4, 8, 0.06],
      [6, 6, 10, 6, 0.07],
      [13, 2, 20, 2, 0.06],
      [14, 7, 19, 7, 0.05],
      [17, 7, 17, 10, 0.08],
    ],
    seated: [],
    signs: [
      { text: "ANA GİRİŞ", x: 11, y: 1, side: "e", bg: "#4c63c9" },
      { text: "4-A ↑", x: 15, y: 6, side: "n", bg: "#2b8a6c" },
    ],
  },

  // Elif: uzun koridor, boş sınıf, resimli pano ve en uçta müzik odası.
  elif: {
    map: [
      "#####LLLL##W#W##LLLL##",
      "#S..........G........#",
      "#..f.............f...#",
      "#.....##L##.##L##....#",
      "W.....#c.c...c.c#..h.W",
      "#..P..#.........#..h.#",
      "W.....#c.c...c.c#....W",
      "#.....####...####....#",
      "#....................#",
      "#.p......f..f.....p..#",
      "#....................#",
      "#..h..........p...M..#",
      "####LLLL##WWWW##L###L#",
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
      [2, 8, 19, 8, 0.04],
      [1, 10, 20, 10, 0.035],
      [6, 2, 16, 2, 0.05],
      [18, 3, 18, 8, 0.05],
    ],
    seated: [
      [8, 4],
      [14, 4],
      [8, 6],
      [14, 6],
    ],
    signs: [{ text: "♪ → ↓", x: 20, y: 2, side: "e", bg: "#8b74d6" }],
  },

  // Can: kalabalık ve gürültülü kantin kısa yol; alt koridor uzun ama sakin.
  can: {
    map: [
      "#####WWW#####WWW######",
      "#S..#NNNNNNNNNNNN#..G#",
      "#...NNbNNbNNbNNbNN...#",
      "#...#NNNNNNNNNNNN#...#",
      "#...#NNbNNbNNbNNN#...#",
      "#...#NNNNNNNNNNNN#...#",
      "#.p.##LLLL..LLLL##.p.#",
      "#....................#",
      "#..f.....p.....f...Q.#",
      "#....................#",
      "####LLLL##WWWW##LLLL##",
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
      [5, 3, 16, 3, 0.05],
      [8, 1, 8, 5, 0.1],
      [14, 1, 14, 5, 0.09],
      [11, 1, 11, 5, 0.07],
      [2, 7, 19, 7, 0.04],
      [5, 9, 17, 9, 0.05],
      [11, 7, 11, 9, 0.1],
      [1, 2, 1, 9, 0.06],
    ],
    seated: [
      [6, 1],
      [6, 3],
      [9, 1],
      [12, 3],
      [15, 1],
      [7, 3],
      [10, 5],
      [13, 5],
      [13, 3],
      [16, 2],
    ],
    signs: [
      { text: "KANTİN", x: 3, y: 1, side: "e", bg: "#f0a35e" },
      { text: "SESSİZ KÖŞE", x: 19, y: 9, side: "s", bg: "#6d84e3" },
    ],
  },

  // Zeynep: bahçede kıvrılan kabartmalı yol, okul binasının kapısına çıkar.
  zeynep: {
    map: [
      "#WWW##WWW##WWW######W#",
      "#oooooooooooooooooGoo#",
      "#gtgggggtgggggtgggKgt#",
      "#ggggfggggggggggggKgg#",
      "#gKKKKKKKKKgggggggKgg#",
      "#gKgggtgggKgggtgggKgg#",
      "#gKgggpgggKggfggggKgg#",
      "#gKgtgggggKggggtggKgg#",
      "#gKgggggggKKKKKKKKKgg#",
      "#gKggtgggggggggggggtg#",
      "#gSggggggfgggggtggggg#",
      "#ggggtgggggggfgggtggg#",
      "######################",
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
      [4, 1, 14, 1, 0.05],
      [12, 3, 12, 9, 0.05],
      [7, 9, 7, 11, 0.06],
    ],
    seated: [],
    signs: [],
  },

  // Mert: kütüphaneden idare katına. Merdiven ve dar kapı kapalı; rampa alt koridorda.
  mert: {
    map: [
      "####WWWW##########W###",
      "#S..h.h..####.......G#",
      "#........TTT#.....A..#",
      "#..h.h.h.TTTD........#",
      "#........TTT#........#",
      "#.h.h.h..####.f..f...#",
      "#........####........#",
      "#.p.....p####...p....#",
      "#........RRRR........#",
      "#..f.....####..p.....#",
      "####LLLL##WWWW##LLLL##",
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
      [1, 6, 8, 6, 0.04],
      [14, 3, 20, 3, 0.05],
      [15, 4, 15, 6, 0.06],
      [2, 2, 8, 2, 0.05],
    ],
    seated: [],
    signs: [
      { text: "KÜTÜPHANE", x: 3, y: 1, side: "n", bg: "#2b8a6c" },
      { text: "İDARE", x: 15, y: 1, side: "n", bg: "#4c63c9" },
      { text: "♿ RAMPA ↓", x: 8, y: 6, side: "e", bg: "#4c63c9" },
    ],
  },
};
