export const MAX_ORDER_FILE_SIZE = 50 * 1024 * 1024;
export const ORDER_FILE_EXTENSIONS = new Set(["pdf", "ai", "eps", "psd", "png", "jpg", "jpeg", "webp", "tif", "tiff", "zip"]);
export const ORDER_FILE_CONTENT_TYPES = [
  "application/pdf", "application/postscript", "application/illustrator", "application/vnd.adobe.illustrator",
  "image/vnd.adobe.photoshop", "application/vnd.adobe.photoshop", "image/png", "image/jpeg", "image/webp",
  "image/tiff", "application/zip", "application/octet-stream",
];

export function sanitizeOrderFileName(value: string) {
  return value.replace(/[\\/\u0000-\u001f\u007f]/g, "_").trim().slice(0, 180);
}

export function orderFileExtension(value: string) {
  const filename = sanitizeOrderFileName(value);
  return filename.includes(".") ? filename.split(".").pop()?.toLowerCase() ?? "" : "";
}
