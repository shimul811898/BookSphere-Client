/**
 * Reads an image File from device gallery and compresses it to a JPEG data URL
 * so profile avatars and book covers upload reliably without exceeding payload limits.
 */
export async function compressImageFileToDataUrl(
  file,
  { maxWidth = 800, maxHeight = 1000, quality = 0.82 } = {}
) {
  if (!file || !file.type || !file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file from your gallery.");
  }

  const maxRawBytes = 15 * 1024 * 1024;
  if (file.size > maxRawBytes) {
    throw new Error("Image file is too large (max 15 MB).");
  }

  if (file.type === "image/svg+xml") {
    return readAsDataUrl(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    let { width, height } = img;

    if (width > maxWidth || height > maxHeight) {
      const ratio = Math.min(maxWidth / width, maxHeight / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return readAsDataUrl(file);
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read selected image."));
    img.src = src;
  });
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}
