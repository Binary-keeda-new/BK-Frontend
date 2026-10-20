import type { OperationDef } from "@/lib/engine/types";
import type { ConversionState, DecimalToBinaryInput, BinaryToDecimalInput } from "./types";
import { runDecimalToBinary, runBinaryToDecimal } from "./engine";
import { decimalToBinaryCode, binaryToDecimalCode } from "./code";

type AnyInput = DecimalToBinaryInput | BinaryToDecimalInput;

export const conversionOperations: OperationDef<AnyInput, ConversionState>[] = [
  {
    id: "decimal-to-binary",
    label: "Decimal → Binary",
    description: "Repeatedly divide by 2, collecting remainders from the bottom up.",
    run: (input) => runDecimalToBinary(input as DecimalToBinaryInput),
    sourceByLanguage: decimalToBinaryCode,
    complexity: { time: { single: "O(log n)" }, space: "O(log n) for the output digits" },
  },
  {
    id: "binary-to-decimal",
    label: "Binary → Decimal",
    description: "Multiply each bit by its positional power of 2 and sum.",
    run: (input) => runBinaryToDecimal(input as BinaryToDecimalInput),
    sourceByLanguage: binaryToDecimalCode,
    complexity: { time: { single: "O(bits)" }, space: "O(1)" },
  },
];
