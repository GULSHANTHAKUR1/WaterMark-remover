/**
 * Image and Canvas utility functions for selection masking, magic wand color detection,
 * zooming, transformations, and downloads.
 */

/**
 * Downloads a canvas as an image file (PNG/JPG)
 */
export function downloadCanvasImage(canvas, filename = 'restored_image.jpg', format = 'image/jpeg', quality = 0.95) {
  const dataUrl = canvas.toDataURL(format, quality);
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Magic Wand Color Selection:
 * Selects contiguous or global watermark text/stamp pixels matching a target color within a tolerance threshold.
 */
export function magicWandSelect(imageData, startX, startY, tolerance = 35, contiguous = false) {
  const width = imageData.width;
  const height = imageData.height;
  const data = imageData.data;
  const mask = new Uint8Array(width * height);

  const startIdx = (startY * width + startX) * 4;
  const targetR = data[startIdx];
  const targetG = data[startIdx + 1];
  const targetB = data[startIdx + 2];
  const targetA = data[startIdx + 3];

  function colorMatches(idx) {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];
    const diff = Math.sqrt(
      Math.pow(r - targetR, 2) +
      Math.pow(g - targetG, 2) +
      Math.pow(b - targetB, 2) +
      Math.pow(a - targetA, 2) * 0.5
    );
    return diff <= tolerance;
  }

  if (!contiguous) {
    // Global color selection across entire image
    for (let i = 0; i < width * height; i++) {
      if (colorMatches(i * 4)) {
        mask[i] = 255;
      }
    }
  } else {
    // Flood fill connected region
    const visited = new Uint8Array(width * height);
    const queue = [[startX, startY]];
    visited[startY * width + startX] = 1;

    while (queue.length > 0) {
      const [x, y] = queue.pop();
      const pIdx = y * width + x;
      mask[pIdx] = 255;

      const neighbors = [
        [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1],
        [x + 1, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1]
      ];

      for (const [nx, ny] of neighbors) {
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const nIdx = ny * width + nx;
          if (!visited[nIdx]) {
            visited[nIdx] = 1;
            if (colorMatches(nIdx * 4)) {
              queue.push([nx, ny]);
            }
          }
        }
      }
    }
  }

  return mask;
}

/**
 * Expand / Dilate mask by a certain number of pixels to ensure clean borders around text/watermarks
 */
export function dilateMask(mask, width, height, radius = 2) {
  const result = new Uint8Array(mask.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (mask[y * width + x] > 0) {
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              result[ny * width + nx] = 255;
            }
          }
        }
      }
    }
  }
  return result;
}
