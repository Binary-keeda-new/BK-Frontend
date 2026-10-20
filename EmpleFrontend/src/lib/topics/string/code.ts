import type { SourceByLanguage } from "@/lib/engine/types";

export const accessCode: SourceByLanguage = {
  cpp: {
    code: `char accessAt(const string& str, int index) {
    if (index < 0 || index >= (int)str.size()) {
        return '\\0'; // invalid index
    }
    return str[index];
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
  python: {
    code: `def access_at(s, index):
    if index < 0 or index >= len(s):
        return None  # invalid index
    return s[index]`,
    lineMap: { start: 1, error: 3, done: 4 },
  },
  java: {
    code: `char accessAt(String s, int index) {
    if (index < 0 || index >= s.length()) {
        return '\\0'; // invalid index
    }
    return s.charAt(index);
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
  c: {
    code: `char accessAt(const char* str, int index, int length) {
    if (index < 0 || index >= length) {
        return '\\0'; // invalid index
    }
    return str[index];
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
};

export const insertCode: SourceByLanguage = {
  cpp: {
    code: `string insertAt(string str, int index, char ch) {
    if (index < 0 || index > (int)str.size()) {
        return str; // invalid index
    }
    str.push_back(' '); // grow by one
    for (int i = (int)str.size() - 1; i > index; i--) {
        str[i] = str[i - 1];
    }
    str[index] = ch;
    return str;
}`,
    lineMap: { start: 1, error: 3, shift: 7, place: 9, done: 10 },
  },
  python: {
    code: `def insert_at(s, index, ch):
    if index < 0 or index > len(s):
        return s  # invalid index
    chars = list(s) + [" "]
    for i in range(len(chars) - 1, index, -1):
        chars[i] = chars[i - 1]
    chars[index] = ch
    return "".join(chars)`,
    lineMap: { start: 1, error: 3, shift: 6, place: 7, done: 8 },
  },
  java: {
    code: `String insertAt(String s, int index, char ch) {
    if (index < 0 || index > s.length()) {
        return s; // invalid index
    }
    char[] chars = new char[s.length() + 1];
    for (int i = 0; i < s.length(); i++) chars[i] = s.charAt(i);
    for (int i = chars.length - 1; i > index; i--) {
        chars[i] = chars[i - 1];
    }
    chars[index] = ch;
    return new String(chars);
}`,
    lineMap: { start: 1, error: 3, shift: 8, place: 10, done: 11 },
  },
  c: {
    code: `void insertAt(char* str, int len, int index, char ch) {
    if (index < 0 || index > len) {
        return; // invalid index
    }
    for (int i = len; i > index; i--) {
        str[i] = str[i - 1];
    }
    str[index] = ch;
    str[len + 1] = '\\0';
}`,
    lineMap: { start: 1, error: 3, shift: 6, place: 8, done: 9 },
  },
};

export const updateCode: SourceByLanguage = {
  cpp: {
    code: `void updateAt(string& str, int index, char ch) {
    if (index < 0 || index >= (int)str.size()) {
        return; // invalid index
    }
    str[index] = ch;
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
  python: {
    code: `def update_at(s, index, ch):
    if index < 0 or index >= len(s):
        return s  # invalid index
    return s[:index] + ch + s[index + 1:]`,
    lineMap: { start: 1, error: 3, done: 4 },
  },
  java: {
    code: `String updateAt(String s, int index, char ch) {
    if (index < 0 || index >= s.length()) {
        return s; // invalid index
    }
    char[] chars = s.toCharArray();
    chars[index] = ch;
    return new String(chars);
}`,
    lineMap: { start: 1, error: 3, done: 6 },
  },
  c: {
    code: `void updateAt(char* str, int len, int index, char ch) {
    if (index < 0 || index >= len) {
        return; // invalid index
    }
    str[index] = ch;
}`,
    lineMap: { start: 1, error: 3, done: 5 },
  },
};

export const deleteCode: SourceByLanguage = {
  cpp: {
    code: `string deleteAt(string str, int index) {
    if (index < 0 || index >= (int)str.size()) {
        return str; // invalid index
    }
    for (int i = index; i < (int)str.size() - 1; i++) {
        str[i] = str[i + 1];
    }
    str.pop_back();
    return str;
}`,
    lineMap: { start: 1, error: 3, shift: 6, done: 8 },
  },
  python: {
    code: `def delete_at(s, index):
    if index < 0 or index >= len(s):
        return s  # invalid index
    chars = list(s)
    for i in range(index, len(chars) - 1):
        chars[i] = chars[i + 1]
    chars.pop()
    return "".join(chars)`,
    lineMap: { start: 1, error: 3, shift: 6, done: 7 },
  },
  java: {
    code: `String deleteAt(String s, int index) {
    if (index < 0 || index >= s.length()) {
        return s; // invalid index
    }
    char[] chars = s.toCharArray();
    for (int i = index; i < chars.length - 1; i++) {
        chars[i] = chars[i + 1];
    }
    return new String(chars, 0, chars.length - 1);
}`,
    lineMap: { start: 1, error: 3, shift: 7, done: 9 },
  },
  c: {
    code: `void deleteAt(char* str, int len, int index) {
    if (index < 0 || index >= len) {
        return; // invalid index
    }
    for (int i = index; i < len - 1; i++) {
        str[i] = str[i + 1];
    }
    str[len - 1] = '\\0';
}`,
    lineMap: { start: 1, error: 3, shift: 6, done: 8 },
  },
};
