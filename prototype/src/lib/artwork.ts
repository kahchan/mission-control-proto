const SIZE = 256

/** The image as a small square, cut from the middle. It rejects a file that is not an image. */
export async function toArtwork(file: Blob): Promise<string> {
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')!
  // JPEG has no transparency, so a see-through image would turn black.
  context.fillStyle = 'white'
  context.fillRect(0, 0, SIZE, SIZE)
  const side = Math.min(image.width, image.height)
  const x = (image.width - side) / 2
  const y = (image.height - side) / 2
  context.drawImage(image, x, y, side, side, 0, 0, SIZE, SIZE)
  image.close()
  return canvas.toDataURL('image/jpeg', 0.85)
}
