export type QRInputType = 'url' | 'text' | 'wifi' | 'vcard';

export type QRFrameStyle = 'none' | 'simple-border' | 'bottom-banner' | 'retro-stamp' | 'glass-card';

export interface WiFiConfig {
  ssid: string;
  password?: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface VCardConfig {
  firstName: string;
  lastName: string;
  organization?: string;
  title?: string;
  phoneCell?: string;
  phoneWork?: string;
  email?: string;
  url?: string;
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  addressZip?: string;
  addressCountry?: string;
}

export interface ColorConfig {
  dark: string;       // QR foreground color
  light: string;      // QR background color
  frameDark: string;  // Frame text/border color
  frameLight: string; // Frame background color
  useGradient: boolean;
  gradientColor1: string;
  gradientColor2: string;
  gradientType: 'linear' | 'radial';
}

export type LogoPreset = 'none' | 'link' | 'wifi' | 'user' | 'heart' | 'star' | 'custom';

export interface LogoConfig {
  preset: LogoPreset;
  customDataUrl?: string; // base64 representation of uploaded logo
  sizePercent: number;    // e.g. 15 for 15% of QR width
  clearBg: boolean;       // Clear modules behind logo
}

export interface QRConfig {
  inputType: QRInputType;
  url: string;
  text: string;
  wifi: WiFiConfig;
  vcard: VCardConfig;
  colors: ColorConfig;
  frameStyle: QRFrameStyle;
  frameText: string;
  frameFont: string;
  logo: LogoConfig;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  margin: number;
}
