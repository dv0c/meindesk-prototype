// Inputs are screen pixels so the magnetic radius stays constant at any zoom.
export function snapAxis(
  start: number,
  length: number,
  viewport: number,
  resize: boolean,
  enabled: boolean,
  lines: number[] = [],
) {
  let delta = 0,
    guide: number | undefined
  if (enabled)
    for (const line of [0, viewport / 2, viewport, ...lines]) {
      for (const anchor of resize ? [length] : [0, length / 2, length]) {
        const gap = line - start - anchor
        if (Math.abs(gap) <= 6 && (guide === undefined || Math.abs(gap) < Math.abs(delta))) {
          delta = gap
          guide = line
        }
      }
    }
  return { delta, guide }
}
