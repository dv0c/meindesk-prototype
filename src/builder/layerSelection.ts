import { copy, walk, type Block } from "./model"

// Keep document order and skip descendants whose parent is already selected.
export function selectionRoots(nodes: Block[], ids: Set<string>): Block[] {
  return nodes.flatMap(block => ids.has(block.id) ? [block] : selectionRoots(block.children, ids))
}

export function removeLayers(nodes: Block[], ids: Set<string>) {
  const removed = new Set(walk(selectionRoots(nodes, ids)).map(block => block.id))
  function prune(list: Block[]) {
    for (let i = list.length - 1; i >= 0; i--) {
      const block = list[i]
      if (removed.has(block.id) || removed.has(block.p.abOriginal)) list.splice(i, 1)
      else prune(block.children)
    }
  }
  prune(nodes)
}

export function duplicateLayers(nodes: Block[], ids: Set<string>) {
  const originals = selectionRoots(nodes, ids)
  const clones = copy(originals)
  const byId = new Map(originals.map((block, i) => [block.id, clones[i]]))
  function add(list: Block[]) {
    const siblings: Block[] = []
    let after = 0
    list.forEach((block, index) => {
      const clone = byId.get(block.id)
      if (clone) {
        siblings.push(clone)
        after = index + 1
      } else add(block.children)
    })
    if (siblings.length) list.splice(after, 0, ...siblings)
  }
  add(nodes)
  return clones
}

export function matchingLayers(nodes: Block[], query: string) {
  const term = query.trim().toLowerCase()
  if (!term) return
  const matches = new Set<string>()
  function visit(block: Block) {
    block.children.forEach(visit)
    if (block.children.some(child => matches.has(child.id)) ||
        [block.name, block.type, block.p.text].some(value => value?.toLowerCase().includes(term)))
      matches.add(block.id)
  }
  nodes.forEach(visit)
  return matches
}
