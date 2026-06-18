import { VCardConfig } from '../components/types';

export function formatVCard(config: VCardConfig): string {
  const parts = ['BEGIN:VCARD', 'VERSION:3.0'];

  // Name (N) and Full Name (FN)
  // Format N: FamilyName;GivenName;AdditionalNames;Prefixes;Suffixes
  const lastName = config.lastName.trim();
  const firstName = config.firstName.trim();
  parts.push(`N:${lastName};${firstName};;;`);
  
  const fn = `${firstName} ${lastName}`.trim();
  if (fn) {
    parts.push(`FN:${fn}`);
  }

  // Organization
  if (config.organization?.trim()) {
    parts.push(`ORG:${config.organization.trim()}`);
  }

  // Title
  if (config.title?.trim()) {
    parts.push(`TITLE:${config.title.trim()}`);
  }

  // Phones
  if (config.phoneCell?.trim()) {
    parts.push(`TEL;TYPE=CELL:${config.phoneCell.trim()}`);
  }
  if (config.phoneWork?.trim()) {
    parts.push(`TEL;TYPE=WORK:${config.phoneWork.trim()}`);
  }

  // Email
  if (config.email?.trim()) {
    parts.push(`EMAIL;TYPE=PREF,INTERNET:${config.email.trim()}`);
  }

  // URL
  if (config.url?.trim()) {
    // Make sure url has protocol or is clean
    parts.push(`URL:${config.url.trim()}`);
  }

  // Address
  // Format ADR: ;;street;city;state;zip;country
  const hasAddress = 
    config.addressStreet?.trim() || 
    config.addressCity?.trim() || 
    config.addressState?.trim() || 
    config.addressZip?.trim() || 
    config.addressCountry?.trim();

  if (hasAddress) {
    const street = config.addressStreet?.trim() || '';
    const city = config.addressCity?.trim() || '';
    const state = config.addressState?.trim() || '';
    const zip = config.addressZip?.trim() || '';
    const country = config.addressCountry?.trim() || '';
    parts.push(`ADR;TYPE=WORK:;;${street};${city};${state};${zip};${country}`);
  }

  parts.push('END:VCARD');
  
  return parts.join('\n');
}
