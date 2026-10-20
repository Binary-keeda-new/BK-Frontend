export interface StockBuySellState {
  prices: number[];
  currentIndex: number | null;
  minPrice: number;
  minIndex: number | null;
  bestProfit: number;
  bestBuyIndex: number | null;
  bestSellIndex: number | null;
}

export interface StockBuySellInput {
  prices: number[];
}
