import React from "react"
import { LockKeyhole, Pilcrow, ChevronDown } from "lucide-react"
import { walk, type Block, type Library, type Patch } from "./model"
import { Field } from "./controls"

type Props = {
  block: Block
  docs: Library
  patch: (id: string, delta: Patch) => void
  locked: boolean
  design: () => void
}
export function ArticlePanel({ block: b, docs, patch, locked, design }: Props) {
  const source = b.type === "Widget" ? docs[b.p.widget] : undefined
  const fields = walk(source?.nodes || [b]).filter((n) =>
    source ? n.p.expose : !n.bind.text && n.p.text !== undefined,
  )
  const name = b.type === "Text" ? "Paragraph" : b.name
  return (
    <div className="wp-info">
      <section>
        <strong>
          {locked ? <LockKeyhole /> : <Pilcrow />}
          {name}
        </strong>
        <p>
          {locked
            ? "Ο συντάκτης αλλάζει το κείμενο. Οι στήλες και η εικόνα ορίζονται στο Page Builder."
            : "Η επεξεργασία κειμένου γίνεται μέσα στο άρθρο."}
        </p>
      </section>
      {locked ? (
        <>
          {!!fields.length && (
            <section>
              <b>Περιεχόμενο</b>
              {fields.map((n) => {
                const k = n.type === "Image" ? "src" : "text"
                const v = (source ? b.p[n.id] : undefined) ?? n.p[k] ?? ""
                const set = (val: string) =>
                  patch(source ? b.id : n.id, { p: { [source ? n.id : k]: val } })
                const props = {
                  value: v,
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                    set(e.target.value),
                }
                return (
                  <label key={n.id}>
                    {n.p.expose || n.name}
                    {n.type === "Text" ? <textarea {...props} /> : <input {...props} />}
                  </label>
                )
              })}
            </section>
          )}
          <section>
            <b>Διάταξη</b>
            <div>
              Πρότυπο<button onClick={design}>{source?.title || b.name}</button>
            </div>
            <div>
              Θέση<span>Κλειδωμένη</span>
            </div>
          </section>
        </>
      ) : (
        <>
          {b.type === "Heading" && (
            <section>
              <Field
                label="Επίπεδο"
                options={["1", "2", "3", "4", "5", "6"]}
                v={b.p.level || "2"}
                set={(level) => patch(b.id, { p: { level } })}
              />
            </section>
          )}
          {b.type === "Image" && (
            <section>
              <Field
                label="Εναλλακτικό κείμενο"
                multi
                v={b.p.alt}
                set={(alt) => patch(b.id, { p: { alt } })}
              />
              <Field label="Σύνδεσμος" v={b.p.href} set={(href) => patch(b.id, { p: { href } })} />
            </section>
          )}
          <section>
            <div>
              Στυλ
              <button
                onClick={() =>
                  patch(b.id, {
                    styles: {
                      desktop: Object.fromEntries(
                        ["color", "background", "fontSize", "lineHeight", "textAlign"].map((k) => [
                          k,
                          "",
                        ]),
                      ),
                    },
                  })
                }
              >
                Προεπιλογή άρθρου
              </button>
            </div>
          </section>
          <details>
            <summary>
              Τυπογραφία και χρώμα
              <ChevronDown />
            </summary>
            {["color", "background", "fontSize", "lineHeight"].map((k) => (
              <Field
                key={k}
                label={
                  (
                    {
                      color: "Χρώμα κειμένου",
                      background: "Φόντο",
                      fontSize: "Μέγεθος γραμμάτων",
                      lineHeight: "Ύψος γραμμής",
                    } as Record<string, string>
                  )[k]
                }
                extra={
                  ["color", "background"].includes(k) ? (
                    <input
                      type="color"
                      aria-label={k}
                      value={
                        /^#[0-9a-f]{6}$/i.test(b.styles.desktop?.[k] || "")
                          ? b.styles.desktop![k]
                          : k === "color"
                            ? "#171719"
                            : "#ffffff"
                      }
                      onChange={(e) =>
                        patch(b.id, { styles: { desktop: { [k]: e.target.value } } })
                      }
                    />
                  ) : undefined
                }
                v={b.styles.desktop?.[k]}
                set={(v) => patch(b.id, { styles: { desktop: { [k]: v } } })}
              />
            ))}
          </details>
        </>
      )}
    </div>
  )
}
