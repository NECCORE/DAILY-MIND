export const GAME_VERSION = 1;
export const MAX_ATTEMPTS = 6;
const DAY_MS = 86_400_000;

export type DailyChallenge = {
  id: string;
  date: string;
  version: number;
  title: string;
  prompt: string;
  answer: number;
  explanation: string;
  category: string;
};

export type PublicChallenge = Omit<DailyChallenge, 'answer' | 'explanation'>;

function utcDayIndex(date: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Date must use the YYYY-MM-DD format.');
  }
  const timestamp = Date.parse(`${date}T00:00:00.000Z`);
  if (
    !Number.isFinite(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== date
  ) {
    throw new Error('Invalid calendar date.');
  }
  return Math.floor(timestamp / DAY_MS);
}

export function createDailyChallenge(date: string): DailyChallenge {
  const day = utcDayIndex(date);
  const variant = day % 6;
  let title: string;
  let prompt: string;
  let answer: number;
  let explanation: string;
  let category: string;

  switch (variant) {
    case 0: {
      const first = 1 + (day % 97);
      const difference = 2 + ((day * 7) % 97);
      const growth = 1 + ((day * 11) % 7);
      const terms = [first];
      let current = first;
      for (let i = 0; i < 4; i += 1) {
        current += difference + i * growth;
        terms.push(current);
      }
      answer = current + difference + 4 * growth;
      title = 'Continue the sequence';
      prompt = `Find the next number: ${terms.join(', ')}, ? The differences between consecutive numbers increase by ${growth} each time.`;
      explanation = `The last difference is ${difference + 3 * growth}. The next difference is ${difference + 4 * growth}. Answer: ${answer}.`;
      category = 'Sequences';
      break;
    }
    case 1: {
      const length = 6 + (day % 97);
      const width = 3 + ((day * 7) % 89);
      answer = 2 * (length + width);
      title = 'Geometry';
      prompt = `A rectangle has a length of ${length} and a width of ${width}. Find its perimeter.`;
      explanation = `The perimeter is 2 × (${length} + ${width}) = ${answer}.`;
      category = 'Geometry';
      break;
    }
    case 2: {
      const a = 3 + (day % 97);
      const b = 2 + ((day * 3) % 89);
      const c = 4 + ((day * 5) % 83);
      answer = a * b - c;
      title = 'Exact calculation';
      prompt = `Evaluate: (${a} × ${b}) − ${c}.`;
      explanation = `${a} × ${b} = ${a * b}; ${a * b} − ${c} = ${answer}.`;
      category = 'Arithmetic';
      break;
    }
    case 3: {
      const coefficient = 2 + (day % 17);
      const solution = 3 + ((day * 11) % 97);
      const offset = 5 + ((day * 3) % 89);
      const total = coefficient * solution + offset;
      answer = solution;
      title = 'Find the unknown';
      prompt = `Solve the equation: ${coefficient} × x + ${offset} = ${total}. Find x.`;
      explanation = `x = (${total} − ${offset}) ÷ ${coefficient} = ${answer}.`;
      category = 'Algebra';
      break;
    }
    case 4: {
      const start = 1 + (day % 97);
      const terms = [0, 1, 2, 3].map((step) => (start + step) ** 2);
      answer = (start + 4) ** 2;
      title = 'Number squares';
      prompt = `Continue the sequence of squares of consecutive integers: ${terms.join(', ')}, ?`;
      explanation = `The next number is the square of ${start + 4}: ${start + 4} × ${start + 4} = ${answer}.`;
      category = 'Patterns';
      break;
    }
    default: {
      const rows = 3 + (day % 97);
      const columns = 4 + ((day * 5) % 89);
      answer = rows * columns;
      title = 'Area';
      prompt = `A rectangular grid has ${rows} rows and ${columns} cells in each row. How many cells are there in total?`;
      explanation = `${rows} × ${columns} = ${answer} cells.`;
      category = 'Arithmetic';
      break;
    }
  }

  return {
    id: `dm-v${GAME_VERSION}-${date.replaceAll('-', '')}`,
    date,
    version: GAME_VERSION,
    title,
    prompt,
    answer,
    explanation,
    category,
  };
}

export function publicChallenge(challenge: DailyChallenge): PublicChallenge {
  return {
    id: challenge.id,
    date: challenge.date,
    version: challenge.version,
    title: challenge.title,
    prompt: challenge.prompt,
    category: challenge.category,
  };
}

export function isValidRequestId(input: unknown): input is string {
  return (
    typeof input === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      input
    )
  );
}

export function parseAnswer(input: unknown): number | null {
  if (
    typeof input !== 'string' ||
    input.trim().length === 0 ||
    input.trim().length > 12
  ) {
    return null;
  }
  const value = input.trim();
  if (!/^-?\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function validateAnswer(
  challenge: DailyChallenge,
  input: unknown
): boolean | null {
  const parsed = parseAnswer(input);
  if (parsed === null) return null;
  return parsed === challenge.answer;
}

export function currentGameDate(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export type PlayerProgress = { attempts: number; solved: boolean };

export type AttemptDecision =
  | { kind: 'already-solved'; progress: PlayerProgress }
  | { kind: 'exhausted'; progress: PlayerProgress }
  | { kind: 'recorded'; progress: PlayerProgress; correct: boolean };

export function recordAttempt(
  progress: PlayerProgress,
  correct: boolean
): AttemptDecision {
  if (progress.solved) return { kind: 'already-solved', progress };
  if (progress.attempts >= MAX_ATTEMPTS) return { kind: 'exhausted', progress };
  return {
    kind: 'recorded',
    progress: { attempts: progress.attempts + 1, solved: correct },
    correct,
  };
}
