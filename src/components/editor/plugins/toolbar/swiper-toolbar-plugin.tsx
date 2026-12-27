import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { INSERT_CAROUSEL_COMMAND } from "../carousel-plugin"

export function InsertSwiperButton() {
  const [editor] = useLexicalComposerContext()
  return (
    <button type="button" className="p-2 text-sm border rounded"
      onClick={() => editor.dispatchCommand(INSERT_CAROUSEL_COMMAND, undefined)}>
      Carousel
    </button>
  )
}
