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
    throw new Error('Дата должна иметь формат YYYY-MM-DD');
  }
  const timestamp = Date.parse(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
    throw new Error('Некорректная календарная дата');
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
      title = 'Продолжите последовательность';
      prompt = `Найдите следующее число: ${terms.join(', ')}, ? Разности между соседними числами увеличиваются каждый раз на ${growth}.`;
      explanation = `Последняя разность равна ${difference + 3 * growth}. Следующая разность равна ${difference + 4 * growth}. Ответ: ${answer}.`;
      category = 'Последовательности';
      break;
    }
    case 1: {
      const length = 6 + (day % 97);
      const width = 3 + ((day * 7) % 89);
      answer = 2 * (length + width);
      title = 'Геометрия';
      prompt = `Прямоугольник имеет длину ${length} и ширину ${width}. Найдите его периметр.`;
      explanation = `Периметр равен 2 × (${length} + ${width}) = ${answer}.`;
      category = 'Геометрия';
      break;
    }
    case 2: {
      const a = 3 + (day % 97);
      const b = 2 + ((day * 3) % 89);
      const c = 4 + ((day * 5) % 83);
      answer = a * b - c;
      title = 'Точный расчёт';
      prompt = `Вычислите: (${a} × ${b}) − ${c}.`;
      explanation = `${a} × ${b} = ${a * b}; ${a * b} − ${c} = ${answer}.`;
      category = 'Арифметика';
      break;
    }
    case 3: {
      const coefficient = 2 + (day % 17);
      const solution = 3 + ((day * 11) % 97);
      const offset = 5 + ((day * 3) % 89);
      const total = coefficient * solution + offset;
      answer = solution;
      title = 'Найдите неизвестное';
      prompt = `Решите уравнение: ${coefficient} × x + ${offset} = ${total}. Найдите x.`;
      explanation = `x = (${total} − ${offset}) ÷ ${coefficient} = ${answer}.`;
      category = 'Алгебра';
      break;
    }
    case 4: {
      const start = 1 + (day % 97);
      const terms = [0, 1, 2, 3].map((step) => (start + step) ** 2);
      answer = (start + 4) ** 2;
      title = 'Квадраты чисел';
      prompt = `Продолжите последовательность квадратов соседних целых чисел: ${terms.join(', ')}, ?`;
      explanation = `Следующее число — квадрат ${start + 4}: ${start + 4} × ${start + 4} = ${answer}.`;
      category = 'Закономерности';
      break;
    }
    default: {
      const rows = 3 + (day % 97);
      const columns = 4 + ((day * 5) % 89);
      answer = rows * columns;
      title = 'Площадь';
      prompt = `Прямоугольная площадка имеет ${rows} рядов по ${columns} клеток. Сколько всего клеток?`;
      explanation = `${rows} × ${columns} = ${answer} клеток.`;
      category = 'Арифметика';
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

export function parseAnswer(input: unknown): number | null {
  if (typeof input !== 'string' || input.trim().length === 0 || input.trim().length > 12) {
    return null;
  }
  const value = input.trim();
  if (!/^-?\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function validateAnswer(challenge: DailyChallenge, input: unknown): boolean | null {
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

export function recordAttempt(progress: PlayerProgress, correct: boolean): AttemptDecision {
  if (progress.solved) return { kind: 'already-solved', progress };
  if (progress.attempts >= MAX_ATTEMPTS) return { kind: 'exhausted', progress };
  return {
    kind: 'recorded',
    progress: { attempts: progress.attempts + 1, solved: correct },
    correct,
  };
}
