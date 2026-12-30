import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { publishAssets } from "../scripts/release-assets.mjs"

test("overlapping releases, rollback and expiry",async t=>{
  const dir=await mkdtemp(join(tmpdir(),"md-assets-"))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const store=join(dir,"store")
  const today=Date.now()
  for(const name of ["old","new"]){
    await mkdir(join(dir,name,"chunks"),{recursive:true})
    await writeFile(join(dir,name,"chunks",name+"~.js"),name)
    await writeFile(join(dir,name,"chunks","debug.map"),"private")
    await publishAssets(join(dir,name),store,today)
  }
  const get=name=>readFile(join(store,"chunks",name),"utf8")
  assert.equal(await get("old~.js"),"old")
  assert.equal(await get("new~.js"),"new")
  await assert.rejects(get("debug.map"),{code:"ENOENT"})
  await publishAssets(join(dir,"old"),store,today+86400000)
  assert.equal(await get("new~.js"),"new")
  await publishAssets(join(dir,"old"),store,today+16*86400000)
  await assert.rejects(get("new~.js"),{code:"ENOENT"})
  assert.equal(await get("old~.js"),"old")
})
