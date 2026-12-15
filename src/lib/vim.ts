/**
 * A small, pure Vim emulator for the playground in posts. It covers the
 * commands a beginner meets first, not all of Vim.
 *
 * Motions:  h j k l w b e 0 ^ $ gg G f F t T (with counts)
 * Edits:    d c y + motion or text object, dd cc yy, x D C r p P u .
 * Objects:  iw aw i" a" i' i` i( i[ i{ and their "a" versions
 * Insert:   i a I A o O, left with Esc or jj
 */
type Snapshot = { lines: string[]; row: number; col: number };

export type VimState = Snapshot & {
  mode: "normal" | "insert";
  /** Keys typed so far for an unfinished command, such as "d" or "2f" */
  pending: string;
  undo: Snapshot[];
  register: { text: string; linewise: boolean };
  /** Keys of the last change, replayed by "." */
  lastChange: string[];
  recording: string[];
};

type Target = { index: number; inclusive?: boolean; linewise?: boolean };
type Range = { start: number; end: number; linewise?: boolean };

const ARROWS: Record<string, string> = { ArrowLeft: "h", ArrowDown: "j", ArrowUp: "k", ArrowRight: "l" };
const PAIRS: Record<string, [string, string]> = {
  "(": ["(", ")"], ")": ["(", ")"], b: ["(", ")"],
  "[": ["[", "]"], "]": ["[", "]"],
  "{": ["{", "}"], "}": ["{", "}"], B: ["{", "}"],
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const charClass = (char: string | undefined) => (!char || /\s/.test(char) ? 0 : /\w/.test(char) ? 1 : 2);

export const createVim = (text: string): VimState => ({
  lines: text.split("\n"),
  row: 0,
  col: 0,
  mode: "normal",
  pending: "",
  undo: [],
  register: { text: "", linewise: false },
  lastChange: [],
  recording: [],
});

const toIndex = (s: Snapshot, row = s.row, col = s.col) =>
  s.lines.slice(0, row).reduce((sum, line) => sum + line.length + 1, 0) + col;

const toPosition = (lines: string[], index: number) => {
  let rest = Math.max(0, index);
  for (let row = 0; row < lines.length; row++) {
    if (rest <= lines[row].length) return { row, col: rest };
    rest -= lines[row].length + 1;
  }
  return { row: lines.length - 1, col: lines[lines.length - 1].length };
};

/** Keep the cursor on a character, as normal mode requires. */
const settle = (s: VimState): VimState => {
  const row = clamp(s.row, 0, s.lines.length - 1);
  return { ...s, row, col: clamp(s.col, 0, Math.max(0, s.lines[row].length - 1)) };
};

const save = (s: VimState): VimState => ({
  ...s,
  undo: [...s.undo.slice(-50), { lines: s.lines, row: s.row, col: s.col }],
});

const replaceRange = (s: VimState, { start, end }: Range, text = ""): VimState => {
  const all = s.lines.join("\n");
  const lines = (all.slice(0, start) + text + all.slice(end)).split("\n");
  return { ...s, lines, ...toPosition(lines, start) };
};

function findMotion(s: VimState, motion: string, count: number, counted: boolean): Target | null {
  const text = s.lines.join("\n");
  const line = s.lines[s.row];
  let i = toIndex(s);
  const onLine = (col: number, inclusive = false): Target => ({ index: toIndex(s, s.row, col), inclusive });
  const onRow = (row: number): Target => {
    const target = clamp(row, 0, s.lines.length - 1);
    return { index: toIndex(s, target, Math.min(s.col, s.lines[target].length)), linewise: true };
  };

  switch (motion[0]) {
    case "h": return onLine(Math.max(0, s.col - count));
    case "l": return onLine(Math.min(line.length, s.col + count));
    case "j": return onRow(s.row + count);
    case "k": return onRow(s.row - count);
    case "0": return onLine(0);
    case "^": return onLine(Math.max(0, line.search(/\S/)));
    case "$": return onLine(Math.max(0, line.length - 1), true);
    case "G": return onRow(counted ? count - 1 : s.lines.length - 1);
    case "g": return onRow(counted ? count - 1 : 0);
    case "w":
      for (let n = 0; n < count; n++) {
        const kind = charClass(text[i]);
        while (kind && i < text.length && charClass(text[i]) === kind) i++;
        while (i < text.length && !charClass(text[i])) i++;
      }
      return { index: i };
    case "e":
      for (let n = 0; n < count; n++) {
        i++;
        while (i < text.length && !charClass(text[i])) i++;
        while (i + 1 < text.length && charClass(text[i + 1]) === charClass(text[i])) i++;
      }
      return { index: Math.min(i, text.length - 1), inclusive: true };
    case "b":
      for (let n = 0; n < count; n++) {
        i--;
        while (i > 0 && !charClass(text[i])) i--;
        while (i > 0 && charClass(text[i - 1]) === charClass(text[i])) i--;
      }
      return { index: Math.max(0, i) };
    case "f":
    case "t": {
      let col = s.col;
      for (let n = 0; n < count && (n === 0 || col >= 0); n++) col = line.indexOf(motion[1], col + 1);
      return col < 0 ? null : onLine(motion[0] === "t" ? col - 1 : col, true);
    }
    case "F":
    case "T": {
      let col = s.col;
      for (let n = 0; n < count; n++) col = col > 0 ? line.lastIndexOf(motion[1], col - 1) : -1;
      return col < 0 ? null : onLine(motion[0] === "T" ? col + 1 : col);
    }
  }
  return null;
}

function findObject(s: VimState, object: string): Range | null {
  const around = object[0] === "a";
  const kind = object[1];
  const line = s.lines[s.row];
  const base = toIndex(s, s.row, 0);

  if (kind === "w") {
    const type = charClass(line[s.col]);
    let start = s.col;
    let end = s.col + 1;
    while (start > 0 && charClass(line[start - 1]) === type) start--;
    while (end < line.length && charClass(line[end]) === type) end++;
    if (around) {
      if (/\s/.test(line[end] ?? "")) while (/\s/.test(line[end] ?? "")) end++;
      else while (start > 0 && /\s/.test(line[start - 1])) start--;
    }
    return { start: base + start, end: base + Math.min(end, line.length) };
  }

  if (/["'`]/.test(kind)) {
    const marks = Array.from(line).flatMap((char, i) => (char === kind ? [i] : []));
    for (let n = 0; n + 1 < marks.length; n += 2) {
      if (marks[n + 1] < s.col) continue;
      return { start: base + marks[n] + (around ? 0 : 1), end: base + marks[n + 1] + (around ? 1 : 0) };
    }
    return null;
  }

  const [open, close] = PAIRS[kind];
  const text = s.lines.join("\n");
  const cursor = toIndex(s);
  let start = cursor;
  for (let depth = text[cursor] === close ? -1 : 0; start >= 0; start--) {
    if (text[start] === close) depth++;
    else if (text[start] === open && depth-- === 0) break;
  }
  // Not inside a pair: like recent Neovim, use the next one on this line.
  if (start < 0) start = line.indexOf(open, s.col) < 0 ? -1 : base + line.indexOf(open, s.col);
  if (start < 0) return null;
  let end = start + 1;
  for (let depth = 0; end < text.length; end++) {
    if (text[end] === open) depth++;
    else if (text[end] === close && depth-- === 0) break;
  }
  if (end >= text.length) return null;
  if (around) return { start, end: end + 1 };
  // A block whose brackets sit on their own lines: take the whole lines between them.
  const from = toPosition(s.lines, start).row + 1;
  const to = toPosition(s.lines, end);
  if (text[start + 1] === "\n" && !s.lines[to.row].slice(0, to.col).trim() && from < to.row) {
    return { ...rowsRange(s, from, to.row - 1), linewise: true };
  }
  return { start: start + 1, end };
}

type Result = { state: VimState; changed: boolean };
const moved = (state: VimState): Result => ({ state: settle(state), changed: false });
const edited = (state: VimState): Result => ({ state: state.mode === "insert" ? state : settle(state), changed: true });

function operate(s: VimState, operator: string, range: Range, linewise = false): Result {
  const text = s.lines.join("\n");
  const register = { text: text.slice(range.start, range.end), linewise };
  const start = toPosition(s.lines, range.start);
  if (operator === "y") return moved({ ...s, register, row: start.row, col: linewise ? s.col : start.col });

  const before = { ...save(s), register };
  if (!linewise) {
    return edited({ ...replaceRange(before, range), mode: operator === "c" ? "insert" : "normal" });
  }
  const last = toPosition(s.lines, range.end).row;
  const indent = s.lines[start.row].match(/^\s*/)![0];
  const lines = [...s.lines];
  lines.splice(start.row, last - start.row + 1, ...(operator === "c" ? [indent] : []));
  if (!lines.length) lines.push("");
  const row = Math.min(start.row, lines.length - 1);
  if (operator === "c") return edited({ ...before, lines, row, col: indent.length, mode: "insert" });
  return edited({ ...before, lines, row, col: s.col });
}

const rowsRange = (s: VimState, from: number, to: number): Range => {
  const last = Math.min(to, s.lines.length - 1);
  return { start: toIndex(s, from, 0), end: toIndex(s, last, s.lines[last].length) };
};

function simpleCommand(s: VimState, key: string, count: number): Result | null {
  const line = s.lines[s.row];
  const insertAt = (col: number) => edited({ ...save(s), col, mode: "insert" });
  switch (key[0]) {
    case "i": return insertAt(s.col);
    case "a": return insertAt(Math.min(line.length, s.col + 1));
    case "I": return insertAt(Math.max(0, line.search(/\S/)));
    case "A": return insertAt(line.length);
    case "o":
    case "O": {
      const row = key === "o" ? s.row + 1 : s.row;
      const indent = line.match(/^\s*/)![0];
      const lines = [...s.lines];
      lines.splice(row, 0, indent);
      return edited({ ...save(s), lines, row, col: indent.length, mode: "insert" });
    }
    case "x":
      if (!line) return moved(s);
      return operate(s, "d", { start: toIndex(s), end: toIndex(s, s.row, Math.min(line.length, s.col + count)) });
    case "D": return operate(s, "d", { start: toIndex(s), end: toIndex(s, s.row, line.length) });
    case "C": return operate(s, "c", { start: toIndex(s), end: toIndex(s, s.row, line.length) });
    case "r": {
      if (s.col + count > line.length) return moved(s);
      const at = toIndex(s);
      const next = replaceRange(save(s), { start: at, end: at + count }, key[1].repeat(count));
      return edited({ ...next, col: s.col + count - 1 });
    }
    case "p":
    case "P": {
      const { text, linewise } = s.register;
      if (!text) return moved(s);
      if (linewise) {
        const row = key === "p" ? s.row + 1 : s.row;
        const lines = [...s.lines];
        lines.splice(row, 0, ...text.split("\n"));
        return edited({ ...save(s), lines, row, col: Math.max(0, lines[row].search(/\S/)) });
      }
      const at = toIndex(s) + (key === "p" && line ? 1 : 0);
      const next = replaceRange(save(s), { start: at, end: at }, text);
      return edited({ ...next, ...toPosition(next.lines, at + text.length - 1) });
    }
    case "u": {
      const previous = s.undo[s.undo.length - 1];
      return moved(previous ? { ...s, ...previous, undo: s.undo.slice(0, -1) } : s);
    }
  }
  return null;
}

/** Runs a full command. "wait" means more keys are needed, null means it isn't valid. */
function execute(s: VimState, keys: string): Result | "wait" | null {
  const [, first, operator, second, rest] = keys.match(/^([1-9]\d*)?(?:([dcy])([1-9]\d*)?)?([^]*)$/)!;
  const counted = Boolean(first || second);
  const count = Math.min(999, Number(first ?? 1) * Number(second ?? 1));
  if (rest === "" || rest === "g" || /^[fFtT]$/.test(rest) || (!operator && rest === "r") || (operator && /^[ia]$/.test(rest))) {
    return "wait";
  }
  const isMotion = /^(?:[hjklwbe0^$G]|gg|[fFtT][^]$)/.test(rest);

  if (!operator) {
    if (!isMotion) return simpleCommand(s, rest, count);
    const target = findMotion(s, rest, count, counted);
    return moved(target ? { ...s, ...toPosition(s.lines, target.index) } : s);
  }
  if (rest === operator) return operate(s, operator, rowsRange(s, s.row, s.row + count - 1), true);
  if (/^[ia][w"'`()b[\]{}B]$/.test(rest)) {
    const range = findObject(s, rest);
    return range ? operate(s, operator, range, range.linewise) : moved(s);
  }
  if (!isMotion) return null;

  // Like Vim, "cw" changes to the end of the word and keeps the space after it.
  const onWord = charClass(s.lines[s.row][s.col]) > 0;
  if (operator === "c" && rest === "w" && onWord) {
    const word = findObject(s, "iw")!;
    if (count === 1) return operate(s, "c", { start: toIndex(s), end: word.end });
  }
  const motion = operator === "c" && rest === "w" && onWord ? "e" : rest;
  const target = findMotion(s, motion, count, counted);
  if (!target) return moved(s);
  const here = toIndex(s);
  if (target.linewise) {
    const row = toPosition(s.lines, target.index).row;
    return operate(s, operator, rowsRange(s, Math.min(row, s.row), Math.max(row, s.row)), true);
  }
  let end = Math.max(here, target.index) + (target.inclusive ? 1 : 0);
  // "dw" on the last word of a line stops at the end of that line.
  if (motion === "w") end = Math.min(end, toIndex(s, s.row, s.lines[s.row].length));
  return operate(s, operator, { start: Math.min(here, target.index), end: Math.min(end, s.lines.join("\n").length) });
}

function insertKey(s: VimState, key: string): VimState {
  const leave = (state: VimState): VimState => {
    const lastChange = [...s.recording, "Escape"];
    return settle({ ...state, mode: "normal", col: Math.max(0, state.col - 1), lastChange, recording: [] });
  };
  if (key === "Escape") return leave(s);

  const at = toIndex(s);
  // My own mapping: typing jj leaves insert mode.
  if (key === "j" && s.recording[s.recording.length - 1] === "j" && s.lines[s.row][s.col - 1] === "j") {
    return { ...leave(replaceRange(s, { start: at - 1, end: at })), lastChange: [...s.recording.slice(0, -1), "Escape"] };
  }
  const recorded = { ...s, recording: [...s.recording, key] };
  if (key === "Backspace") return at > 0 ? replaceRange(recorded, { start: at - 1, end: at }) : s;
  const text = key === "Enter" ? "\n" : key;
  if (text.length !== 1) return s;
  const next = replaceRange(recorded, { start: at, end: at }, text);
  return { ...next, ...toPosition(next.lines, at + 1) };
}

/** Applies one key (a character, "Escape", "Backspace", "Enter" or an arrow). */
export function press(s: VimState, rawKey: string): VimState {
  if (s.mode === "insert") return insertKey(s, rawKey);
  const key = ARROWS[rawKey] ?? rawKey;
  if (key === "Escape") return { ...s, pending: "", recording: [] };
  if (key.length !== 1) return s;
  if (key === "." && !s.pending) {
    const replayed = s.lastChange.reduce(press, { ...s, recording: [] });
    return { ...replayed, lastChange: s.lastChange };
  }

  const pending = s.pending + key;
  const recording = [...(s.pending ? s.recording : []), key];
  const result = execute({ ...s, pending: "" }, pending);
  if (result === "wait") return { ...s, pending, recording };
  if (!result) return { ...s, pending: "", recording: [] };
  if (result.state.mode === "insert") return { ...result.state, recording };
  return { ...result.state, recording: [], lastChange: result.changed ? recording : s.lastChange };
}

/** Splits "ciwhello<Esc>" into keys. */
export const parseKeys = (keys: string): string[] =>
  (keys.match(/<Esc>|<CR>|[^]/g) ?? []).map((key) => ({ "<Esc>": "Escape", "<CR>": "Enter" })[key] ?? key);
