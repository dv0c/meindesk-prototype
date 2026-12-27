import { headers } from "next/headers";

export async function getTenant() {
  const tenant = (await headers()).get("x-tenant") || "prototype";
  return tenant;
}
