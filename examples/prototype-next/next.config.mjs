const origin = new URL(process.env.PROTOTYPE_URL).origin
const site = process.env.PROTOTYPE_SITE
if (!/^[a-f0-9]{24}$/i.test(site)) throw Error("Invalid PROTOTYPE_SITE")
export default {
  devIndicators: false,
  async rewrites() {
    return ["/api/studio/" + site + "/:path*", "/images/:path*", "/assets/prototype/:path*"].map(
      (source) => ({ source, destination: origin + source }),
    )
  },
}
