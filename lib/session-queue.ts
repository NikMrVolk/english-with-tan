export type SessionQueue = {
  queue: string[];
  done: string[];
};

export function createSessionQueue(wordIds: string[]): SessionQueue {
  return {
    queue: [...wordIds],
    done: [],
  };
}

export function currentWordId(session: SessionQueue): string | null {
  return session.queue[0] ?? null;
}

export function applySessionAnswer(
  session: SessionQueue,
  correct: boolean,
): SessionQueue {
  const [current, ...rest] = session.queue;
  if (!current) {
    return session;
  }

  if (correct) {
    return {
      queue: rest,
      done: [...session.done, current],
    };
  }

  return {
    queue: [...rest, current],
    done: [...session.done],
  };
}

export function isSessionComplete(session: SessionQueue): boolean {
  return session.queue.length === 0;
}
