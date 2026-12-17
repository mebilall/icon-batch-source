/** Runs at most `concurrency` tasks at once, starting the rest in the order they were queued. */
export function createLimiter(concurrency: number) {
  let active = 0
  const waiting: (() => void)[] = []

  return async function run<T>(task: () => Promise<T>): Promise<T> {
    if (active < concurrency) active += 1
    else await new Promise<void>((resolve) => waiting.push(resolve))
    try {
      return await task()
    } finally {
      const next = waiting.shift()
      // A finished task hands its slot straight to the next one in line.
      if (next) next()
      else active -= 1
    }
  }
}
