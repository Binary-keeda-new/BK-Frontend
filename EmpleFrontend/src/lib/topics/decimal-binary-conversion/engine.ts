import type { ExecutionStep, ExecutionTrace } from "@/lib/engine/types";
import type { ConversionState, ConversionDetail, DecimalToBinaryInput, BinaryToDecimalInput, ConversionMode } from "./types";

function step(
  mode: ConversionMode,
  decimalValue: number,
  binaryValue: string,
  highlightPosition: number | null,
  detail: ConversionDetail | null,
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<ConversionState> {
  return { state: { mode, decimalValue, binaryValue, highlightPosition, detail }, tag, explanation, isFinal };
}

export function runDecimalToBinary(input: DecimalToBinaryInput): ExecutionTrace<ConversionState> {
  const { value } = input;
  const steps: ExecutionStep<ConversionState>[] = [];

  if (value < 0 || value > 255) {
    steps.push(step("decimal-to-binary", value, "", null, null, "error", "Enter a whole number between 0 and 255 (fits in 8 bits).", true));
    return { operationLabel: "Decimal → Binary", steps };
  }

  steps.push(step("decimal-to-binary", value, "", null, null, "start", `Converting ${value} to binary by repeatedly dividing by 2 and collecting remainders.`));

  if (value === 0) {
    steps.push(step("decimal-to-binary", value, "0", null, null, "done", "0 in decimal is 0 in binary.", true));
    return { operationLabel: "Decimal → Binary", steps };
  }

  let q = value;
  let binary = "";
  while (q > 0) {
    const remainder = q % 2;
    const quotient = Math.floor(q / 2);
    binary = String(remainder) + binary;
    steps.push(
      step("decimal-to-binary", value, binary, null, { quotient, remainder }, "divide", `${q} ÷ 2 = ${quotient} remainder ${remainder}. Binary so far: ${binary}.`)
    );
    q = quotient;
  }

  steps.push(step("decimal-to-binary", value, binary, null, null, "done", `Decimal ${value} = Binary ${binary}.`, true));
  return { operationLabel: "Decimal → Binary", steps };
}

export function runBinaryToDecimal(input: BinaryToDecimalInput): ExecutionTrace<ConversionState> {
  const { binary } = input;
  const steps: ExecutionStep<ConversionState>[] = [];

  if (binary.length === 0 || !/^[01]+$/.test(binary) || binary.length > 8) {
    steps.push(step("binary-to-decimal", 0, binary, null, null, "error", "Enter 1 to 8 binary digits (only 0s and 1s).", true));
    return { operationLabel: "Binary → Decimal", steps };
  }

  steps.push(step("binary-to-decimal", 0, binary, null, null, "start", `Converting binary ${binary} to decimal by summing each bit times its power of 2.`));

  const n = binary.length;
  let result = 0;
  for (let i = 0; i < n; i++) {
    const position = n - 1 - i;
    const bitValue = binary[i] === "1" ? 1 : 0;
    const term = bitValue * 2 ** position;
    result += term;
    steps.push(
      step("binary-to-decimal", result, binary, position, { position, bitValue, term }, "multiply", `Bit at position ${position} = ${bitValue}. ${bitValue} × 2^${position} = ${term}. Running total: ${result}.`)
    );
  }

  steps.push(step("binary-to-decimal", result, binary, null, null, "done", `Binary ${binary} = Decimal ${result}.`, true));
  return { operationLabel: "Binary → Decimal", steps };
}
