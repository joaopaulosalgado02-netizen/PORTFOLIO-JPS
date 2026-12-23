export function quote(items: number[], prices: number[]) {
  const total = items.reduce((sum, qty, i) => {
    return sum + qty * prices[i]
  }, 0)
  return Math.round(total * 100) / 100
}

// Services
function simplify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-\s]/g, '')
}

export function matches(title: string, query: string) {
  return simplify(title).includes(simplify(query))
}

// Replay
export function replayStages(reduced: boolean) {
  const steps = ['capture', 'process', 'play'] as const
  return steps.map((stage, i) => ({
    stage,
    delay: reduced ? 0 : i * 680,
  }))
}
