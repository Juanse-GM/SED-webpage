const MAX_SIZE = 500 * 1024;

export function uploadImage(file) {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_SIZE) {
      reject(new Error(`Image too large (${Math.round(file.size / 1024)}KB). Max is 500KB. Try compressing it.`));
      return;
    }
    if (!file.type.startsWith('image/')) {
      reject(new Error('File is not an image'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
