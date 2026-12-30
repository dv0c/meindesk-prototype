// One-time bridge from the pre-volume release. Only fetch known public assets
// while the previous deployment is still serving, with verified content digests.
import { readFile, mkdir, writeFile, rename } from "node:fs/promises"
import { existsSync } from "node:fs"
import { join } from "node:path"
import { createHash } from "node:crypto"

export async function seed(source, store) {
  const entries = Object.entries(JSON.parse(await readFile(new URL("./seed-assets.json", import.meta.url))))
  const queue = entries.filter(([name])=>!existsSync(join(source,name))&&!existsSync(join(store,name)))
  console.log("Seeding previous release",queue.length)
  await Promise.all(Array.from({length:6},async()=>{
    while(queue.length){
      const [name,hash]=queue.pop()
      const dest=join(store,name)
      await mkdir(join(store,name.split("/")[0]),{recursive:true})
      const r=await fetch("https://meindesk.gr/_next/static/"+name,{redirect:"error",signal:AbortSignal.timeout(6000)})
      const data=Buffer.from(await r.arrayBuffer())
      if(!r.ok||createHash("sha256").update(data).digest("hex")!==hash)throw Error("Invalid previous asset "+name)
      await writeFile(dest+".tmp",data)
      await rename(dest+".tmp",dest)
    }
  }))
}
