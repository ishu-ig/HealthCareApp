const cloudinary = require("./cloudinary");

/**
 * Extract Cloudinary public_id from a full HTTPS URL.
 * e.g. https://res.cloudinary.com/cloud/image/upload/v123/Medicare/blog/abc.jpg
 *      → "Medicare/blog/abc"
 */
function getPublicId(url) {
  if (!url || typeof url !== "string") return null;
  const parts = url.split("/");
  const uploadIndex = parts.indexOf("upload");
  if (uploadIndex === -1) return null;
  // Skip version segment (v123)
  const pathParts = parts.slice(uploadIndex + 2);
  return pathParts.join("/").replace(/\.[^/.]+$/, ""); // remove extension
}

/**
 * Delete a file (or array of files) from Cloudinary by full HTTPS URL.
 * Silently ignores missing/invalid URLs.
 */
async function deleteFromCloudinary(urlOrUrls) {
  if (!urlOrUrls) return;
  const urls = Array.isArray(urlOrUrls) ? urlOrUrls : [urlOrUrls];
  for (const url of urls) {
    if (!url || typeof url !== "string") continue;
    const publicId = getPublicId(url);
    if (publicId) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (err) {
        console.warn(`Cloudinary destroy error for publicId ${publicId}:`, err.message);
      }
    }
  }
}

module.exports = {
  cloudinary,
  getPublicId,
  deleteFromCloudinary,
};