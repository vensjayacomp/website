import imageCompression from 'browser-image-compression';

/**
 * Compresses an image file to WebP format with standard settings.
 * @param file The original image file.
 * @returns A promise that resolves to the compressed WebP file.
 */
export async function compressToWebP(file: File): Promise<File> {
  const options = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1200,
    useWebWorker: true,
    fileType: 'image/webp',
  };

  try {
    const compressedFile = await imageCompression(file, options);
    // Ensure the filename extension matches webp
    const name = file.name.split('.').slice(0, -1).join('.') + '.webp';
    return new File([compressedFile], name, { type: 'image/webp' });
  } catch (error) {
    console.error('Image compression failed:', error);
    throw new Error('Gagal mengompres gambar.');
  }
}
