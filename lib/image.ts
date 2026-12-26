/**
 * True for a real JPG, PNG or WebP. Anyone can rename a file to "photo.jpg", so
 * this looks at the first bytes, which are different for each kind of file.
 */
export function isPhoto(bytes: Uint8Array) {
  const startsWith = (start: number[], from = 0) =>
    start.every((byte, index) => bytes[from + index] === byte);

  return (
    startsWith([0xff, 0xd8, 0xff]) || // JPG
    startsWith([0x89, 0x50, 0x4e, 0x47]) || // PNG
    // WebP: the letters "RIFF", four bytes for the size, then "WEBP"
    (startsWith([0x52, 0x49, 0x46, 0x46]) &&
      startsWith([0x57, 0x45, 0x42, 0x50], 8))
  );
}
