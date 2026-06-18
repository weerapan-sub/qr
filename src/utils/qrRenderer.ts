import QRCode from 'qrcode';
import { QRConfig, QRFrameStyle, LogoPreset } from '../components/types';

// Helper to check if a module is a Finder Pattern (position detection patterns in three corners)
function isFinderPattern(row: number, col: number, size: number): boolean {
  // Top-left finder: 0-6 row, 0-6 col
  if (row < 7 && col < 7) return true;
  // Top-right finder: 0-6 row, size-7 to size-1 col
  if (row < 7 && col >= size - 7) return true;
  // Bottom-left finder: size-7 to size-1 row, 0-6 col
  if (row >= size - 7 && col < 7) return true;
  return false;
}

// Draw preset logo on canvas
function drawPresetLogo(
  ctx: CanvasRenderingContext2D,
  preset: LogoPreset,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size / 10);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const center = x + size / 2;
  const middle = y + size / 2;

  switch (preset) {
    case 'link':
      // Draw link chain icon
      ctx.beginPath();
      // Left link
      ctx.arc(center - size / 6, middle + size / 6, size / 5, Math.PI * 0.75, Math.PI * 1.75);
      ctx.lineTo(center + size / 6, middle - size / 6);
      ctx.stroke();
      // Right link
      ctx.beginPath();
      ctx.arc(center + size / 6, middle - size / 6, size / 5, Math.PI * 1.75, Math.PI * 0.75);
      ctx.lineTo(center - size / 6, middle + size / 6);
      ctx.stroke();
      break;

    case 'wifi':
      // Draw WiFi icon
      ctx.beginPath();
      // Bottom dot
      ctx.arc(center, middle + size / 3, size / 15, 0, Math.PI * 2);
      ctx.fill();
      
      // Arcs
      ctx.beginPath();
      ctx.arc(center, middle + size / 3, size / 3, -Math.PI * 0.75, -Math.PI * 0.25);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(center, middle + size / 3, size / 1.6, -Math.PI * 0.75, -Math.PI * 0.25);
      ctx.stroke();
      break;

    case 'user':
      // Draw User icon
      // Head
      ctx.beginPath();
      ctx.arc(center, middle - size / 6, size / 5, 0, Math.PI * 2);
      ctx.fill();
      // Body
      ctx.beginPath();
      ctx.arc(center, middle + size / 2.2, size / 2.5, Math.PI, Math.PI * 2);
      ctx.stroke();
      break;

    case 'heart':
      // Draw Heart icon
      ctx.beginPath();
      const topY = middle - size / 4;
      ctx.moveTo(center, middle + size / 3);
      ctx.bezierCurveTo(center - size / 2, middle - size / 6, center - size / 3, topY - size / 6, center, topY);
      ctx.bezierCurveTo(center + size / 3, topY - size / 6, center + size / 2, middle - size / 6, center, middle + size / 3);
      ctx.fill();
      break;

    case 'star':
      // Draw Star icon
      ctx.beginPath();
      const spikes = 5;
      const outerRadius = size / 2;
      const innerRadius = size / 4;
      let rot = (Math.PI / 2) * 3;
      let cx = center;
      let cy = middle;
      let step = Math.PI / spikes;

      ctx.moveTo(center, middle - outerRadius);
      for (let i = 0; i < spikes; i++) {
        cx = center + Math.cos(rot) * outerRadius;
        cy = middle + Math.sin(rot) * outerRadius;
        ctx.lineTo(cx, cy);
        rot += step;

        cx = center + Math.cos(rot) * innerRadius;
        cy = middle + Math.sin(rot) * innerRadius;
        ctx.lineTo(cx, cy);
        rot += step;
      }
      ctx.lineTo(center, middle - outerRadius);
      ctx.closePath();
      ctx.fill();
      break;

    default:
      break;
  }
  ctx.restore();
}

