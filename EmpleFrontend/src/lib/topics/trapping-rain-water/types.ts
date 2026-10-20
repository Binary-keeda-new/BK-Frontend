export interface TrappingRainWaterState {
  heights: number[];
  left: number;
  right: number;
  leftMax: number;
  rightMax: number;
  trappedAt: number[]; // water level trapped above each bar, index-aligned with heights
  totalTrapped: number;
}

export interface TrappingRainWaterInput {
  heights: number[];
}
