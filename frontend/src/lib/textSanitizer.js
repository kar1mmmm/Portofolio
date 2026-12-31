const EM_DASH = String.fromCharCode(0x2014);

const PHRASE_REPLACEMENTS = [
  [`S1 Informatika ${EM_DASH} Universitas Andalas`, 'S1 Informatika, Universitas Andalas'],
  [`disiplin ${EM_DASH} mulai`, 'disiplin, mulai'],
  [
    `Universitas Andalas ${EM_DASH} Padang, Sumatera Barat`,
    'Universitas Andalas, Padang, Sumatera Barat',
  ],
  [
    `Kontributor Utama Frontend ${EM_DASH} CoralLink Web Platform`,
    'Kontributor Utama Frontend pada CoralLink Web Platform',
  ],
  [`UKM Neo Telemetri ${EM_DASH} Universitas Andalas`, 'UKM Neo Telemetri Universitas Andalas'],
  [
    `Pengembangan GUI Desktop Electron.js ${EM_DASH} TheRealAnnaKav`,
    'Pengembangan GUI Desktop Electron.js untuk TheRealAnnaKav',
  ],
  [`(SDG 14 ${EM_DASH} Life Below Water)`, '(SDG 14: Life Below Water)'],
  [`Proyek Frontend ${EM_DASH} Metro Institute S2`, 'Proyek Frontend Metro Institute S2'],
];

const SKIP_KEYS = new Set([
  'url',
  'repoUrl',
  'liveUrl',
  'avatarUrl',
  'thumbnailUrl',
  'fileUrl',
  'mapEmbedUrl',
  'slug',
  'id',
  'key',
  'icon',
  'email',
  'handle',
  'courseCode',
  'ipHash',
]);

const LEADING_EM_DASH_REGEX = new RegExp(`^\\s*${EM_DASH}+\\s*`);
const TRAILING_EM_DASH_REGEX = new RegExp(`\\s*${EM_DASH}+\\s*$`);
const MIDDLE_EM_DASH_REGEX = new RegExp(`\\s*${EM_DASH}+\\s*`, 'g');

/**
 * Menghapus simbol em-dash dari teks tampilan sambil menjaga susunan kalimat tetap alami.
 */
export function stripEmDashText(text) {
  if (typeof text !== 'string' || !text.includes(EM_DASH)) {
    return text;
  }

  let result = text;
  for (const [from, to] of PHRASE_REPLACEMENTS) {
    result = result.replaceAll(from, to);
  }

  if (result.includes(EM_DASH)) {
    result = result
      .replace(LEADING_EM_DASH_REGEX, '')
      .replace(TRAILING_EM_DASH_REGEX, '')
      .replace(MIDDLE_EM_DASH_REGEX, ', ')
      .replace(/,\s*,+/g, ', ')
      .replace(/ {2,}/g, ' ');
  }

  return result;
}

/**
 * Membersihkan simbol em-dash secara rekursif pada objek/array konten tanpa menyentuh field teknis/URL.
 */
export function stripEmDashDeep(value) {
  if (typeof value === 'string') {
    return stripEmDashText(value);
  }
  if (Array.isArray(value)) {
    return value.map(stripEmDashDeep);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const cleaned = {};
    for (const [key, entry] of Object.entries(value)) {
      cleaned[key] = SKIP_KEYS.has(key) ? entry : stripEmDashDeep(entry);
    }
    return cleaned;
  }
  return value;
}
