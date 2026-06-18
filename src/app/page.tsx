"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  QrCode, Link as LinkIcon, FileText, Wifi, User, Palette, 
  Settings, Download, Moon, Sun, Upload, X, Heart, Star, 
  Check, RefreshCw, Smartphone, Laptop, Tablet, BookOpen
} from 'lucide-react';
import { QRConfig, QRInputType, QRFrameStyle, LogoPreset } from '../components/types';
import { renderQRToCanvas, renderQRToSVG } from '../utils/qrRenderer';

// Predefined style themes for the customizer
const THEME_PRESETS = [
  {
    name: 'Cyberpunk Neon',
    dark: '#ec4899',
    light: '#ffffff',
    frameDark: '#ec4899',
    frameLight: '#0f172a',
    useGradient: true,
    gradientColor1: '#06b6d4',
    gradientColor2: '#ec4899',
    gradientType: 'linear' as const
  },
  {
    name: 'Royal Gold',
    dark: '#b45309',
    light: '#ffffff',
    frameDark: '#78350f',
    frameLight: '#fef3c7',
    useGradient: true,
    gradientColor1: '#d97706',
    gradientColor2: '#b45309',
    gradientType: 'linear' as const
  },
  {
    name: 'Forest Mint',
    dark: '#047857',
    light: '#ffffff',
    frameDark: '#064e3b',
    frameLight: '#ecfdf5',
    useGradient: true,
    gradientColor1: '#10b981',
    gradientColor2: '#059669',
    gradientType: 'linear' as const
  },
  {
    name: 'Deep Cosmos',
    dark: '#4f46e5',
    light: '#ffffff',
    frameDark: '#4f46e5',
    frameLight: '#1e1b4b',
    useGradient: true,
    gradientColor1: '#6366f1',
    gradientColor2: '#a855f7',
    gradientType: 'radial' as const
  },
  {
    name: 'Classic Noir',
    dark: '#0f172a',
    light: '#ffffff',
    frameDark: '#0f172a',
    frameLight: '#f8fafc',
    useGradient: false,
    gradientColor1: '#0f172a',
    gradientColor2: '#000000',
    gradientType: 'linear' as const
  }
];

const INITIAL_CONFIG: QRConfig = {
  inputType: 'url',
  url: 'https://google.com',
  text: 'Hello, world!',
  wifi: {
    ssid: 'MyHomeWiFi',
    password: 'SuperSecretPassword',
    encryption: 'WPA',
    hidden: false
  },
  vcard: {
    firstName: 'Somchai',
    lastName: 'Jaidee',
    organization: 'Creative Tech',
    title: 'Lead Developer',
    phoneCell: '0812345678',
    phoneWork: '023456789',
    email: 'somchai@creative.co.th',
    url: 'https://creative.co.th',
    addressStreet: '123 Sukhumvit Rd',
    addressCity: 'Bangkok',
    addressState: 'Bangkok',
    addressZip: '10110',
    addressCountry: 'Thailand'
  },
  colors: {
    dark: '#0f172a',
    light: '#ffffff',
    frameDark: '#6366f1',
    frameLight: '#111827',
    useGradient: true,
    gradientColor1: '#6366f1',
    gradientColor2: '#a855f7',
    gradientType: 'linear'
  },
  frameStyle: 'none',
  frameText: 'SCAN ME',
  frameFont: 'Outfit',
  logo: {
    preset: 'none',
    sizePercent: 18,
    clearBg: true
  },
  errorCorrectionLevel: 'Q',
  margin: 2
};

