import type { SourceByLanguage } from "@/lib/engine/types";

export const decimalToBinaryCode: SourceByLanguage = {
  cpp: {
    code: `string decimalToBinary(int n) {
    if (n == 0) return "0";
    string binary = "";
    while (n > 0) {
        int remainder = n % 2;
        binary = to_string(remainder) + binary;
        n = n / 2;
    }
    return binary;
}`,
    lineMap: { start: 3, divide: 6, done: 9 },
  },
  python: {
    code: `def decimal_to_binary(n):
    if n == 0:
        return "0"
    binary = ""
    while n > 0:
        remainder = n % 2
        binary = str(remainder) + binary
        n = n // 2
    return binary`,
    lineMap: { start: 4, divide: 7, done: 9 },
  },
  java: {
    code: `String decimalToBinary(int n) {
    if (n == 0) return "0";
    String binary = "";
    while (n > 0) {
        int remainder = n % 2;
        binary = remainder + binary;
        n = n / 2;
    }
    return binary;
}`,
    lineMap: { start: 3, divide: 6, done: 9 },
  },
  c: {
    code: `void decimalToBinary(int n, char* binary) {
    if (n == 0) {
        strcpy(binary, "0");
        return;
    }
    char temp[9];
    int idx = 0;
    while (n > 0) {
        temp[idx++] = (n % 2) + '0';
        n = n / 2;
    }
    for (int i = 0; i < idx; i++) {
        binary[i] = temp[idx - 1 - i];
    }
    binary[idx] = '\\0';
}`,
    lineMap: { start: 7, divide: 9, done: 15 },
  },
};

export const binaryToDecimalCode: SourceByLanguage = {
  cpp: {
    code: `int binaryToDecimal(string binary) {
    int result = 0;
    int n = binary.length();
    for (int i = 0; i < n; i++) {
        int position = n - 1 - i;
        int bitValue = binary[i] - '0';
        result += bitValue * (1 << position);
    }
    return result;
}`,
    lineMap: { start: 2, multiply: 7, done: 9 },
  },
  python: {
    code: `def binary_to_decimal(binary):
    result = 0
    n = len(binary)
    for i in range(n):
        position = n - 1 - i
        bit_value = int(binary[i])
        result += bit_value * (2 ** position)
    return result`,
    lineMap: { start: 2, multiply: 7, done: 8 },
  },
  java: {
    code: `int binaryToDecimal(String binary) {
    int result = 0;
    int n = binary.length();
    for (int i = 0; i < n; i++) {
        int position = n - 1 - i;
        int bitValue = binary.charAt(i) - '0';
        result += bitValue * (1 << position);
    }
    return result;
}`,
    lineMap: { start: 2, multiply: 7, done: 9 },
  },
  c: {
    code: `int binaryToDecimal(const char* binary) {
    int result = 0;
    int n = strlen(binary);
    for (int i = 0; i < n; i++) {
        int position = n - 1 - i;
        int bitValue = binary[i] - '0';
        result += bitValue * (1 << position);
    }
    return result;
}`,
    lineMap: { start: 2, multiply: 7, done: 9 },
  },
};
