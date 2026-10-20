export type ConversionMode = "decimal-to-binary" | "binary-to-decimal";

export interface ConversionDetail {
  quotient?: number;
  remainder?: number;
  position?: number;
  bitValue?: number;
  term?: number;
}

export interface ConversionState {
  mode: ConversionMode;
  decimalValue: number;
  binaryValue: string;
  highlightPosition: number | null;
  detail: ConversionDetail | null;
}

export interface DecimalToBinaryInput {
  value: number;
}

export interface BinaryToDecimalInput {
  binary: string;
}
