const pup = require("puppeteer"),
  esbuild = require("esbuild"),
  assert = require("node:assert")
;(async () => {
  const js = (
    await esbuild.build({
      stdin: {
        contents: `
import React from "react";import {createRoot} from "react-dom/client";import {AgentStudio} from "./src/builder/AgentStudio";import {starter} from "./src/builder/starters";import {useWorkspace} from "./src/builder/useWorkspace"
const initial={docs:starter("Blank","North"),generation:1,draft:{},live:{}}
function App(){const w=useWorkspace("0123456789abcdef01234567",initial);return <AgentStudio workspace={w} siteId="0123456789abcdef01234567" current="home" selected="" rename={()=>{}} release={id=>window.published=id}/>}
createRoot(document.querySelector("main")).render(<App/>);`,
        resolveDir: process.cwd(),
        loader: "tsx",
      },
      jsx: "automatic",
      write: false,
      loader: { ".css": "empty" },
      bundle: true,
      plugins: [
        {
          name: "mock",
          setup(b) {
            b.onResolve({ filter: /projectDetails|saveAppearance|team-actions/ }, () => ({
              path: "mock",
              namespace: "mock",
            }))
            b.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
              contents:
                "export const inviteMember=async()=>({success:true}),projectDetails=async()=>({}),saveAppearance=async()=>true",
            }))
          },
        },
      ],
    })
  ).outputFiles[0].text
  const browser = await pup.launch()
  try {
    const p = await browser.newPage()
    p.setDefaultTimeout(10000)
    p.on("pageerror", (e) => console.log(e.message.slice(0, 200)))
    await p.setViewport({ width: 1250, height: 760 })
    await p.setContent(
      "<style>*{box-sizing:border-box}body{margin:0}button{font:inherit}</style><main></main>",
    )
    for (const f of ["site", "agent-studio", "agent-motion", "dashboard-agent"])
      await p.addStyleTag({ path: "src/builder/" + f + ".css" })
    await p.evaluate(() => {
      window.calls = 0
      crypto.randomUUID ||= () => "12345678-1234-4222-8444-123456789012"
      window.fetch = async (url, options) => {
        if (url === "/api/agent/connection") {
          if (options.method === "POST") {
            const { provider, model } = JSON.parse(options.body)
            window.connection = { provider, model }
          }
          return Response.json(window.connection || {})
        }
        if (url.endsWith("get=assets")) return Response.json([])
        const body = JSON.parse(options.body)
        if (url === "/api/studio/market-templates") {
          window.submission = body
          return Response.json({ id: "community:" + body.key })
        }
        if (url.endsWith("/agent")) {
          if (window.fixture)
            return Response.json({
              message: "Preview",
              actions: [{ op: "marketTemplate", template: window.fixture }],
            })
          if (body.key) throw Error("unexpected key")
          window.lastBody = body
          window.calls++
          return Response.json({
            message: "Draft",
            actions:
              window.calls === 1
                ? [{ op: "read", doc: "home" }]
                : window.calls === 2
                  ? [
                      {
                        op: "create",
                        title: "Athens",
                        kind: "article",
                        blocks: [{ type: "Text", p: { text: "Hello Athens" } }],
                      },
                    ]
                  : [{ op: "replace", blocks: [{ type: "Text", p: { text: "New proposal" } }] }],
          })
        }
        if (body.op === "save") {
          window.saved = body.changes
          return Response.json({ generation: body.generation + 1, live: {}, draft: {} })
        }
        throw Error("Unexpected request")
      }
    })
    await p.addScriptTag({ content: js })
    await p.waitForSelector(".agent-launch")
    await p.click(".agent-launch")
    await p.waitForSelector(".agent-model:enabled")
    await p.click(".agent-model")
    await p.type("input[type=password]", "local-mock-key")
    await p.click(".agent-config .agent-primary")
    async function send(msg) {
      await p.type("textarea", msg)
      await p.click('[title="Send"]')
    }
    await p.evaluate((t) => {
      window.fixture = t
    }, require("./market-fixture.json"))
    await send("Create a full website template for Marketplace")
    await p.waitForSelector(".agent-market-review")
    assert.equal(await p.evaluate(() => window.submission || window.saved), undefined)
    assert.match(await p.$eval(".agent-page", (e) => e.innerText), /Design in motion/)
    await p.click(".agent-review button:last-child")
    assert.equal(await p.evaluate(() => window.submission), undefined)
    await send("Create it again")
    await p.waitForSelector(".agent-market-review")
    await p.type(".agent-market-review input", " 2")
    await p.click(".agent-review .agent-primary")
    await p.waitForFunction(() => window.submission?.approved)
    assert.equal(await p.evaluate(() => window.submission.template.name), "Horizon Studio 2")
    assert.equal(await p.evaluate(() => window.saved), undefined)
    await p.evaluate(() => {
      delete window.fixture
    })
    await send("Write about Athens")
    await p.waitForFunction(() => window.saved?.some((d) => d.title === "Athens"))
    await p.waitForFunction(() =>
      document.querySelector(".agent-page").innerText.includes("Hello Athens"),
    )
    await p.click('[title="Phone"]')
    assert.equal(await p.$eval(".agent-page", (e) => e.offsetWidth), 390)
    await p.click('[title="Attach canvas layer"]')
    await p.click(".agent-page [data-layer]")
    await p.waitForSelector("[data-agent-pinned][data-source-layer]")
    await p.click('[title="Comment on canvas"]')
    const textLayer = await p.evaluateHandle(() =>
      Array.from(document.querySelectorAll(".agent-page [data-layer]")).find(
        (el) => el.innerText === "Hello Athens",
      ),
    )
    await textLayer.click()
    await p.waitForSelector("[data-agent-pinned]:not([data-source-layer])")
    const id = await p.$eval("[data-agent-pinned]", (el) => el.dataset.layer)
    await send("Change all content")
    await p.waitForSelector(".agent-review")
    assert.equal(await p.evaluate(() => JSON.parse(window.lastBody.context).selected), id)
    assert.match(
      await p.evaluate(() => window.lastBody.conversation.at(-1).text),
      /"device":"phone"/,
    )
    await p.click(".agent-review button:last-child")
    await p.waitForFunction(() =>
      document.querySelector(".agent-page").innerText.includes("Hello Athens"),
    )
    await p.click('[title="Remove layer"]')
    await p.click(".agent-pin-link")
    await p.waitForSelector("[data-agent-pinned]")

    await p.click('[title="Undo"]')
    await p.waitForFunction(
      () => !document.querySelector(".agent-page").innerText.includes("Hello Athens"),
    )
    await p.click('[title="Back to editor"]')
    assert.equal(await p.$("dialog[open]"), null)
    console.log(
      "Passed browser agent mode, read, save, preview, breakpoint, discard, undo and exit",
    )
  } finally {
    await browser.close()
  }
})()
