import { statfsSync } from "node:fs"

const { bavail, bsize } = statfsSync(".")
const free = bavail * bsize
console.log("Available build disk MB:", Math.floor(free / 1e6))
if (free < 8e9) throw new Error("Insufficient build disk space")
