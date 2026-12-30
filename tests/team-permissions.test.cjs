const assert = require("node:assert/strict")
const test = require("node:test")
const esbuild = require("esbuild")

// Exercise the actual server actions, replacing only the session and database boundary.
async function fixture() {
  const state = {
    actor: { id: "owner", name: "Owner", email: "owner@example.org" },
    site: { id: "site", title: "Test", userId: "owner", members: [], memberIds: [], memberRoles: null },
    invitations: [], notifications: [],
  }
  const db = {
    site: {
      findUnique: async () => state.site,
      findUniqueOrThrow: async () => state.site,
      findFirst: async ({where}) => {
        const id = where.OR[0].userId
        return state.site.id===where.id && (id===state.site.userId || state.site.memberIds.includes(id)) ? state.site : null
      },
      update: async ({ data }) => {
        state.site.memberRoles = data.memberRoles
        if(data.members?.connect) state.site.memberIds.push(data.members.connect.id)
        if(data.members?.disconnect) state.site.memberIds=state.site.memberIds.filter(id=>id!==data.members.disconnect.id)
      },
    },
    user: {findFirst: async () => ({ id: "guest" })},
    invitation: {
      findFirst: async () => state.invitations[0],
      findUnique: async ({where}) => state.invitations.find(item=>item.id===where.id),
      create: async ({data}) => {
        const invite={id:"invitation",...data}
        state.invitations.push(invite)
        return invite
      },
      delete: async ({where}) => {state.invitations=state.invitations.filter(i=>i.id!==where.id)},
    },
    notification: {create: async ({data}) => state.notifications.push(data)},
    $transaction: async fn => fn(db),
  }
  const result = await esbuild.build({
    stdin:{contents:`export * from "./src/lib/actions/team-actions"; export {requireSiteAccess} from "./src/lib/security/route-auth"`,resolveDir:process.cwd()},
    bundle:true,platform:"node",format:"cjs",write:false,
    plugins:[{name:"session-fixture",setup(b){
      b.onResolve({filter:/^(@\/lib\/(auth|db)|next\/(server|cache)|@prisma\/client)$/},()=>({path:"fixture",namespace:"test"}))
      b.onLoad({filter:/.*/,namespace:"test"},()=>({contents:`
        export const db=mockDb,getAuthSession=async()=>({user:session.actor}),
        revalidatePath=()=>{},Role={},NextResponse={}
      `}))
    }}],
  })
  const mod={exports:{}}
  new Function("require","module","mockDb","session",result.outputFiles[0].text)(require,mod,db,state)
  return {state,...mod.exports}
}

test("team invitation is recipient-specific, role survives acceptance and only owner can change it", async ()=>{
  const {state,inviteMember,acceptInvitation,setMemberRole,requireSiteAccess,removeMember}=await fixture()
  const owner=state.actor
  const guest={id:"guest",email:"member@example.org"}
  assert.ok((await inviteMember("site",guest.email,"Owner")).error)
  assert.ok((await inviteMember("site",guest.email,"Writer")).success)
  assert.equal(state.notifications[0].userId,"guest")
  assert.ok((await acceptInvitation("invitation")).error)
  state.actor=guest
  assert.ok((await acceptInvitation("invitation")).success)
  assert.equal((await requireSiteAccess("site","guest")).role,"Writer")
  await assert.rejects(requireSiteAccess("site","guest",true),/Forbidden/)
  assert.ok((await setMemberRole("site","guest","Editor")).error)
  assert.ok((await inviteMember("site","new@example.org")).error)
  state.actor=owner
  assert.ok((await setMemberRole("site","guest","Reviewer")).success)
  await assert.rejects(requireSiteAccess("site","guest",true),/Forbidden/)
  assert.ok((await setMemberRole("site","guest","Editor")).success)
  assert.equal((await requireSiteAccess("site","guest",true)).role,"Editor")
  assert.ok((await removeMember("site","guest")).success)
  await assert.rejects(requireSiteAccess("site","guest"),/Forbidden/)
  assert.deepEqual(state.site.memberRoles,{})
})

test("expired invitations and a changed website owner cannot give access",async()=>{
  const {state,inviteMember,acceptInvitation}=await fixture()
  const guest={id:"guest",email:"member@example.org"}
  await inviteMember("site",guest.email,"Reviewer")
  state.actor=guest
  state.site.userId="new-owner"
  assert.ok((await acceptInvitation("invitation")).error)
  state.site.userId="owner"
  state.invitations[0].expires=new Date(0)
  assert.ok((await acceptInvitation("invitation")).error)
  assert.deepEqual(state.site.memberIds,[])
})
