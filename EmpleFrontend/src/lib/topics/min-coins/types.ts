export interface MinCoinsState {
  coins: number[];
  target: number;
  dp: (number | null)[];
  activeIndex: number | null;
  consideredCoin: number | null;
}

export interface MinCoinsInput {
  coins: number[];
  target: number;
}