export default function Home() {
  const [config, setConfig] = useState<QRConfig>(INITIAL_CONFIG);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<QRInputType>('url');
  
  // Accordion toggle states
  const [accordions, setAccordions] = useState({
    colors: true,
    frame: false,
    logo: false,
    settings: false
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Apply inputs tab switch to configuration state
  const handleTabChange = (tab: QRInputType) => {
    setActiveTab(tab);
    setConfig(prev => ({
      ...prev,
      inputType: tab
    }));
  };

  // Toggle dark/light UI theme
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  // Keep track of theme setup on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  // Rerender QR Canvas on config change
  useEffect(() => {
    if (canvasRef.current) {
      renderQRToCanvas(canvasRef.current, config);
    }
  }, [config]);

  // Handle Preset Selection
  const applyPreset = (preset: typeof THEME_PRESETS[0]) => {
    setConfig(prev => ({
      ...prev,
      colors: {
        ...prev.colors,
        dark: preset.dark,
        light: preset.light,
        frameDark: preset.frameDark,
        frameLight: preset.frameLight,
        useGradient: preset.useGradient,
        gradientColor1: preset.gradientColor1,
        gradientColor2: preset.gradientColor2,
        gradientType: preset.gradientType
      }
    }));
  };

  // Handle Logo Upload base64 reader
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setConfig(prev => ({
          ...prev,
          logo: {
            ...prev.logo,
            preset: 'custom',
            customDataUrl: reader.result as string
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove uploaded image logo
  const removeCustomLogo = () => {
    setConfig(prev => ({
      ...prev,
      logo: {
        ...prev.logo,
        preset: 'none',
        customDataUrl: undefined
      }
    }));
  };

  // Download QR code as PNG image file
  const downloadPNG = () => {
    if (!canvasRef.current) return;
    
    // Grab the rendered high-res canvas data URL
    const url = canvasRef.current.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `qr-studio-${Date.now()}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Download QR code as SVG Vector file
  const downloadSVG = async () => {
    try {
      const svgString = await renderQRToSVG(config);
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `qr-studio-${Date.now()}.svg`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error generating SVG:', error);
    }
  };

  // Copy Canvas Image to Clipboard
  const copyToClipboard = async () => {
    if (!canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (blob) {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }
      }, 'image/png');
    } catch (err) {
      console.error('Failed to copy image to clipboard', err);
    }
  };

  const toggleAccordion = (section: keyof typeof accordions) => {
    setAccordions(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <main className="app-container">
      {/* 1. Header Area */}
      <header className="header">
        <div className="logo-section">
          <h1>
            <QrCode size={36} color="#6366f1" />
            <span>QR Studio</span>
          </h1>
          <p>เครื่องมือสร้าง QR Code ดีไซน์พรีเมียม ปรับแต่งได้ดั่งใจ</p>
        </div>
        <button 
          onClick={toggleTheme} 
          className="theme-toggle" 
          aria-label="Toggle Dark/Light Mode"
          id="theme-toggler-btn"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>

      {/* 2. Main Dashboard Layout Grid */}
      <div className="main-grid">
        
        {/* Left Hand: Controls and input values */}
        <section className="control-sidebar">
          
          {/* TAB Switch Panel */}
          <div className="glass-panel tabs-container" id="input-tabs-box">
            <button 
              onClick={() => handleTabChange('url')} 
              className={`tab-btn ${activeTab === 'url' ? 'active' : ''}`}
              id="tab-url-btn"
            >
              <LinkIcon size={16} />
              <span>URL</span>
            </button>
            <button 
              onClick={() => handleTabChange('text')} 
              className={`tab-btn ${activeTab === 'text' ? 'active' : ''}`}
              id="tab-text-btn"
            >
              <FileText size={16} />
              <span>Text</span>
            </button>
            <button 
              onClick={() => handleTabChange('wifi')} 
              className={`tab-btn ${activeTab === 'wifi' ? 'active' : ''}`}
              id="tab-wifi-btn"
            >
              <Wifi size={16} />
              <span>WiFi</span>
            </button>
            <button 
              onClick={() => handleTabChange('vcard')} 
              className={`tab-btn ${activeTab === 'vcard' ? 'active' : ''}`}
              id="tab-vcard-btn"
            >
              <User size={16} />
              <span>vCard</span>
            </button>
          </div>

          {/* Core Input Form Content */}
          <div className="glass-panel form-section animate-fade-in" id="input-fields-panel">
            
            {/* A. URL Input */}
            {activeTab === 'url' && (
              <div className="form-group">
                <label htmlFor="url-input">Website URL</label>
                <input 
                  type="url" 
                  id="url-input"
                  placeholder="https://example.com" 
                  value={config.url}
                  onChange={(e) => setConfig(prev => ({ ...prev, url: e.target.value }))}
                  className="form-input"
                />
              </div>
            )}

            {/* B. Text Input */}
            {activeTab === 'text' && (
              <div className="form-group">
                <label htmlFor="text-input">Plain Text</label>
                <textarea 
                  id="text-input"
                  placeholder="พิมพ์ข้อความที่คุณต้องการ..." 
                  value={config.text}
                  onChange={(e) => setConfig(prev => ({ ...prev, text: e.target.value }))}
                  rows={4}
                  className="form-input"
                  style={{ resize: 'vertical' }}
                />
              </div>
            )}

            {/* C. WiFi Input */}
            {activeTab === 'wifi' && (
              <>
                <div className="form-group">
                  <label htmlFor="wifi-ssid">WiFi Name (SSID)</label>
                  <input 
                    type="text" 
                    id="wifi-ssid"
                    placeholder="SSID ของเครือข่าย" 
                    value={config.wifi.ssid}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      wifi: { ...prev.wifi, ssid: e.target.value }
                    }))}
                    className="form-input"
                  />
                </div>
                
                {config.wifi.encryption !== 'nopass' && (
                  <div className="form-group">
                    <label htmlFor="wifi-password">WiFi Password</label>
                    <input 
                      type="password" 
                      id="wifi-password"
                      placeholder="รหัสผ่าน WiFi" 
                      value={config.wifi.password || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        wifi: { ...prev.wifi, password: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="wifi-encryption">Security Type</label>
                    <select 
                      id="wifi-encryption"
                      value={config.wifi.encryption}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        wifi: { ...prev.wifi, encryption: e.target.value as any }
                      }))}
                      className="form-select"
                    >
                      <option value="WPA">WPA/WPA2</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">None (Open)</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ justifyContent: 'center' }}>
                    <label className="toggle-group">
                      <input 
                        type="checkbox" 
                        checked={config.wifi.hidden} 
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          wifi: { ...prev.wifi, hidden: e.target.checked }
                        }))}
                        className="toggle-checkbox"
                      />
                      <span className="toggle-switch"></span>
                      <span>Hidden SSID</span>
                    </label>
                  </div>
                </div>
              </>
            )}

            {/* D. vCard Contact Input */}
            {activeTab === 'vcard' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="vc-firstname">ชื่อจริง (First Name) *</label>
                    <input 
                      type="text" 
                      id="vc-firstname"
                      placeholder="สมชาย" 
                      value={config.vcard.firstName}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        vcard: { ...prev.vcard, firstName: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="vc-lastname">นามสกุล (Last Name)</label>
                    <input 
                      type="text" 
                      id="vc-lastname"
                      placeholder="ใจดี" 
                      value={config.vcard.lastName}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        vcard: { ...prev.vcard, lastName: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="vc-phone-cell">เบอร์มือถือ (Cell Phone)</label>
                    <input 
                      type="tel" 
                      id="vc-phone-cell"
                      placeholder="0812345678" 
                      value={config.vcard.phoneCell || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        vcard: { ...prev.vcard, phoneCell: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="vc-email">อีเมล (Email)</label>
                    <input 
                      type="email" 
                      id="vc-email"
                      placeholder="somchai@email.com" 
                      value={config.vcard.email || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        vcard: { ...prev.vcard, email: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="vc-org">บริษัท (Organization)</label>
                    <input 
                      type="text" 
                      id="vc-org"
                      placeholder="Creative Tech" 
                      value={config.vcard.organization || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        vcard: { ...prev.vcard, organization: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="vc-title">ตำแหน่ง (Title)</label>
                    <input 
                      type="text" 
                      id="vc-title"
                      placeholder="Project Manager" 
                      value={config.vcard.title || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        vcard: { ...prev.vcard, title: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="vc-web">เว็บไซต์ (Website)</label>
                  <input 
                    type="url" 
                    id="vc-web"
                    placeholder="https://mywebsite.com" 
                    value={config.vcard.url || ''}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      vcard: { ...prev.vcard, url: e.target.value }
                    }))}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="vc-street">ที่อยู่/ถนน (Street Address)</label>
                  <input 
                    type="text" 
                    id="vc-street"
                    placeholder="123 สุขุมวิท ซอย 24" 
                    value={config.vcard.addressStreet || ''}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      vcard: { ...prev.vcard, addressStreet: e.target.value }
                    }))}
                    className="form-input"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="vc-city">จังหวัด (City)</label>
                    <input 
                      type="text" 
                      id="vc-city"
                      placeholder="กรุงเทพมหานคร" 
                      value={config.vcard.addressCity || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        vcard: { ...prev.vcard, addressCity: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="vc-zip">รหัสไปรษณีย์ (ZIP Code)</label>
                    <input 
                      type="text" 
                      id="vc-zip"
                      placeholder="10110" 
                      value={config.vcard.addressZip || ''}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        vcard: { ...prev.vcard, addressZip: e.target.value }
                      }))}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* 3. Design Customization Blocks (Accordion panels) */}
          
          {/* A. Colors Customizer */}
          <div className="glass-panel customizer-box" id="colors-panel">
            <div onClick={() => toggleAccordion('colors')} className="customizer-header" id="colors-accordion-hdr">
              <h3>
                <Palette size={18} color="#6366f1" />
                <span>โทนสี & เกรเดียนท์ (Colors & Gradients)</span>
              </h3>
              <span>{accordions.colors ? '▲' : '▼'}</span>
            </div>

            {accordions.colors && (
              <div className="customizer-content">
                {/* Theme Preset Badges */}
                <div className="form-group">
                  <label>จับคู่โทนสีสำเร็จรูป (Color Presets)</label>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                    {THEME_PRESETS.map((p, idx) => (
                      <button
                        key={idx}
                        onClick={() => applyPreset(p)}
                        className="preset-btn"
                        style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem', flex: 'unset' }}
                      >
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '2px' }}>
                          <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: p.gradientColor1 || p.dark }} />
                          <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: p.gradientColor2 || p.light }} />
                        </div>
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                <hr style={{ border: '0', borderBottom: '1px solid var(--card-border)' }} />

                {/* Gradient Toggle */}
                <div className="form-group">
                  <label className="toggle-group">
                    <input 
                      type="checkbox" 
                      checked={config.colors.useGradient} 
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        colors: { ...prev.colors, useGradient: e.target.checked }
                      }))}
                      className="toggle-checkbox"
                      id="gradient-toggle"
                    />
                    <span className="toggle-switch"></span>
                    <span>ใช้สีเกรเดียนท์ไล่เฉด (Use Gradient)</span>
                  </label>
                </div>

                {/* Custom Color Pickers */}
                <div className="color-picker-grid">
                  {config.colors.useGradient ? (
                    <>
                      <div className="form-group">
                        <label htmlFor="gradient-c1">Gradient Color 1</label>
                        <div className="color-input-wrapper">
                          <input 
                            type="color" 
                            id="gradient-c1"
                            value={config.colors.gradientColor1}
                            onChange={(e) => setConfig(prev => ({
                              ...prev,
                              colors: { ...prev.colors, gradientColor1: e.target.value }
                            }))}
                            className="color-picker-input"
                          />
                          <span className="color-hex-text">{config.colors.gradientColor1}</span>
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="gradient-c2">Gradient Color 2</label>
                        <div className="color-input-wrapper">
                          <input 
                            type="color" 
                            id="gradient-c2"
                            value={config.colors.gradientColor2}
                            onChange={(e) => setConfig(prev => ({
                              ...prev,
                              colors: { ...prev.colors, gradientColor2: e.target.value }
                            }))}
                            className="color-picker-input"
                          />
                          <span className="color-hex-text">{config.colors.gradientColor2}</span>
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="gradient-style-select">Gradient Type</label>
                        <select
                          id="gradient-style-select"
                          value={config.colors.gradientType}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            colors: { ...prev.colors, gradientType: e.target.value as any }
                          }))}
                          className="form-select"
                        >
                          <option value="linear">Linear (เชิงเส้น)</option>
                          <option value="radial">Radial (วงกลม)</option>
                        </select>
                      </div>
                    </>
                  ) : (
                    <div className="form-group">
                      <label htmlFor="qr-fg-color">QR Foreground</label>
                      <div className="color-input-wrapper">
                        <input 
                          type="color" 
                          id="qr-fg-color"
                          value={config.colors.dark}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            colors: { ...prev.colors, dark: e.target.value }
                          }))}
                          className="color-picker-input"
                        />
                        <span className="color-hex-text">{config.colors.dark}</span>
                      </div>
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="qr-bg-color">QR Background</label>
                    <div className="color-input-wrapper">
                      <input 
                        type="color" 
                        id="qr-bg-color"
                        value={config.colors.light}
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          colors: { ...prev.colors, light: e.target.value }
                        }))}
                        className="color-picker-input"
                      />
                      <span className="color-hex-text">{config.colors.light}</span>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* B. Frame Customizer */}
          <div className="glass-panel customizer-box" id="frame-panel">
            <div onClick={() => toggleAccordion('frame')} className="customizer-header" id="frame-accordion-hdr">
              <h3>
                <BookOpen size={18} color="#6366f1" />
                <span>กรอบรูปภาพและข้อความ (Frame Text & Styles)</span>
              </h3>
              <span>{accordions.frame ? '▲' : '▼'}</span>
            </div>

            {accordions.frame && (
              <div className="customizer-content">
                <div className="form-group">
                  <label htmlFor="frame-style-select">เลือกดีไซน์กรอบ (Frame Style)</label>
                  <select 
                    id="frame-style-select"
                    value={config.frameStyle}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      frameStyle: e.target.value as QRFrameStyle
                    }))}
                    className="form-select"
                  >
                    <option value="none">No Frame (ไม่ใส่กรอบ)</option>
                    <option value="simple-border">Simple Border (กรอบเรียบ)</option>
                    <option value="bottom-banner">Bottom Banner (ป้ายประกาศด้านล่าง)</option>
                    <option value="retro-stamp">Retro Stamp (ขอบแสตมป์หยัก)</option>
                    <option value="glass-card">Glass Card (บัตรการ์ดแบบกลาส)</option>
                  </select>
                </div>

                {config.frameStyle !== 'none' && (
                  <>
                    <div className="form-group">
                      <label htmlFor="frame-text-input">ข้อความบนกรอบ (Frame Text)</label>
                      <input 
                        type="text" 
                        id="frame-text-input"
                        placeholder="SCAN ME" 
                        value={config.frameText}
                        onChange={(e) => setConfig(prev => ({ ...prev, frameText: e.target.value }))}
                        className="form-input"
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="frame-font-select">ฟอนต์ข้อความ (Font Family)</label>
                        <select 
                          id="frame-font-select"
                          value={config.frameFont}
                          onChange={(e) => setConfig(prev => ({ ...prev, frameFont: e.target.value }))}
                          className="form-select"
                        >
                          <option value="Outfit">Outfit (โมเดิร์นกลม)</option>
                          <option value="Inter">Inter (โมเดิร์นเรียบ)</option>
                          <option value="Montserrat">Montserrat (กว้างสง่า)</option>
                          <option value="Playfair Display">Playfair (หรูหราคลาสสิค)</option>
                          <option value="Fira Code">Fira Code (มินิมอลโปรแกรมเมอร์)</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="frame-fg-color">สีของกรอบ/ข้อความ</label>
                        <div className="color-input-wrapper">
                          <input 
                            type="color" 
                            id="frame-fg-color"
                            value={config.colors.frameDark}
                            onChange={(e) => setConfig(prev => ({
                              ...prev,
                              colors: { ...prev.colors, frameDark: e.target.value }
                            }))}
                            className="color-picker-input"
                          />
                          <span className="color-hex-text">{config.colors.frameDark}</span>
                        </div>
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="frame-bg-color">สีพื้นหลังของกรอบ (Frame Background)</label>
                      <div className="color-input-wrapper" style={{ width: 'fit-content', minWidth: '160px' }}>
                        <input 
                          type="color" 
                          id="frame-bg-color"
                          value={config.colors.frameLight}
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            colors: { ...prev.colors, frameLight: e.target.value }
                          }))}
                          className="color-picker-input"
                        />
                        <span className="color-hex-text">{config.colors.frameLight}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* C. Logo & Branding Customizer */}
          <div className="glass-panel customizer-box" id="logo-panel">
            <div onClick={() => toggleAccordion('logo')} className="customizer-header" id="logo-accordion-hdr">
              <h3>
                <Heart size={18} color="#6366f1" />
                <span>โลโก้แบรนด์ตรงกลาง (Logo & Branding)</span>
              </h3>
              <span>{accordions.logo ? '▲' : '▼'}</span>
            </div>

            {accordions.logo && (
              <div className="customizer-content">
                <div className="form-group">
                  <label>เลือกสัญลักษณ์ไอคอนสำเร็จรูป (Preset Icon)</label>
                  <div className="presets-grid">
                    <button 
                      onClick={() => setConfig(prev => ({ ...prev, logo: { ...prev.logo, preset: 'none' } }))}
                      className={`preset-btn ${config.logo.preset === 'none' ? 'active' : ''}`}
                    >
                      <X size={16} />
                      <span>None</span>
                    </button>
                    <button 
                      onClick={() => setConfig(prev => ({ ...prev, logo: { ...prev.logo, preset: 'link' } }))}
                      className={`preset-btn ${config.logo.preset === 'link' ? 'active' : ''}`}
                    >
                      <LinkIcon size={16} />
                      <span>Link</span>
                    </button>
                    <button 
                      onClick={() => setConfig(prev => ({ ...prev, logo: { ...prev.logo, preset: 'wifi' } }))}
                      className={`preset-btn ${config.logo.preset === 'wifi' ? 'active' : ''}`}
                    >
                      <Wifi size={16} />
                      <span>WiFi</span>
                    </button>
                    <button 
                      onClick={() => setConfig(prev => ({ ...prev, logo: { ...prev.logo, preset: 'user' } }))}
                      className={`preset-btn ${config.logo.preset === 'user' ? 'active' : ''}`}
                    >
                      <User size={16} />
                      <span>User</span>
                    </button>
                    <button 
                      onClick={() => setConfig(prev => ({ ...prev, logo: { ...prev.logo, preset: 'heart' } }))}
                      className={`preset-btn ${config.logo.preset === 'heart' ? 'active' : ''}`}
                    >
                      <Heart size={16} />
                      <span>Heart</span>
                    </button>
                    <button 
                      onClick={() => setConfig(prev => ({ ...prev, logo: { ...prev.logo, preset: 'star' } }))}
                      className={`preset-btn ${config.logo.preset === 'star' ? 'active' : ''}`}
                    >
                      <Star size={16} />
                      <span>Star</span>
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>หรืออัพโหลดโลโก้ของคุณเอง (Upload Custom Logo)</label>
                  <div className="upload-btn-wrapper">
                    <button className="upload-btn">
                      <Upload size={16} />
                      <span>เลือกไฟล์ภาพโลโก้... (PNG, JPG)</span>
                    </button>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleLogoUpload} 
                    />
                  </div>
                  {config.logo.preset === 'custom' && config.logo.customDataUrl && (
                    <div className="file-info" style={{ marginTop: '0.5rem' }}>
                      <span>อัพโหลดรูปภาพสำเร็จแล้ว</span>
                      <button onClick={removeCustomLogo}>ลบรูปภาพ</button>
                    </div>
                  )}
                </div>

                {config.logo.preset !== 'none' && (
                  <>
                    <div className="form-group">
                      <label htmlFor="logo-size-slider">ขนาดโลโก้: <span className="range-val">{config.logo.sizePercent}%</span></label>
                      <div className="range-slider-group">
                        <input 
                          type="range" 
                          id="logo-size-slider"
                          min="10" 
                          max="26" 
                          value={config.logo.sizePercent} 
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            logo: { ...prev.logo, sizePercent: parseInt(e.target.value) }
                          }))}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="toggle-group">
                        <input 
                          type="checkbox" 
                          checked={config.logo.clearBg} 
                          onChange={(e) => setConfig(prev => ({
                            ...prev,
                            logo: { ...prev.logo, clearBg: e.target.checked }
                          }))}
                          className="toggle-checkbox"
                          id="logo-clear-bg-chk"
                        />
                        <span className="toggle-switch"></span>
                        <span>เว้นที่ว่างพื้นหลังโลโก้ (Clear modules behind logo)</span>
                      </label>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* D. Advanced Settings */}
          <div className="glass-panel customizer-box" id="settings-panel">
            <div onClick={() => toggleAccordion('settings')} className="customizer-header" id="settings-accordion-hdr">
              <h3>
                <Settings size={18} color="#6366f1" />
                <span>การตั้งค่าขั้นสูง (Advanced QR Settings)</span>
              </h3>
              <span>{accordions.settings ? '▲' : '▼'}</span>
            </div>

            {accordions.settings && (
              <div className="customizer-content">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="error-correction-level">ระบบกู้คืนข้อมูล (Error Correction)</label>
                    <select 
                      id="error-correction-level"
                      value={config.errorCorrectionLevel}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        errorCorrectionLevel: e.target.value as any
                      }))}
                      className="form-select"
                    >
                      <option value="L">Low (7% recovery - สแกนเร็วสุด)</option>
                      <option value="M">Medium (15% recovery)</option>
                      <option value="Q">Quartile (25% recovery - แนะนำเมื่อใส่โลโก้)</option>
                      <option value="H">High (30% recovery - ทนความเสียหายสูงสุด)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="qr-margin-slider">ความกว้างขอบ QR: <span className="range-val">{config.margin}</span></label>
                    <div className="range-slider-group" style={{ padding: '0.4rem 0' }}>
                      <input 
                        type="range" 
                        id="qr-margin-slider"
                        min="0" 
                        max="6" 
                        value={config.margin} 
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          margin: parseInt(e.target.value)
                        }))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </section>

        {/* Right Hand Sticky: Canvas Display, Action buttons */}
        <section className="preview-sidebar">
          
          <div className="glass-panel preview-card" id="preview-card-box">
            <div className="section-title" style={{ alignSelf: 'flex-start', margin: '0' }}>
              <QrCode size={18} color="#6366f1" />
              <span>ผลลัพธ์แบบเรียลไทม์ (Live Preview)</span>
            </div>
            
            {/* Live interactive canvas wrapper */}
            <div className="qr-canvas-container" id="qr-container-outer">
              <canvas ref={canvasRef} />
            </div>

            {/* Quick Share / Clipboard actions */}
            <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
              <button 
                onClick={copyToClipboard}
                className="btn-secondary"
                style={{ flexGrow: 1 }}
                id="copy-to-clipboard-btn"
              >
                {copied ? <Check size={16} color="#10b981" /> : <RefreshCw size={16} />}
                <span>{copied ? 'คัดลอกภาพสำเร็จ!' : 'คัดลอกรูปภาพ'}</span>
              </button>
            </div>

            {/* Core Export Downloads */}
            <div className="action-buttons">
              <button 
                onClick={downloadPNG} 
                className="btn-primary"
                id="download-png-btn"
              >
                <Download size={18} />
                <span>ดาวน์โหลด PNG</span>
              </button>
              <button 
                onClick={downloadSVG} 
                className="btn-secondary"
                id="download-svg-btn"
              >
                <Download size={18} />
                <span>ดาวน์โหลด SVG</span>
              </button>
            </div>
          </div>

          {/* Quick tips panel */}
          <div className="glass-panel tips-box" id="tips-panel-box">
            <h4>คำแนะนำในการสร้าง QR Code</h4>
            <ul>
              <li>สำหรับโค้ดที่ <strong>ใส่โลโก้</strong> แนะนำเลือก Error Correction ระดับ <strong>Q (25%)</strong> หรือ <strong>H (30%)</strong></li>
              <li>ปรับโทนสีพื้นหลังให้สว่าง และสีกระดาน QR ให้เข้มเพื่อให้สแกนได้เร็ว</li>
              <li>ไฟล์ <strong>SVG</strong> จะดาวน์โหลดแบบเวกเตอร์ขนาดไม่จำกัด เหมาะสำหรับการพิมพ์ลงกระดาษหรือไวนิลโฆษณา</li>
            </ul>
          </div>

          {/* Devices layout responsive indicator */}
          <div className="glass-panel" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-around', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Laptop size={14} /> Desktop Ready</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Tablet size={14} /> Tablet Responsive</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Smartphone size={14} /> Mobile Friendly</span>
          </div>

        </section>

      </div>

      {/* Footer Area */}
      <footer className="app-footer">
        <p>© 2026 QR Studio. Developed with Next.js and qrcode.js. Premium Vector Assets.</p>
      </footer>
    </main>
  );
}