// Generate SVG preset path
function getPresetLogoSVG(preset: LogoPreset, size: number, color: string): string {
  const center = size / 2;
  const middle = size / 2;
  const strokeW = Math.max(2, size / 10);

  switch (preset) {
    case 'link':
      return `<g stroke="${color}" stroke-width="${strokeW}" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M${center - size / 4} ${middle + size / 4} A ${size / 5} ${size / 5} 0 0 1 ${center - size / 12} ${middle - size / 12} L ${center + size / 6} ${middle - size / 6}" />
        <path d="M${center + size / 4} ${middle - size / 4} A ${size / 5} ${size / 5} 0 0 1 ${center + size / 12} ${middle + size / 12} L ${center - size / 6} ${middle + size / 6}" />
      </g>`;

    case 'wifi':
      return `<g fill="${color}" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="round">
        <circle cx="${center}" cy="${middle + size / 3}" r="${size / 15}" />
        <path d="M ${center - size / 4.2} ${middle + size / 10} A ${size / 3} ${size / 3} 0 0 1 ${center + size / 4.2} ${middle + size / 10}" fill="none" />
        <path d="M ${center - size / 2.2} ${middle - size / 8} A ${size / 1.6} ${size / 1.6} 0 0 1 ${center + size / 2.2} ${middle - size / 8}" fill="none" />
      </g>`;

    case 'user':
      return `<g fill="${color}" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="round">
        <circle cx="${center}" cy="${middle - size / 6}" r="${size / 5}" />
        <path d="M ${center - size / 2.5} ${middle + size / 2.2} A ${size / 2.5} ${size / 2.5} 0 0 1 ${center + size / 2.5} ${middle + size / 2.2}" fill="none" />
      </g>`;

    case 'heart':
      const topY = middle - size / 4;
      return `<path d="M ${center} ${middle + size / 3} C ${center - size / 2} ${middle - size / 6}, ${center - size / 3} ${topY - size / 6}, ${center} ${topY} C ${center + size / 3} ${topY - size / 6}, ${center + size / 2} ${middle - size / 6}, ${center} ${middle + size / 3} Z" fill="${color}" />`;

    case 'star':
      const spikes = 5;
      const outerRadius = size / 2;
      const innerRadius = size / 4;
      let rot = (Math.PI / 2) * 3;
      let step = Math.PI / spikes;
      let points = [];

      for (let i = 0; i < spikes; i++) {
        points.push(`${center + Math.cos(rot) * outerRadius},${middle + Math.sin(rot) * outerRadius}`);
        rot += step;
        points.push(`${center + Math.cos(rot) * innerRadius},${middle + Math.sin(rot) * innerRadius}`);
        rot += step;
      }
      return `<polygon points="${points.join(' ')}" fill="${color}" />`;

    default:
      return '';
  }
}

// Convert VCard or Wifi inputs into QR String representation
export function getQRText(config: QRConfig): string {
  switch (config.inputType) {
    case 'url':
      return config.url || '';
    case 'text':
      return config.text || '';
    case 'wifi':
      const { ssid, password, encryption, hidden } = config.wifi;
      return `WIFI:S:${ssid};T:${encryption};P:${password || ''};H:${hidden ? 'true' : ''};;`;
    case 'vcard':
      const { formatVCard } = require('./vcardHelper');
      return formatVCard(config.vcard);
    default:
      return '';
  }
}

