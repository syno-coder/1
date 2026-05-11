// =========================================
// AZEEL STUDIO — Image Worker
// Runs in a Web Worker thread — no UI access
// Handles CPU-heavy pixel manipulation so the
// main thread (canvas) stays smooth.
// =========================================

self.onmessage = function (e) {
  const { type, imageData, params } = e.data;

  switch (type) {
    case 'sharpen':
      self.postMessage({ type: 'done', imageData: applySharpen(imageData, params.strength) });
      break;

    case 'pixelate':
      self.postMessage({ type: 'done', imageData: applyPixelate(imageData, params.size, params.width, params.height) });
      break;

    case 'grayscale':
      self.postMessage({ type: 'done', imageData: applyGrayscale(imageData) });
      break;

    case 'invert':
      self.postMessage({ type: 'done', imageData: applyInvert(imageData) });
      break;

    case 'sepia':
      self.postMessage({ type: 'done', imageData: applySepia(imageData) });
      break;

    case 'noise':
      self.postMessage({ type: 'done', imageData: applyNoise(imageData, params.amount) });
      break;

    default:
      self.postMessage({ type: 'error', message: `Unknown worker task: ${type}` });
  }
};

// ── Sharpen (convolution) ─────────────────────────────────────
function applySharpen(imageData, strength = 0.5) {
  const { data, width, height } = imageData;
  const output = new Uint8ClampedArray(data.length);
  const s = strength;
  const kernel = [
     0,       -s,        0,
    -s,  1 + 4*s,       -s,
     0,       -s,        0,
  ];
  const kSize = 3;
  const half  = Math.floor(kSize / 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = 0; ky < kSize; ky++) {
        for (let kx = 0; kx < kSize; kx++) {
          const px = Math.min(width  - 1, Math.max(0, x + kx - half));
          const py = Math.min(height - 1, Math.max(0, y + ky - half));
          const idx = (py * width + px) * 4;
          const w   = kernel[ky * kSize + kx];
          r += data[idx    ] * w;
          g += data[idx + 1] * w;
          b += data[idx + 2] * w;
        }
      }
      const i = (y * width + x) * 4;
      output[i    ] = Math.max(0, Math.min(255, r));
      output[i + 1] = Math.max(0, Math.min(255, g));
      output[i + 2] = Math.max(0, Math.min(255, b));
      output[i + 3] = data[i + 3];
    }
  }

  return new ImageData(output, width, height);
}

// ── Pixelate ─────────────────────────────────────────────────
function applyPixelate(imageData, size, width, height) {
  const { data } = imageData;
  const output   = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y += size) {
    for (let x = 0; x < width; x += size) {
      const idx = (y * width + x) * 4;
      const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
      for (let dy = 0; dy < size && y + dy < height; dy++) {
        for (let dx = 0; dx < size && x + dx < width; dx++) {
          const i = ((y + dy) * width + (x + dx)) * 4;
          output[i]=r; output[i+1]=g; output[i+2]=b; output[i+3]=a;
        }
      }
    }
  }
  return new ImageData(output, width, height);
}

// ── Grayscale ─────────────────────────────────────────────────
function applyGrayscale(imageData) {
  const { data, width, height } = imageData;
  const output = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];
    output[i] = output[i+1] = output[i+2] = lum;
    output[i+3] = data[i+3];
  }
  return new ImageData(output, width, height);
}

// ── Invert ────────────────────────────────────────────────────
function applyInvert(imageData) {
  const { data, width, height } = imageData;
  const output = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    output[i]   = 255 - data[i];
    output[i+1] = 255 - data[i+1];
    output[i+2] = 255 - data[i+2];
    output[i+3] = data[i+3];
  }
  return new ImageData(output, width, height);
}

// ── Sepia ─────────────────────────────────────────────────────
function applySepia(imageData) {
  const { data, width, height } = imageData;
  const output = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i+1], b = data[i+2];
    output[i]   = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
    output[i+1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
    output[i+2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
    output[i+3] = data[i+3];
  }
  return new ImageData(output, width, height);
}

// ── Noise ─────────────────────────────────────────────────────
function applyNoise(imageData, amount = 30) {
  const { data, width, height } = imageData;
  const output = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * amount * 2;
    output[i]   = Math.max(0, Math.min(255, data[i]   + noise));
    output[i+1] = Math.max(0, Math.min(255, data[i+1] + noise));
    output[i+2] = Math.max(0, Math.min(255, data[i+2] + noise));
    output[i+3] = data[i+3];
  }
  return new ImageData(output, width, height);
}
