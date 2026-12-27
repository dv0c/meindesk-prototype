import { Minus, Plus } from "lucide-react"

// Keep the same rows and pipe-separated cells that the public renderer reads.
export function TableEditor({ value, set }: { value: string; set: (v: string) => void }) {
  const rows = (value || " | \n | ").split("\n").map((row) => row.split("|"))
  const columns = Math.max(...rows.map((r) => r.length))
  const grid = rows.map((row) => Array.from({ length: columns }, (_, index) => row[index] || ""))
  const save = () => set(grid.map((row) => row.join("|")).join("\n"))
  return (
    <div className="wp-table-editor">
      <table>
        <tbody>
          {grid.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>
                  <input
                    value={v}
                    aria-label={"Row " + (i + 1) + ", column " + (j + 1)}
                    onChange={(e) => {
                      row[j] = e.target.value.replaceAll("|", "")
                      save()
                    }}
                  />
                </td>
              ))}
              <td>
                <button
                  disabled={grid.length < 2}
                  aria-label={"Remove row " + (i + 1)}
                  onClick={() => {
                    grid.splice(i, 1)
                    save()
                  }}
                >
                  <Minus />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            {grid[0].map((_, i) => (
              <td key={i}>
                <button
                  disabled={columns < 2}
                  aria-label={"Remove column " + (i + 1)}
                  onClick={() => {
                    grid.forEach((row) => row.splice(i, 1))
                    save()
                  }}
                >
                  <Minus />
                </button>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
      <button
        onClick={() => {
          grid.push(Array(columns).fill(""))
          save()
        }}
      >
        <Plus />
        Row
      </button>
      <button
        onClick={() => {
          grid.forEach((row) => row.push(""))
          save()
        }}
      >
        <Plus />
        Column
      </button>
    </div>
  )
}