// High performance, highly aesthetic QR Canvas Renderer
export async function renderQRToCanvas(
  canvas: HTMLCanvasElement,
  config: QRConfig
): Promise<void> {
  const textContent = getQRText(config);
  if (!textContent) {
    // Clear canvas
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, 400, 400);
    return;
  }

  // Generate QR Matrix
  const qr = QRCode.create(textContent, {
    errorCorrectionLevel: config.errorCorrectionLevel
  });

  const matrixSize = qr.modules.size;
  const qrBaseSize = 400; // QR dimensions in pixels
  const modSize = qrBaseSize / matrixSize;
  const pxMargin = config.margin * modSize;
  const totalQRSize = qrBaseSize + 2 * pxMargin;

  // Calculate canvas dimensions based on Frame Style
  let canvasW = totalQRSize;
  let canvasH = totalQRSize;
  let qrX = pxMargin;
  let qrY = pxMargin;

  const style = config.frameStyle;
  const borderPadding = 24;
  const bottomTextHeight = 60;
  const headerHeight = 64;

  if (style === 'simple-border') {
    canvasW = totalQRSize + 2 * borderPadding;
    canvasH = totalQRSize + 2 * borderPadding + bottomTextHeight;
    qrX = borderPadding + pxMargin;
    qrY = borderPadding + pxMargin;
  } else if (style === 'bottom-banner') {
    canvasW = totalQRSize;
    canvasH = totalQRSize + bottomTextHeight + 20;
    qrX = pxMargin;
    qrY = pxMargin;
  } else if (style === 'glass-card') {
    canvasW = totalQRSize + 2 * borderPadding;
    canvasH = totalQRSize + headerHeight + bottomTextHeight + 20;
    qrX = borderPadding + pxMargin;
    qrY = headerHeight + pxMargin;
  } else if (style === 'retro-stamp') {
    canvasW = totalQRSize + 2 * borderPadding + 16;
    canvasH = totalQRSize + 2 * borderPadding + bottomTextHeight + 16;
    qrX = borderPadding + 8 + pxMargin;
    qrY = borderPadding + 8 + pxMargin;
  }

  // Adjust canvas physical sizes for high-DPI displays (retina screens)
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  canvas.width = canvasW * dpr;
  canvas.height = canvasH * dpr;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;

  // 1. Draw Canvas / Frame Background
  ctx.fillStyle = config.colors.frameLight || config.colors.light;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // If glass-card or retro-stamp, draw nice visual effects
  if (style === 'glass-card') {
    // Draw modern gradient/colored card background
    ctx.fillStyle = config.colors.frameLight;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Decorative inner box
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, canvasW - 8, canvasH - 8);
  } else if (style === 'retro-stamp') {
    // Draw stamp scalloped border
    ctx.save();
    ctx.fillStyle = config.colors.frameLight;
    ctx.fillRect(0, 0, canvasW, canvasH);
    
    // Draw notches/scallops
    ctx.fillStyle = config.colors.light;
    const notchRadius = 8;
    const spacing = 24;
    
    // Top & Bottom notches
    for (let x = spacing; x < canvasW; x += spacing) {
      ctx.beginPath();
      ctx.arc(x, 0, notchRadius, 0, Math.PI);
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(x, canvasH, notchRadius, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    // Left & Right notches
    for (let y = spacing; y < canvasH; y += spacing) {
      ctx.beginPath();
      ctx.arc(0, y, notchRadius, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(canvasW, y, notchRadius, Math.PI / 2, -Math.PI / 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Draw QR Background Area (Solid light color)
  ctx.fillStyle = config.colors.light;
  ctx.fillRect(qrX - pxMargin, qrY - pxMargin, totalQRSize, totalQRSize);

  // 3. Setup QR Foreground Fill Style (Solid or Gradient)
  let qrFillStyle: string | CanvasGradient = config.colors.dark;
  if (config.colors.useGradient) {
    const grad = config.colors.gradientType === 'linear'
      ? ctx.createLinearGradient(qrX, qrY, qrX + qrBaseSize, qrY + qrBaseSize)
      : ctx.createRadialGradient(
          qrX + qrBaseSize / 2, qrY + qrBaseSize / 2, 50,
          qrX + qrBaseSize / 2, qrY + qrBaseSize / 2, qrBaseSize / 1.3
        );
    grad.addColorStop(0, config.colors.gradientColor1);
    grad.addColorStop(1, config.colors.gradientColor2);
    qrFillStyle = grad;
  }

  // 4. Calculate center area to clear if Logo is enabled
  const logo = config.logo;
  const hasLogo = logo.preset !== 'none';
  let minClearedRow = -1;
  let maxClearedRow = -1;
  let minClearedCol = -1;
  let maxClearedCol = -1;

  if (hasLogo && logo.clearBg) {
    const logoPercent = logo.sizePercent / 100;
    const logoModulesCount = Math.ceil(matrixSize * logoPercent);
    // Force to odd to keep centering perfect
    const oddLogoModulesCount = logoModulesCount % 2 === 0 ? logoModulesCount + 1 : logoModulesCount;
    const centerIdx = Math.floor(matrixSize / 2);
    const halfSize = Math.floor(oddLogoModulesCount / 2);
    
    minClearedCol = centerIdx - halfSize;
    maxClearedCol = centerIdx + halfSize;
    minClearedRow = centerIdx - halfSize;
    maxClearedRow = centerIdx + halfSize;
  }

  // 5. Draw QR modules
  ctx.fillStyle = qrFillStyle;
  
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      // Check if we should skip drawing because of logo clear space
      if (hasLogo && logo.clearBg && r >= minClearedRow && r <= maxClearedRow && c >= minClearedCol && c <= maxClearedCol) {
        continue;
      }

      // Check if module is active
      const isActive = qr.modules.data[r * matrixSize + c] === 1;
      if (!isActive) continue;

      const xPos = qrX + c * modSize;
      const yPos = qrY + r * modSize;

      // Premium Styling: Dot modules vs square modules
      // Finder patterns are always solid squares or rounded corners to ensure scan compatibility
      if (isFinderPattern(r, c, matrixSize)) {
        ctx.fillRect(xPos, yPos, modSize + 0.5, modSize + 0.5); // Add a small overlap to avoid rendering artifacts
      } else {
        // Draw round modules or rounded squares or squares
        ctx.beginPath();
        // Dot style
        ctx.arc(xPos + modSize / 2, yPos + modSize / 2, modSize * 0.44, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 6. Draw Frame Decorations & Text
  if (style !== 'none') {
    ctx.save();
    
    // Draw simple frame borders
    if (style === 'simple-border') {
      ctx.strokeStyle = config.colors.frameDark;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.strokeRect(12, 12, canvasW - 24, canvasH - 24);
    } else if (style === 'bottom-banner') {
      // Fill bottom banner background
      ctx.fillStyle = config.colors.frameDark;
      ctx.fillRect(0, totalQRSize, canvasW, canvasH - totalQRSize);
    }

    // Font selection and styling
    const fontName = config.frameFont || 'Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (style === 'glass-card') {
      // Header Text
      ctx.fillStyle = config.colors.frameDark;
      ctx.font = `600 16px ${fontName}`;
      ctx.fillText("SCAN ME", canvasW / 2, 32);

      // Footer Text
      ctx.font = `500 15px ${fontName}`;
      ctx.fillText(config.frameText || 'VISIT US', canvasW / 2, canvasH - 30);
    } else if (style === 'bottom-banner') {
      // Banner Text (usually light on dark banner)
      ctx.fillStyle = config.colors.frameLight || '#FFFFFF';
      ctx.font = `700 18px ${fontName}`;
      ctx.fillText(config.frameText || 'SCAN TO CONTINUE', canvasW / 2, totalQRSize + (canvasH - totalQRSize) / 2);
    } else {
      // Bottom Center Text for Simple Border & Retro Stamp
      ctx.fillStyle = config.colors.frameDark;
      ctx.font = `700 18px ${fontName}`;
      ctx.fillText(config.frameText || 'SCAN ME', canvasW / 2, canvasH - borderPadding - bottomTextHeight / 2 + 10);
    }
    ctx.restore();
  }

  // 7. Draw Center Logo
  if (hasLogo) {
    const logoSize = qrBaseSize * (logo.sizePercent / 100);
    const logoX = qrX + (qrBaseSize - logoSize) / 2;
    const logoY = qrY + (qrBaseSize - logoSize) / 2;

    // Draw solid logo background if requested
    ctx.fillStyle = config.colors.light;
    const cornerRad = Math.max(4, logoSize / 6);
    
    ctx.beginPath();
    ctx.roundRect(logoX - 4, logoY - 4, logoSize + 8, logoSize + 8, cornerRad);
    ctx.fill();

    // Render Preset Logo vs Uploaded Custom Logo
    if (logo.preset === 'custom' && logo.customDataUrl) {
      const img = new Image();
      img.src = logo.customDataUrl;
      await new Promise<void>((resolve) => {
        img.onload = () => {
          ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
          resolve();
        };
        img.onerror = () => {
          resolve(); // Resolve anyway to avoid hanging
        };
      });
    } else {
      // Draw preset
      drawPresetLogo(ctx, logo.preset, logoX, logoY, logoSize, config.colors.dark);
    }
  }
}

// Generate premium scalable SVG (matches canvas outputs)
export async function renderQRToSVG(config: QRConfig): Promise<string> {
  const textContent = getQRText(config);
  if (!textContent) return '';

  const qr = QRCode.create(textContent, {
    errorCorrectionLevel: config.errorCorrectionLevel
  });

  const matrixSize = qr.modules.size;
  const qrBaseSize = 400; // QR dimensions in pixels
  const modSize = qrBaseSize / matrixSize;
  const pxMargin = config.margin * modSize;
  const totalQRSize = qrBaseSize + 2 * pxMargin;

  let canvasW = totalQRSize;
  let canvasH = totalQRSize;
  let qrX = pxMargin;
  let qrY = pxMargin;

  const style = config.frameStyle;
  const borderPadding = 24;
  const bottomTextHeight = 60;
  const headerHeight = 64;

  if (style === 'simple-border') {
    canvasW = totalQRSize + 2 * borderPadding;
    canvasH = totalQRSize + 2 * borderPadding + bottomTextHeight;
    qrX = borderPadding + pxMargin;
    qrY = borderPadding + pxMargin;
  } else if (style === 'bottom-banner') {
    canvasW = totalQRSize;
    canvasH = totalQRSize + bottomTextHeight + 20;
    qrX = pxMargin;
    qrY = pxMargin;
  } else if (style === 'glass-card') {
    canvasW = totalQRSize + 2 * borderPadding;
    canvasH = totalQRSize + headerHeight + bottomTextHeight + 20;
    qrX = borderPadding + pxMargin;
    qrY = headerHeight + pxMargin;
  } else if (style === 'retro-stamp') {
    canvasW = totalQRSize + 2 * borderPadding + 16;
    canvasH = totalQRSize + 2 * borderPadding + bottomTextHeight + 16;
    qrX = borderPadding + 8 + pxMargin;
    qrY = borderPadding + 8 + pxMargin;
  }

  // SVG gradient definition
  let gradientDef = '';
  let fillSpec = config.colors.dark;

  if (config.colors.useGradient) {
    fillSpec = 'url(#qr-gradient)';
    if (config.colors.gradientType === 'linear') {
      gradientDef = `<linearGradient id="qr-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${config.colors.gradientColor1}" />
        <stop offset="100%" stop-color="${config.colors.gradientColor2}" />
      </linearGradient>`;
    } else {
      gradientDef = `<radialGradient id="qr-gradient" cx="50%" cy="50%" r="70%">
        <stop offset="0%" stop-color="${config.colors.gradientColor1}" />
        <stop offset="100%" stop-color="${config.colors.gradientColor2}" />
      </radialGradient>`;
    }
  }

  // Calculate center area to clear if Logo is enabled
  const logo = config.logo;
  const hasLogo = logo.preset !== 'none';
  let minClearedRow = -1;
  let maxClearedRow = -1;
  let minClearedCol = -1;
  let maxClearedCol = -1;

  if (hasLogo && logo.clearBg) {
    const logoPercent = logo.sizePercent / 100;
    const logoModulesCount = Math.ceil(matrixSize * logoPercent);
    const oddLogoModulesCount = logoModulesCount % 2 === 0 ? logoModulesCount + 1 : logoModulesCount;
    const centerIdx = Math.floor(matrixSize / 2);
    const halfSize = Math.floor(oddLogoModulesCount / 2);
    
    minClearedCol = centerIdx - halfSize;
    maxClearedCol = centerIdx + halfSize;
    minClearedRow = centerIdx - halfSize;
    maxClearedRow = centerIdx + halfSize;
  }

  // Generate QR Modules path
  let modulesSVG = '';
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (hasLogo && logo.clearBg && r >= minClearedRow && r <= maxClearedRow && c >= minClearedCol && c <= maxClearedCol) {
        continue;
      }

      const isActive = qr.modules.data[r * matrixSize + c] === 1;
      if (!isActive) continue;

      const xPos = qrX + c * modSize;
      const yPos = qrY + r * modSize;

      if (isFinderPattern(r, c, matrixSize)) {
        modulesSVG += `<rect x="${xPos}" y="${yPos}" width="${modSize + 0.1}" height="${modSize + 0.1}" fill="${fillSpec}" />`;
      } else {
        // Round modules
        const rVal = modSize * 0.44;
        modulesSVG += `<circle cx="${xPos + modSize / 2}" cy="${yPos + modSize / 2}" r="${rVal}" fill="${fillSpec}" />`;
      }
    }
  }

  // Construct final SVG contents
  let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvasW} ${canvasH}" width="100%" height="100%">
    <defs>
      ${gradientDef}
      <style>
        .frame-text {
          font-family: '${config.frameFont || 'Inter'}', sans-serif;
          text-anchor: middle;
          dominant-baseline: middle;
        }
      </style>
    </defs>`;

  // 1. Frame Background
  svgContent += `<rect width="${canvasW}" height="${canvasH}" fill="${config.colors.frameLight || config.colors.light}" />`;

  // Additional style decorations
  if (style === 'glass-card') {
    svgContent += `<rect x="4" y="4" width="${canvasW - 8}" height="${canvasH - 8}" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1" />`;
  } else if (style === 'retro-stamp') {
    // Stamp scallops
    const notchRadius = 8;
    const spacing = 24;
    let notches = '';
    
    // Top & Bottom notches
    for (let x = spacing; x < canvasW; x += spacing) {
      notches += `<circle cx="${x}" cy="0" r="${notchRadius}" fill="${config.colors.light}" />`;
      notches += `<circle cx="${x}" cy="${canvasH}" r="${notchRadius}" fill="${config.colors.light}" />`;
    }
    // Left & Right notches
    for (let y = spacing; y < canvasH; y += spacing) {
      notches += `<circle cx="0" cy="${y}" r="${notchRadius}" fill="${config.colors.light}" />`;
      notches += `<circle cx="${canvasW}" cy="${y}" r="${notchRadius}" fill="${config.colors.light}" />`;
    }
    svgContent += notches;
  }

  // 2. QR Base background
  svgContent += `<rect x="${qrX - pxMargin}" y="${qrY - pxMargin}" width="${totalQRSize}" height="${totalQRSize}" fill="${config.colors.light}" />`;

  // 3. QR Modules
  svgContent += modulesSVG;

  // 4. Frame Texts & borders
  if (style !== 'none') {
    if (style === 'simple-border') {
      svgContent += `<rect x="12" y="12" width="${canvasW - 24}" height="${canvasH - 24}" fill="none" stroke="${config.colors.frameDark}" stroke-width="3" rx="8" />`;
      svgContent += `<text x="${canvasW / 2}" y="${canvasH - borderPadding - bottomTextHeight / 2 + 10}" fill="${config.colors.frameDark}" font-size="18" font-weight="700" class="frame-text">${config.frameText || 'SCAN ME'}</text>`;
    } else if (style === 'bottom-banner') {
      svgContent += `<rect x="0" y="${totalQRSize}" width="${canvasW}" height="${canvasH - totalQRSize}" fill="${config.colors.frameDark}" />`;
      svgContent += `<text x="${canvasW / 2}" y="${totalQRSize + (canvasH - totalQRSize) / 2}" fill="${config.colors.frameLight || '#FFFFFF'}" font-size="18" font-weight="700" class="frame-text">${config.frameText || 'SCAN TO CONTINUE'}</text>`;
    } else if (style === 'glass-card') {
      svgContent += `<text x="${canvasW / 2}" y="32" fill="${config.colors.frameDark}" font-size="16" font-weight="600" class="frame-text">SCAN ME</text>`;
      svgContent += `<text x="${canvasW / 2}" y="${canvasH - 30}" fill="${config.colors.frameDark}" font-size="15" font-weight="500" class="frame-text">${config.frameText || 'VISIT US'}</text>`;
    } else if (style === 'retro-stamp') {
      svgContent += `<text x="${canvasW / 2}" y="${canvasH - borderPadding - bottomTextHeight / 2 + 10}" fill="${config.colors.frameDark}" font-size="18" font-weight="700" class="frame-text">${config.frameText || 'SCAN ME'}</text>`;
    }
  }

  // 5. Logo Rendering
  if (hasLogo) {
    const logoSize = qrBaseSize * (logo.sizePercent / 100);
    const logoX = qrX + (qrBaseSize - logoSize) / 2;
    const logoY = qrY + (qrBaseSize - logoSize) / 2;
    const cornerRad = Math.max(4, logoSize / 6);

    // Draw white logo background rect
    svgContent += `<rect x="${logoX - 4}" y="${logoY - 4}" width="${logoSize + 8}" height="${logoSize + 8}" fill="${config.colors.light}" rx="${cornerRad}" />`;

    if (logo.preset === 'custom' && logo.customDataUrl) {
      svgContent += `<image href="${logo.customDataUrl}" x="${logoX}" y="${logoY}" width="${logoSize}" height="${logoSize}" />`;
    } else {
      svgContent += `<g transform="translate(${logoX}, ${logoY})">
        ${getPresetLogoSVG(logo.preset, logoSize, config.colors.dark)}
      </g>`;
    }
  }

  svgContent += `</svg>`;
  return svgContent;
}
