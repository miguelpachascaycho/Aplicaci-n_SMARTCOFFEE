
/**
 * Compresses a base64 image string to a specified maximum width/height and quality.
 * Returns a new base64 string (image/jpeg).
 */
export async function compressImage(
  base64: string,
  maxWidth: number = 1280,
  maxHeight: number = 1280,
  quality: number = 0.7
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Calculate new dimensions while maintaining aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context for image compression'));
        return;
      }

      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to JPEG with specified quality
      const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
      console.log(`Image compressed: ${img.width}x${img.height} -> ${width}x${height}. Quality: ${quality}`);
      resolve(compressedBase64);
    };

    img.onerror = (err) => {
      console.error("Error loading image for compression:", err);
      reject(new Error('Failed to load image for compression'));
    };

    img.src = base64;
  });
}
