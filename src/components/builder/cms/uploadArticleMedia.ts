export async function uploadArticleMedia(siteId: string, file: File) {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  if (!cloud) throw Error("Cloudinary is unavailable. Use the media library or a URL.")
  const data = new FormData()
  data.append("file", file)
  data.append("folder", siteId + "/uploads/")
  data.append("tags", "gallery_image," + siteId + ",user_upload")
  data.append("upload_preset", process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "prototype")
  const result = await fetch(
    "https://api.cloudinary.com/v1_1/" + encodeURIComponent(cloud) + "/auto/upload",
    { method: "POST", body: data },
  )
  const asset = await result.json()
  if (!result.ok || !asset.secure_url) throw Error(asset.error?.message || "Upload failed")
  return {
    url: asset.secure_url,
    type: file.type.split("/")[0],
    mime: file.type,
    title: file.name,
  }
}
