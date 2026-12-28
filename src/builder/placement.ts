import { find, move, type Block, type Doc } from "./model"

export type Placement = { parentId: string; index: number; block: Block }

export function place(page: Doc, { parentId, index, block }: Placement) {
  if (find(page.nodes, block.id)) return move(page.nodes, block.id, parentId, index)
  const list = parentId ? find(page.nodes, parentId)?.children : page.nodes
  if (list) list.splice(index, 0, block)
}
