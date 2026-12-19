export interface ArtistRecord {
  id: string;
  name: string;
  role: string;
  gradient: string;
  icon: string;
  avatarFile: string;
  bannerFile?: string;
  bio: string;
  facts: string[];
  isCustom?: boolean;
  createdAt?: number;
}

export interface SystemPushBroadcast {
  id: string;
  title: string;
  message: string;
  imageFile: string;
  active: boolean;
  createdAt: number;
}

export interface TempBroadcast {
  id: string;
  title: string;
  message: string;
  active: boolean;
  createdAt: number;
}

export interface PinnedBroadcast {
  id: string;
  title: string;
  message: string;
  active: boolean;
  updatedAt: number;
}

export interface BackgroundNotificationDescriptor {
  id: string;
  kind: 'system_push' | 'temp_broadcast' | 'pinned_broadcast';
  title: string;
  message: string;
  imageFile: string;
}

export interface DeleteConfirmDescriptor {
  entityType: 'artist' | 'album' | 'track' | 'video' | 'news' | 'fact';
  entityId: string;
  typeBadge: string;
  title: string;
  description: string;
}

export function generateArtistId(name: string, now: number = Date.now()): string {
  const translitMap: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
    и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
    с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
    ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
  };
  const clean = String(name || '')
    .trim()
    .toLowerCase()
    .split('')
    .map((ch) => (translitMap[ch] !== undefined ? translitMap[ch] : ch))
    .join('')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  const slug = clean || 'artist';
  return `art_${slug}_${now}`;
}

export function createCustomArtistRecord(input: {
  id?: string;
  name: string;
  role?: string;
  gradient?: string;
  icon?: string;
  avatarFile?: string;
  bannerFile?: string;
  bio?: string;
  facts?: string[];
  now?: number;
}): ArtistRecord {
  const now = input.now || Date.now();
  const trimmedName = String(input.name || '').trim();
  if (!trimmedName) {
    throw new Error('Artist name is required');
  }
  const id = input.id || generateArtistId(trimmedName, now);
  const cleanFacts = Array.isArray(input.facts)
    ? input.facts.map((f) => String(f || '').trim()).filter(Boolean)
    : [];

  return {
    id,
    name: trimmedName,
    role: String(input.role || '').trim() || 'Эксклюзивный артист • Dark Music',
    gradient: String(input.gradient || '').trim() || 'from-purple-600 via-indigo-900 to-zinc-950',
    icon: String(input.icon || '').trim() || 'fa-microphone-lines',
    avatarFile: String(input.avatarFile || '').trim() || `avatars/${id}.jpg`,
    bannerFile: String(input.bannerFile || '').trim(),
    bio:
      String(input.bio || '').trim() ||
      `${trimmedName} — резидент и исполнитель закрытого каталога Dark Music.`,
    facts:
      cleanFacts.length > 0
        ? cleanFacts
        : [`${trimmedName} записывает эксклюзивные треки специально для каталога Dark Music.`],
    isCustom: true,
    createdAt: now
  };
}

export function buildDeleteConfirmDescriptor(
  entityType: DeleteConfirmDescriptor['entityType'],
  entityId: string,
  itemTitle: string
): DeleteConfirmDescriptor {
  const cleanTitle = String(itemTitle || '').trim() || 'Без названия';
  switch (entityType) {
    case 'artist':
      return {
        entityType,
        entityId,
        typeBadge: 'УДАЛЕНИЕ АРТИСТА',
        title: `Удалить артиста «${cleanTitle}»?`,
        description:
          'Профиль исполнителя будет удалён из каталога на всех устройствах. Вы уверены, что хотите продолжить?'
      };
    case 'album':
      return {
        entityType,
        entityId,
        typeBadge: 'УДАЛЕНИЕ РЕЛИЗА',
        title: `Удалить альбом «${cleanTitle}»?`,
        description:
          'Альбом/сингл будет удалён из каталога Dark Music на всех синхронизированных устройствах.'
      };
    case 'track':
      return {
        entityType,
        entityId,
        typeBadge: 'УДАЛЕНИЕ ТРЕКА',
        title: `Удалить трек «${cleanTitle}»?`,
        description:
          'Трек исчезнет из плейлистов, чарта и профилей артистов на всех устройствах.'
      };
    case 'video':
      return {
        entityType,
        entityId,
        typeBadge: 'УДАЛЕНИЕ КЛИПА',
        title: `Удалить видеоклип «${cleanTitle}»?`,
        description:
          'Видеоклип будет удалён с главной страницы и из профиля артиста.'
      };
    case 'news':
      return {
        entityType,
        entityId,
        typeBadge: 'УДАЛЕНИЕ НОВОСТИ',
        title: `Удалить новость «${cleanTitle}»?`,
        description:
          'Публикация будет удалена из ленты новостей и анонсов.'
      };
    case 'fact':
      return {
        entityType,
        entityId,
        typeBadge: 'УДАЛЕНИЕ ФАКТА',
        title: `Удалить интересный факт?`,
        description: `Факт «${cleanTitle}» будет удалён из списка фактов артиста.`
      };
  }
}

export function createSystemPushBroadcast(input: {
  title?: string;
  message: string;
  imageFile?: string;
  enable: boolean;
  now?: number;
}): SystemPushBroadcast {
  const now = input.now || Date.now();
  const title = String(input.title || '').trim() || 'Dark Music';
  const message = String(input.message || '').trim();
  const imageFile = String(input.imageFile || '').trim() || 'logo.png';

  if (input.enable && !message) {
    throw new Error('Push message is required when enabling broadcast');
  }

  return {
    id: input.enable ? `push_${now}` : '',
    title,
    message,
    imageFile,
    active: Boolean(input.enable),
    createdAt: now
  };
}

export function shouldTriggerSystemPush(
  broadcast: Partial<SystemPushBroadcast> | null | undefined,
  seenPushIds: Set<string>
): boolean {
  if (!broadcast || !broadcast.active || !broadcast.id || !broadcast.message) {
    return false;
  }
  if (seenPushIds.has(broadcast.id)) {
    return false;
  }
  return true;
}

export function extractUnseenBackgroundNotifications(
  catalog: {
    systemPushBroadcast?: Partial<SystemPushBroadcast> | null;
    tempBroadcast?: Partial<TempBroadcast> | null;
    pinnedBroadcast?: Partial<PinnedBroadcast> | null;
  } | null | undefined,
  seenIds: Set<string>,
  isAppInactive: boolean
): BackgroundNotificationDescriptor[] {
  if (!catalog || typeof catalog !== 'object') return [];
  const results: BackgroundNotificationDescriptor[] = [];

  const sys = catalog.systemPushBroadcast;
  if (sys && sys.active && sys.id && sys.message && !seenIds.has(sys.id)) {
    results.push({
      id: sys.id,
      kind: 'system_push',
      title: String(sys.title || 'Dark Music').trim() || 'Dark Music',
      message: String(sys.message).trim(),
      imageFile: String(sys.imageFile || 'logo.png').trim() || 'logo.png'
    });
  }

  if (isAppInactive) {
    const tmp = catalog.tempBroadcast;
    if (tmp && tmp.active && tmp.id && tmp.message && !seenIds.has(`bg_${tmp.id}`)) {
      results.push({
        id: `bg_${tmp.id}`,
        kind: 'temp_broadcast',
        title: String(tmp.title || 'Объявление Dark Music').trim() || 'Объявление Dark Music',
        message: String(tmp.message).trim(),
        imageFile: 'logo.png'
      });
    }

    const pin = catalog.pinnedBroadcast;
    const pinId = pin?.id || (pin?.updatedAt ? `pin_${pin.updatedAt}` : '');
    if (pin && pin.active && pinId && pin.message && !seenIds.has(`bg_${pinId}`)) {
      results.push({
        id: `bg_${pinId}`,
        kind: 'pinned_broadcast',
        title: String(pin.title || 'Важная информация Dark Music').trim() || 'Важная информация Dark Music',
        message: String(pin.message).trim(),
        imageFile: 'logo.png'
      });
    }
  }

  return results;
}

export function shouldApplyAuthoritativeRemoteCatalog(
  localFingerprint: string,
  remoteFingerprint: string
): boolean {
  if (!remoteFingerprint) return false;
  return localFingerprint !== remoteFingerprint;
}

function rotl32(x: number, r: number): number {
  return ((x << r) | (x >>> (32 - r))) | 0;
}

function chachaQuarterRound(s: Int32Array, a: number, b: number, c: number, d: number): void {
  s[a] = (s[a] + s[b]) | 0;
  s[d] = rotl32(s[d] ^ s[a], 16);
  s[c] = (s[c] + s[d]) | 0;
  s[b] = rotl32(s[b] ^ s[c], 12);
  s[a] = (s[a] + s[b]) | 0;
  s[d] = rotl32(s[d] ^ s[a], 8);
  s[c] = (s[c] + s[d]) | 0;
  s[b] = rotl32(s[b] ^ s[c], 7);
}

const OWNER_KDF_TAG = new Int32Array([
  -863311829, 1921493137, 1539174569, 1684649951,
  -1275023258, -1572565891, 643353153, -1000273452
]);

export function verifyOwnerAccessPin(
  pinInput: string,
  domainSalt: string = 'dm_owner_kdf_v3::mc_geich:mc_makaka:mc_ezdit:mc_oparysh',
  expectedTag: Int32Array | number[] = OWNER_KDF_TAG
): boolean {
  const clean = String(pinInput || '').trim();
  if (clean.length !== 4) return false;

  const s = new Int32Array(16);
  let seed = -1640531527;
  for (let i = 0; i < 16; i++) {
    seed = (seed + -1640531527) | 0;
    let z = seed ^ (seed >>> 16);
    z = Math.imul(z, -2048144789);
    z = z ^ (z >>> 13);
    s[i] = Math.imul(z, -1028477387);
  }

  const combined = `${clean}|${domainSalt}`;
  for (let i = 0; i < combined.length; i++) {
    const c = combined.charCodeAt(i) & 0xffff;
    s[i & 15] = (s[i & 15] ^ Math.imul(c + 0x517cc1b7, -2048144789)) | 0;
    s[(i + 5) & 15] = (s[(i + 5) & 15] + rotl32(c ^ 0x27d4eb2d, (i * 7) & 31)) | 0;
  }

  for (let r = 0; r < 65536; r++) {
    chachaQuarterRound(s, 0, 4, 8, 12);
    chachaQuarterRound(s, 1, 5, 9, 13);
    chachaQuarterRound(s, 2, 6, 10, 14);
    chachaQuarterRound(s, 3, 7, 11, 15);
    chachaQuarterRound(s, 0, 5, 10, 15);
    chachaQuarterRound(s, 1, 6, 11, 12);
    chachaQuarterRound(s, 2, 7, 8, 13);
    chachaQuarterRound(s, 3, 4, 9, 14);
    const idx = r & 15;
    s[idx] = (Math.imul(s[idx] ^ (s[(idx + 9) & 15] >>> 11), -1028477387) + (r ^ -1640531527)) | 0;
  }

  let diff = 0;
  for (let i = 0; i < 8; i++) {
    diff |= s[i] ^ expectedTag[i];
  }
  return diff === 0;
}

export interface SealedOwnerVaultPayload {
  cipherBytes: Uint8Array;
  macTag: Int32Array;
}

export interface DecryptedOwnerVaultResult {
  panelHtml: string;
  transportToken: string;
}

function deriveSealedVaultKeys(
  pinStr: string,
  integrityGuard: number = 0x444d5634,
  salt: string = 'dm_sealed_vault_v4.2::EzzO4ka/darkmusic::chacha20_sponge_argon_hybrid'
): { streamKey: Int32Array; tokenSubKey: Int32Array } {
  const raw = String(pinStr || '').trim();
  const st = new Int32Array(16);
  let h = (0x811c9dc5 ^ integrityGuard) | 0;
  const input = `${raw}::${raw.length}::${salt}::${integrityGuard | 0}`;
  for (let i = 0; i < 16; i++) {
    h = Math.imul(h ^ (i + 0x9e3779b9), 0x01000193) | 0;
    st[i] = (h ^ Math.imul(i + 1, -1640531527)) | 0;
  }
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i) & 0xffff;
    st[i & 15] = (st[i & 15] ^ Math.imul(c + 0x517cc1b7, -2048144789)) | 0;
    st[(i + 7) & 15] = (st[(i + 7) & 15] + rotl32(c ^ st[i & 15], (i * 5 + 3) & 31)) | 0;
  }
  const mem = new Int32Array(16384);
  for (let i = 0; i < 16384; i += 16) {
    chachaQuarterRound(st, 0, 4, 8, 12);
    chachaQuarterRound(st, 1, 5, 9, 13);
    chachaQuarterRound(st, 2, 6, 10, 14);
    chachaQuarterRound(st, 3, 7, 11, 15);
    chachaQuarterRound(st, 0, 5, 10, 15);
    chachaQuarterRound(st, 1, 6, 11, 12);
    chachaQuarterRound(st, 2, 7, 8, 13);
    chachaQuarterRound(st, 3, 4, 9, 14);
    for (let j = 0; j < 16; j++) {
      mem[i + j] = (st[j] ^ Math.imul(i + j + 1, -1028477387)) | 0;
    }
  }
  for (let r = 0; r < 65536; r++) {
    const mIdx = (st[r & 15] ^ r) & 16383;
    const mVal = mem[mIdx];
    st[r & 15] = (st[r & 15] + mVal + Math.imul(r + 1, -1640531527)) | 0;
    mem[mIdx] = (st[(r + 5) & 15] ^ rotl32(mVal, (r & 15) + 1)) | 0;
    if ((r & 7) === 7) {
      chachaQuarterRound(st, 0, 4, 8, 12);
      chachaQuarterRound(st, 1, 5, 9, 13);
      chachaQuarterRound(st, 2, 6, 10, 14);
      chachaQuarterRound(st, 3, 7, 11, 15);
      chachaQuarterRound(st, 0, 5, 10, 15);
      chachaQuarterRound(st, 1, 6, 11, 12);
      chachaQuarterRound(st, 2, 7, 8, 13);
      chachaQuarterRound(st, 3, 4, 9, 14);
    }
  }
  for (let i = 0; i < 16384; i += 16) {
    for (let j = 0; j < 16; j++) {
      st[j] = (st[j] ^ mem[i + j]) | 0;
    }
    chachaQuarterRound(st, 0, 5, 10, 15);
    chachaQuarterRound(st, 1, 6, 11, 12);
    chachaQuarterRound(st, 2, 7, 8, 13);
    chachaQuarterRound(st, 3, 4, 9, 14);
  }
  mem.fill(0);
  return {
    streamKey: st.slice(0, 8),
    tokenSubKey: st.slice(8, 16)
  };
}

function computeScatteredTokenSlots(tokenSubKey: Int32Array, totalLen: number, tokenLen: number = 40): number[] {
  const slots: number[] = [];
  const used = new Set<number>();
  const s = new Int32Array(tokenSubKey);
  for (let i = 0; i < tokenLen; i++) {
    let step = 0;
    while (true) {
      const w = s[(i + step) & 7] ^ Math.imul(i * 131 + step + 1, -1640531527);
      s[i & 7] = (rotl32(w, 11) + s[(i + 3) & 7]) | 0;
      const pos = (s[i & 7] >>> 0) % totalLen;
      if (!used.has(pos)) {
        used.add(pos);
        slots.push(pos);
        break;
      }
      step++;
    }
  }
  return slots;
}

export function encryptAndAuthenticateOwnerVault(
  pinInput: string,
  panelHtml: string,
  transportToken: string,
  integrityGuard: number = 0x444d5634
): SealedOwnerVaultPayload {
  const cleanPin = String(pinInput || '').trim();
  const tokenBytes = new TextEncoder().encode(String(transportToken || '').padEnd(40, '_').slice(0, 40));
  const htmlBytes = new TextEncoder().encode(String(panelHtml || ''));
  const totalLen = htmlBytes.length + 40;
  const { streamKey, tokenSubKey } = deriveSealedVaultKeys(cleanPin, integrityGuard);
  const slots = computeScatteredTokenSlots(tokenSubKey, totalLen, 40);
  const slotSet = new Set(slots);

  const muxPlain = new Uint8Array(totalLen);
  for (let i = 0; i < 40; i++) {
    const kw = tokenSubKey[i & 7];
    const mask = ((kw >>> ((i & 3) * 8)) ^ Math.imul(i + 53, -2048144789)) & 0xff;
    muxPlain[slots[i]] = (tokenBytes[i] ^ mask) & 0xff;
  }
  let hPtr = 0;
  for (let pos = 0; pos < totalLen; pos++) {
    if (!slotSet.has(pos)) {
      muxPlain[pos] = htmlBytes[hPtr++];
    }
  }

  const cipherBytes = new Uint8Array(totalLen);
  const blockState = new Int32Array(16);
  for (let i = 0; i < 8; i++) {
    blockState[i] = streamKey[i];
    blockState[i + 8] = tokenSubKey[i] ^ Math.imul(i + 1, -1640531527);
  }
  let fbk = 0x9d;
  for (let i = 0; i < totalLen; i++) {
    if ((i & 63) === 0) {
      blockState[12] = (blockState[12] + (i >>> 6) + 1) | 0;
      blockState[13] = (blockState[13] ^ fbk) | 0;
      for (let r = 0; r < 10; r++) {
        chachaQuarterRound(blockState, 0, 4, 8, 12);
        chachaQuarterRound(blockState, 1, 5, 9, 13);
        chachaQuarterRound(blockState, 2, 6, 10, 14);
        chachaQuarterRound(blockState, 3, 7, 11, 15);
        chachaQuarterRound(blockState, 0, 5, 10, 15);
        chachaQuarterRound(blockState, 1, 6, 11, 12);
        chachaQuarterRound(blockState, 2, 7, 8, 13);
        chachaQuarterRound(blockState, 3, 4, 9, 14);
      }
    }
    const lane = (i >> 2) & 15;
    const shift = (i & 3) << 3;
    const ks = ((blockState[lane] >>> shift) ^ fbk ^ ((i * 37) & 0xff)) & 0xff;
    const p = muxPlain[i];
    const c = (p ^ ks) & 0xff;
    cipherBytes[i] = c;
    fbk = ((c * 67) ^ p ^ ks ^ (i & 0xff)) & 0xff;
  }

  const macState = new Int32Array(16);
  for (let i = 0; i < 8; i++) {
    macState[i] = streamKey[i] ^ 0x36363636;
    macState[i + 8] = tokenSubKey[i] ^ 0x5c5c5c5c;
  }
  for (let i = 0; i < totalLen; i++) {
    macState[i & 15] = (macState[i & 15] + Math.imul(muxPlain[i] + i + 1, -2048144789)) | 0;
    if ((i & 255) === 255) {
      chachaQuarterRound(macState, 0, 5, 10, 15);
      chachaQuarterRound(macState, 1, 6, 11, 12);
      chachaQuarterRound(macState, 2, 7, 8, 13);
      chachaQuarterRound(macState, 3, 4, 9, 14);
    }
  }
  for (let r = 0; r < 64; r++) {
    chachaQuarterRound(macState, 0, 4, 8, 12);
    chachaQuarterRound(macState, 1, 5, 9, 13);
    chachaQuarterRound(macState, 2, 6, 10, 14);
    chachaQuarterRound(macState, 3, 7, 11, 15);
    chachaQuarterRound(macState, 0, 5, 10, 15);
    chachaQuarterRound(macState, 1, 6, 11, 12);
    chachaQuarterRound(macState, 2, 7, 8, 13);
    chachaQuarterRound(macState, 3, 4, 9, 14);
  }

  return {
    cipherBytes,
    macTag: macState.slice(0, 8)
  };
}

export function decryptAndAuthenticateOwnerVault(
  pinInput: string,
  cipherBytes: Uint8Array,
  expectedMacTag: Int32Array | number[],
  integrityGuard: number = 0x444d5634
): DecryptedOwnerVaultResult | null {
  const cleanPin = String(pinInput || '').trim();
  if (!cleanPin || !cipherBytes || cipherBytes.length <= 40) return null;
  const totalLen = cipherBytes.length;
  const { streamKey, tokenSubKey } = deriveSealedVaultKeys(cleanPin, integrityGuard);

  const muxPlain = new Uint8Array(totalLen);
  const blockState = new Int32Array(16);
  for (let i = 0; i < 8; i++) {
    blockState[i] = streamKey[i];
    blockState[i + 8] = tokenSubKey[i] ^ Math.imul(i + 1, -1640531527);
  }
  let fbk = 0x9d;
  for (let i = 0; i < totalLen; i++) {
    if ((i & 63) === 0) {
      blockState[12] = (blockState[12] + (i >>> 6) + 1) | 0;
      blockState[13] = (blockState[13] ^ fbk) | 0;
      for (let r = 0; r < 10; r++) {
        chachaQuarterRound(blockState, 0, 4, 8, 12);
        chachaQuarterRound(blockState, 1, 5, 9, 13);
        chachaQuarterRound(blockState, 2, 6, 10, 14);
        chachaQuarterRound(blockState, 3, 7, 11, 15);
        chachaQuarterRound(blockState, 0, 5, 10, 15);
        chachaQuarterRound(blockState, 1, 6, 11, 12);
        chachaQuarterRound(blockState, 2, 7, 8, 13);
        chachaQuarterRound(blockState, 3, 4, 9, 14);
      }
    }
    const lane = (i >> 2) & 15;
    const shift = (i & 3) << 3;
    const ks = ((blockState[lane] >>> shift) ^ fbk ^ ((i * 37) & 0xff)) & 0xff;
    const c = cipherBytes[i] & 0xff;
    const p = (c ^ ks) & 0xff;
    muxPlain[i] = p;
    fbk = ((c * 67) ^ p ^ ks ^ (i & 0xff)) & 0xff;
  }

  const macState = new Int32Array(16);
  for (let i = 0; i < 8; i++) {
    macState[i] = streamKey[i] ^ 0x36363636;
    macState[i + 8] = tokenSubKey[i] ^ 0x5c5c5c5c;
  }
  for (let i = 0; i < totalLen; i++) {
    macState[i & 15] = (macState[i & 15] + Math.imul(muxPlain[i] + i + 1, -2048144789)) | 0;
    if ((i & 255) === 255) {
      chachaQuarterRound(macState, 0, 5, 10, 15);
      chachaQuarterRound(macState, 1, 6, 11, 12);
      chachaQuarterRound(macState, 2, 7, 8, 13);
      chachaQuarterRound(macState, 3, 4, 9, 14);
    }
  }
  for (let r = 0; r < 64; r++) {
    chachaQuarterRound(macState, 0, 4, 8, 12);
    chachaQuarterRound(macState, 1, 5, 9, 13);
    chachaQuarterRound(macState, 2, 6, 10, 14);
    chachaQuarterRound(macState, 3, 7, 11, 15);
    chachaQuarterRound(macState, 0, 5, 10, 15);
    chachaQuarterRound(macState, 1, 6, 11, 12);
    chachaQuarterRound(macState, 2, 7, 8, 13);
    chachaQuarterRound(macState, 3, 4, 9, 14);
  }

  let diff = 0;
  for (let i = 0; i < 8; i++) {
    diff |= macState[i] ^ expectedMacTag[i];
  }
  if (diff !== 0) {
    muxPlain.fill(0);
    return null;
  }

  const slots = computeScatteredTokenSlots(tokenSubKey, totalLen, 40);
  const slotSet = new Set(slots);
  let transportToken = '';
  for (let i = 0; i < 40; i++) {
    const kw = tokenSubKey[i & 7];
    const mask = ((kw >>> ((i & 3) * 8)) ^ Math.imul(i + 53, -2048144789)) & 0xff;
    transportToken += String.fromCharCode((muxPlain[slots[i]] ^ mask) & 0xff);
  }

  const htmlBytes = new Uint8Array(totalLen - 40);
  let hPtr = 0;
  for (let pos = 0; pos < totalLen; pos++) {
    if (!slotSet.has(pos)) {
      htmlBytes[hPtr++] = muxPlain[pos];
    }
  }
  const panelHtml = new TextDecoder().decode(htmlBytes);
  muxPlain.fill(0);
  return { panelHtml, transportToken };
}

export function reconstructTransportAuthToken(
  pinInput?: string,
  cipherBytes?: Uint8Array,
  expectedMacTag?: Int32Array | number[]
): string {
  if (!pinInput || !cipherBytes || !expectedMacTag) return '';
  const decrypted = decryptAndAuthenticateOwnerVault(pinInput, cipherBytes, expectedMacTag);
  return decrypted ? decrypted.transportToken : '';
}

export function formatCollaborationArtistsLabel(
  mainArtistName: string,
  featArtistName?: string | null
): string {
  const main = String(mainArtistName || '').trim() || 'Dark Music';
  const feat = String(featArtistName || '').trim();
  if (!feat || feat === main) return main;
  return `${main}, ${feat}`;
}

export function entityHasArtist(
  entity: { artistId?: string; featArtistId?: string } | null | undefined,
  artistId: string
): boolean {
  if (!entity || !artistId) return false;
  return entity.artistId === artistId || (Boolean(entity.featArtistId) && entity.featArtistId === artistId);
}

export function isVersionBlockedByForceUpdate(
  currentVersion: number,
  forceUpdate: {
    active?: boolean;
    requiredVersion?: number;
    blockedVersions?: number[];
  } | null | undefined,
  _isOwnerUnlocked: boolean = false
): boolean {
  void _isOwnerUnlocked;
  if (!forceUpdate || !forceUpdate.active) {
    return false;
  }
  const reqVer = Number(forceUpdate.requiredVersion) || APP_MIN_SUPPORTED_VERSION;
  const blockedList = Array.isArray(forceUpdate.blockedVersions)
    ? forceUpdate.blockedVersions.map((v) => Number(v)).filter((v) => !Number.isNaN(v) && v < reqVer - 0.0001)
    : [];
  const isExplicitlyBlocked = blockedList.some((bv) => Math.abs(bv - currentVersion) < 0.0001);
  return currentVersion < reqVer - 0.0001 || isExplicitlyBlocked;
}

export function nextMonotonicTimestamp(
  now: number,
  ...knownTimestamps: Array<number | undefined | null>
): number {
  let maxKnown = 0;
  for (const ts of knownTimestamps) {
    const num = Number(ts) || 0;
    if (num > maxKnown) {
      maxKnown = num;
    }
  }
  return now > maxKnown ? now : maxKnown + 1000;
}

export function shouldPopulateOwnerFormField(params: {
  isFocused: boolean;
  isUserDirty: boolean;
  isOwnerUnlockedAndInitialized: boolean;
  lastSyncedSignature: string;
  incomingSignature: string;
}): boolean {
  if (params.isFocused) return false;
  if (params.isUserDirty) return false;
  if (params.isOwnerUnlockedAndInitialized) return false;
  if (params.lastSyncedSignature && params.lastSyncedSignature === params.incomingSignature) {
    return false;
  }
  return true;
}

export type ViewportLayoutMode = 'mobile' | 'desktop-2col' | 'desktop-3pane';

export function resolveViewportLayoutMode(viewportWidth: number): ViewportLayoutMode {
  const w = Number(viewportWidth) || 0;
  if (w < 1024) return 'mobile';
  if (w < 1280) return 'desktop-2col';
  return 'desktop-3pane';
}

export function computeQueuePreviewTracks<T extends { id: string }>(
  tracks: T[],
  currentTrackId: string | null | undefined,
  limit: number = 3,
  playNextQueueIds: string[] = []
): T[] {
  if (!Array.isArray(tracks) || tracks.length === 0 || limit <= 0) return [];
  const result: T[] = [];
  const seen = new Set<string>();

  for (const qId of playNextQueueIds) {
    if (result.length >= limit) break;
    const found = tracks.find((t) => t.id === qId);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      result.push(found);
    }
  }

  const maxItems = Math.min(limit, Math.max(result.length, tracks.length - 1));
  if (maxItems === 0) return tracks.slice(0, 1);

  const curIdx = currentTrackId ? tracks.findIndex((t) => t.id === currentTrackId) : -1;
  const startIdx = curIdx >= 0 ? (curIdx + 1) % tracks.length : 0;
  for (let i = 0; i < tracks.length && result.length < maxItems; i++) {
    const candidate = tracks[(startIdx + i) % tracks.length];
    if (candidate && candidate.id !== currentTrackId && !seen.has(candidate.id)) {
      seen.add(candidate.id);
      result.push(candidate);
    }
  }
  return result;
}

export function enqueuePlayNextTrack(
  queue: string[],
  trackId: string
): string[] {
  const cleanId = String(trackId || '').trim();
  if (!cleanId) return Array.isArray(queue) ? [...queue] : [];
  const existing = Array.isArray(queue) ? queue.filter((id) => id !== cleanId) : [];
  return [cleanId, ...existing];
}

export function dequeuePlayNextTrack(
  queue: string[],
  validTrackIds: Set<string>
): { nextTrackId: string | null; remainingQueue: string[] } {
  if (!Array.isArray(queue) || queue.length === 0) {
    return { nextTrackId: null, remainingQueue: [] };
  }
  const remaining = [...queue];
  while (remaining.length > 0) {
    const candidate = remaining.shift()!;
    if (validTrackIds.has(candidate)) {
      return { nextTrackId: candidate, remainingQueue: remaining };
    }
  }
  return { nextTrackId: null, remainingQueue: [] };
}

export type ShareEntityType = 'track' | 'album' | 'artist';

export const DEFAULT_PUBLIC_SHARE_ORIGIN = 'https://ezzo4ka.github.io/darkmusic/';

export function resolveCanonicalShareBaseUrl(
  currentHref: string,
  defaultPublicOrigin: string = DEFAULT_PUBLIC_SHARE_ORIGIN
): string {
  const raw = String(currentHref || '').trim();
  if (!raw) return defaultPublicOrigin;
  if (/^(file:|capacitor:|ionic:|app:|about:|data:|blob:)/i.test(raw)) {
    return defaultPublicOrigin;
  }
  try {
    const u = new URL(raw);
    if (
      u.protocol !== 'http:' &&
      u.protocol !== 'https:'
    ) {
      return defaultPublicOrigin;
    }
    if (
      u.hostname === 'localhost' ||
      u.hostname === '127.0.0.1' ||
      u.hostname === '0.0.0.0' ||
      u.hostname.endsWith('.local')
    ) {
      return defaultPublicOrigin;
    }
    u.search = '';
    u.hash = '';
    return u.toString();
  } catch {
    return defaultPublicOrigin;
  }
}

export function buildDeepLinkUrl(
  baseUrl: string,
  entityType: ShareEntityType,
  entityId: string
): string {
  const canonicalBase = resolveCanonicalShareBaseUrl(baseUrl);
  const cleanBase = String(canonicalBase || DEFAULT_PUBLIC_SHARE_ORIGIN).split('?')[0].split('#')[0];
  const cleanId = encodeURIComponent(String(entityId || '').trim());
  return `${cleanBase}?${entityType}=${cleanId}`;
}

export function formatShareMessageWithLink(params: {
  entityType: ShareEntityType;
  entityId: string;
  title: string;
  artistLabel?: string | null;
  currentHref: string;
  defaultPublicOrigin?: string;
}): { url: string; shareText: string } {
  const base = resolveCanonicalShareBaseUrl(
    params.currentHref,
    params.defaultPublicOrigin || DEFAULT_PUBLIC_SHARE_ORIGIN
  );
  const url = buildDeepLinkUrl(base, params.entityType, params.entityId);
  const cleanTitle = String(params.title || '').trim() || 'Dark Music';
  const cleanArtist = String(params.artistLabel || '').trim();

  if (params.entityType === 'track') {
    const label = cleanArtist ? `${cleanArtist} — ${cleanTitle}` : cleanTitle;
    return {
      url,
      shareText: `🎧 Слушайте в Dark Music: ${label}\n${url}`
    };
  }
  if (params.entityType === 'album') {
    const label = cleanArtist ? `${cleanArtist} — ${cleanTitle}` : cleanTitle;
    return {
      url,
      shareText: `🎧 Слушайте релиз в Dark Music: ${label}\n${url}`
    };
  }
  return {
    url,
    shareText: `🎧 Слушайте артиста в Dark Music: ${cleanTitle}\n${url}`
  };
}

export function parseDeepLinkParams(
  searchStr: string
): { entityType: ShareEntityType; entityId: string } | null {
  const raw = String(searchStr || '').trim();
  if (!raw) return null;
  let queryPart = raw;
  if (raw.includes('?')) {
    queryPart = raw.slice(raw.indexOf('?') + 1);
  }
  queryPart = queryPart.split('#')[0].replace(/^\?/, '').trim();
  if (!queryPart) return null;
  const params = new URLSearchParams(queryPart);
  const track = params.get('track')?.trim();
  if (track) return { entityType: 'track', entityId: track };
  const album = params.get('album')?.trim();
  if (album) return { entityType: 'album', entityId: album };
  const artist = params.get('artist')?.trim();
  if (artist) return { entityType: 'artist', entityId: artist };
  return null;
}

export function togglePersonalFavoriteTrack(
  favorites: Iterable<string>,
  trackId: string
): { updated: string[]; isAdded: boolean } {
  const cleanId = String(trackId || '').trim();
  const set = new Set(Array.from(favorites || []).filter(Boolean));
  if (!cleanId) {
    return { updated: Array.from(set), isAdded: false };
  }
  if (set.has(cleanId)) {
    set.delete(cleanId);
    return { updated: Array.from(set), isAdded: false };
  }
  const nextList = [cleanId, ...Array.from(set)];
  return { updated: nextList, isAdded: true };
}

export interface TrackActionOption {
  id: 'play_next' | 'toggle_favorite' | 'share_track' | 'go_artist' | 'go_feat_artist' | 'go_album';
  label: string;
}

export function buildTrackActionsDescriptor(params: {
  trackId: string;
  isLiked: boolean;
  artistName: string;
  featArtistName?: string | null;
  albumTitle?: string | null;
}): TrackActionOption[] {
  const items: TrackActionOption[] = [
    { id: 'play_next', label: 'Играть следующим' },
    {
      id: 'toggle_favorite',
      label: params.isLiked ? 'Убрать из Любимых треков' : 'Добавить в Любимые треки'
    },
    { id: 'share_track', label: 'Поделиться треком' },
    { id: 'go_artist', label: `Перейти к артисту (${params.artistName || 'Артист'})` }
  ];
  if (params.featArtistName && params.featArtistName.trim()) {
    items.push({
      id: 'go_feat_artist',
      label: `Перейти к артисту (${params.featArtistName.trim()})`
    });
  }
  if (params.albumTitle && params.albumTitle.trim()) {
    items.push({
      id: 'go_album',
      label: `Перейти к релизу «${params.albumTitle.trim()}»`
    });
  }
  return items;
}

export function resolveDesktopRightSidebarLayout(isCollapsed: boolean): {
  sidebarState: 'collapsed' | 'open';
  sidebarHidden: boolean;
  centerWorkspaceExpanded: boolean;
} {
  const collapsed = Boolean(isCollapsed);
  return {
    sidebarState: collapsed ? 'collapsed' : 'open',
    sidebarHidden: collapsed,
    centerWorkspaceExpanded: collapsed
  };
}

export function resolveDesktopLeftSidebarLayout(isCollapsed: boolean): {
  sidebarState: 'collapsed' | 'open';
  isMiniRail: boolean;
  widthPx: number;
} {
  const collapsed = Boolean(isCollapsed);
  return {
    sidebarState: collapsed ? 'collapsed' : 'open',
    isMiniRail: collapsed,
    widthPx: collapsed ? 76 : 290
  };
}

export function reorderScopedTracks<T extends { id: string }>(
  tracks: T[],
  targetId: string,
  direction: 'up' | 'down',
  predicate?: (track: T) => boolean
): { reordered: T[]; moved: boolean } {
  if (!Array.isArray(tracks) || tracks.length < 2) {
    return { reordered: Array.isArray(tracks) ? [...tracks] : [], moved: false };
  }
  const matchIndices: number[] = [];
  for (let i = 0; i < tracks.length; i++) {
    if (!predicate || predicate(tracks[i])) {
      matchIndices.push(i);
    }
  }
  const posInScope = matchIndices.findIndex((idx) => tracks[idx]?.id === targetId);
  if (posInScope === -1) {
    return { reordered: [...tracks], moved: false };
  }
  const neighborPosInScope = direction === 'up' ? posInScope - 1 : posInScope + 1;
  if (neighborPosInScope < 0 || neighborPosInScope >= matchIndices.length) {
    return { reordered: [...tracks], moved: false };
  }
  const actualIdxA = matchIndices[posInScope];
  const actualIdxB = matchIndices[neighborPosInScope];
  const copy = [...tracks];
  const temp = copy[actualIdxA];
  copy[actualIdxA] = copy[actualIdxB];
  copy[actualIdxB] = temp;
  return { reordered: copy, moved: true };
}

export function resolveNextTrackInContext(params: {
  contextTrackIds: string[];
  allTrackIds: string[];
  currentTrackId: string | null | undefined;
  playNextQueue: string[];
  isShuffle: boolean;
  direction?: 'next' | 'prev';
  randomIndexFn?: (length: number) => number;
}): { nextTrackId: string | null; remainingQueue: string[] } {
  const allValid = new Set(params.allTrackIds || []);
  const dir = params.direction || 'next';

  if (dir === 'next' && Array.isArray(params.playNextQueue) && params.playNextQueue.length > 0) {
    const dequeued = dequeuePlayNextTrack(params.playNextQueue, allValid);
    if (dequeued.nextTrackId) {
      return dequeued;
    }
  }

  const activePool = (Array.isArray(params.contextTrackIds) ? params.contextTrackIds : []).filter((id) =>
    allValid.has(id)
  );
  const pool = activePool.length > 0 ? activePool : Array.from(allValid);
  if (pool.length === 0) {
    return { nextTrackId: null, remainingQueue: params.playNextQueue || [] };
  }

  const curId = params.currentTrackId || null;
  if (params.isShuffle && pool.length > 1 && dir === 'next') {
    const candidates = pool.filter((id) => id !== curId);
    const pickFn = params.randomIndexFn || ((len: number) => Math.floor(Math.random() * len));
    const chosen = candidates[Math.max(0, Math.min(candidates.length - 1, pickFn(candidates.length)))];
    return { nextTrackId: chosen || pool[0], remainingQueue: params.playNextQueue || [] };
  }

  const idx = curId ? pool.indexOf(curId) : -1;
  if (idx === -1) {
    return { nextTrackId: pool[0], remainingQueue: params.playNextQueue || [] };
  }
  const nextIdx = dir === 'prev' ? (idx - 1 + pool.length) % pool.length : (idx + 1) % pool.length;
  return {
    nextTrackId: pool[nextIdx],
    remainingQueue: params.playNextQueue || []
  };
}

export function isValidGitHubTokenFormat(tokenStr?: string | null): boolean {
  if (!tokenStr || typeof tokenStr !== 'string') return false;
  const clean = tokenStr.trim();
  return /^(ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|gho_[A-Za-z0-9]{30,})$/.test(clean);
}

export function resolveFullscreenPlayerBackdropUrl(params: {
  mainArtistBanner?: string | null;
  featArtistBanner?: string | null;
  mainArtistAvatar?: string | null;
  trackCover?: string | null;
}): string {
  if (typeof params.mainArtistBanner === 'string' && params.mainArtistBanner.trim().length > 0) {
    return params.mainArtistBanner.trim();
  }
  return '';
}

export const APP_LATEST_BUILD_VERSION = 4.8;
export const APP_MIN_SUPPORTED_VERSION = 4.8;

export function resolveForceUpdateDownloadUrl(params: {
  downloadUrl?: string | null;
  repoPath?: string | null;
  requiredVersion?: number | null;
  latestVersion?: number | null;
}): string {
  const cleanRepo = String(params.repoPath || 'EzzO4ka/darkmusic').replace(/^\/+|\/+$/g, '') || 'EzzO4ka/darkmusic';
  const targetVer = Math.max(
    Number(params.latestVersion) || 0,
    Number(params.requiredVersion) || APP_MIN_SUPPORTED_VERSION,
    APP_MIN_SUPPORTED_VERSION
  );
  const raw = String(params.downloadUrl || '').trim();
  if (/^https?:\/\//i.test(raw)) {
    if (targetVer >= 4.8 && /v\.4\.[0-7]\b/i.test(raw)) {
      return raw.replace(/v\.4\.[0-7]\b/gi, `v.${targetVer.toFixed(1)}`);
    }
    return raw;
  }
  return `https://github.com/${cleanRepo}/releases/tag/v.${targetVer.toFixed(1)}`;
}

export interface CardColorPreset {
  id: string;
  label: string;
  gradient: string;
  swatchHex: string;
  primaryRgb: [number, number, number];
  secondaryRgb: [number, number, number];
}

export const CARD_COLOR_PRESETS: CardColorPreset[] = [
  { id: 'purple_neon', label: 'Фиолетовый Неон', gradient: 'from-purple-600 via-indigo-900 to-zinc-950', swatchHex: '#9333ea', primaryRgb: [147, 51, 234], secondaryRgb: [79, 70, 229] },
  { id: 'emerald_bass', label: 'Изумрудный Бас', gradient: 'from-emerald-600 via-teal-900 to-zinc-950', swatchHex: '#059669', primaryRgb: [16, 185, 129], secondaryRgb: [13, 148, 136] },
  { id: 'rose_drift', label: 'Кровавый Дрифт', gradient: 'from-rose-600 via-red-900 to-zinc-950', swatchHex: '#e11d48', primaryRgb: [225, 29, 72], secondaryRgb: [185, 28, 28] },
  { id: 'amber_bunker', label: 'Янтарный Бункер', gradient: 'from-amber-600 via-orange-950 to-zinc-950', swatchHex: '#d97706', primaryRgb: [217, 119, 6], secondaryRgb: [234, 88, 12] },
  { id: 'sky_ice', label: 'Кибер Лёд', gradient: 'from-sky-600 via-blue-950 to-zinc-950', swatchHex: '#0284c7', primaryRgb: [14, 165, 233], secondaryRgb: [37, 99, 235] },
  { id: 'ultra_fuchsia', label: 'Ультра Фуксия', gradient: 'from-fuchsia-600 via-purple-950 to-zinc-950', swatchHex: '#c026d3', primaryRgb: [192, 38, 211], secondaryRgb: [147, 51, 234] },
  { id: 'vice_sunset', label: 'Vice City Закат', gradient: 'from-pink-600 via-purple-900 to-indigo-950', swatchHex: '#ec4899', primaryRgb: [236, 72, 153], secondaryRgb: [99, 102, 241] },
  { id: 'neon_ocean', label: 'Неоновый Океан', gradient: 'from-cyan-500 via-blue-900 to-slate-950', swatchHex: '#06b6d4', primaryRgb: [6, 182, 212], secondaryRgb: [29, 78, 216] },
  { id: 'toxic_lime', label: 'Токсичный Лайм', gradient: 'from-lime-500 via-emerald-900 to-zinc-950', swatchHex: '#84cc16', primaryRgb: [132, 204, 22], secondaryRgb: [5, 150, 105] },
  { id: 'magma_fire', label: 'Огненная Магма', gradient: 'from-orange-500 via-red-900 to-zinc-950', swatchHex: '#f97316', primaryRgb: [249, 115, 22], secondaryRgb: [220, 38, 38] },
  { id: 'cosmic_amethyst', label: 'Космический Аметист', gradient: 'from-violet-600 via-fuchsia-900 to-slate-950', swatchHex: '#7c3aed', primaryRgb: [124, 58, 237], secondaryRgb: [162, 28, 175] },
  { id: 'pure_gold', label: 'Чистое Золото', gradient: 'from-yellow-500 via-amber-900 to-zinc-950', swatchHex: '#eab308', primaryRgb: [234, 179, 8], secondaryRgb: [180, 83, 9] },
  { id: 'deep_teal', label: 'Глубокий Бирюзовый', gradient: 'from-teal-500 via-cyan-950 to-zinc-950', swatchHex: '#14b8a6', primaryRgb: [20, 184, 166], secondaryRgb: [8, 145, 178] },
  { id: 'midnight_indigo', label: 'Полуночный Индиго', gradient: 'from-indigo-600 via-blue-950 to-black', swatchHex: '#4f46e5', primaryRgb: [79, 70, 229], secondaryRgb: [30, 58, 138] },
  { id: 'ruby_underground', label: 'Рубиновый Андеграунд', gradient: 'from-red-600 via-rose-950 to-black', swatchHex: '#dc2626', primaryRgb: [220, 38, 38], secondaryRgb: [159, 18, 57] },
  { id: 'titanium_chrome', label: 'Титановый Хром', gradient: 'from-slate-500 via-zinc-800 to-black', swatchHex: '#64748b', primaryRgb: [148, 163, 184], secondaryRgb: [71, 85, 105] },
  { id: 'graphite_mono', label: 'Графитовый Монохром', gradient: 'from-zinc-500 via-neutral-800 to-black', swatchHex: '#a1a1aa', primaryRgb: [212, 212, 216], secondaryRgb: [113, 113, 122] },
  { id: 'retrowave_signal', label: 'Ретровейв Сигнал', gradient: 'from-pink-500 via-violet-800 to-cyan-950', swatchHex: '#f43f5e', primaryRgb: [236, 72, 153], secondaryRgb: [6, 182, 212] }
];

export function resolveGradientRgbFallback(gradient?: string | null): {
  primary: [number, number, number];
  secondary: [number, number, number];
} {
  const g = String(gradient || '').toLowerCase();
  const exact = CARD_COLOR_PRESETS.find((p) => p.gradient.toLowerCase() === g);
  if (exact) {
    return { primary: exact.primaryRgb, secondary: exact.secondaryRgb };
  }
  for (const p of CARD_COLOR_PRESETS) {
    const firstToken = p.gradient.split(' ')[0]?.replace('from-', '') || '';
    if (firstToken && g.includes(firstToken.split('-')[0])) {
      return { primary: p.primaryRgb, secondary: p.secondaryRgb };
    }
  }
  return { primary: [147, 51, 234], secondary: [192, 38, 211] };
}

export function shouldProtectOwnerCatalogFromStaleSync(params: {
  isOwnerUnlocked: boolean;
  activeGitHubPushCount: number;
  lastLocalOwnerEditTime: number;
  now: number;
  incomingUpdatedAt?: number | null;
  localUpdatedAt?: number | null;
}): boolean {
  if (params.activeGitHubPushCount > 0) return true;
  if (params.isOwnerUnlocked) return true;
  if (params.lastLocalOwnerEditTime > 0 && params.now - params.lastLocalOwnerEditTime < 45000) {
    return true;
  }
  const incTs = Number(params.incomingUpdatedAt) || 0;
  const locTs = Number(params.localUpdatedAt) || 0;
  if (params.lastLocalOwnerEditTime > 0 && locTs > 0 && incTs > 0 && incTs < locTs) {
    return true;
  }
  return false;
}

export function resolveRightSidebarArtistCards<T extends { id: string }>(
  mainArtist: T | null | undefined,
  featArtist?: T | null | undefined
): T[] {
  const cards: T[] = [];
  if (mainArtist && mainArtist.id) {
    cards.push(mainArtist);
  }
  if (featArtist && featArtist.id && (!mainArtist || featArtist.id !== mainArtist.id)) {
    cards.push(featArtist);
  }
  return cards;
}

export type AppThemeId = 'dark' | 'ps5' | 'light' | 'gta6' | 'mono' | 'newyear' | 'legend';

export interface AppThemeDescriptor {
  id: AppThemeId;
  shortLabel: string;
  fullLabel: string;
  description: string;
  icon: string;
  exclusive?: boolean;
}

export const APP_THEMES: Record<AppThemeId, AppThemeDescriptor> = {
  dark: {
    id: 'dark',
    shortLabel: 'Тёмная',
    fullLabel: 'Обычная тёмная',
    description: 'Классическая фирменная тёмная тема Dark Music',
    icon: 'fa-moon'
  },
  ps5: {
    id: 'ps5',
    shortLabel: 'Неон',
    fullLabel: 'Неоновая (Стеклянная)',
    description: 'Полупрозрачный стеклянный интерфейс и плавно пульсирующий фиолетовый фон',
    icon: 'fa-wand-magic-sparkles'
  },
  light: {
    id: 'light',
    shortLabel: 'Светлая',
    fullLabel: 'Светлая (Белая)',
    description: 'Чистая дневная белая тема с высокой контрастностью',
    icon: 'fa-sun'
  },
  gta6: {
    id: 'gta6',
    shortLabel: 'GTA VI',
    fullLabel: 'GTA VI • Vice City',
    description: 'Неоновый закат Вайс-Сити с фирменными обоями для ПК и телефона',
    icon: 'fa-palm-tree'
  },
  mono: {
    id: 'mono',
    shortLabel: 'Контур',
    fullLabel: 'Чёрная (Белый контур)',
    description: 'Абсолютно чёрный фон с чёткой белой обводкой всех блоков',
    icon: 'fa-circle-half-stroke'
  },
  newyear: {
    id: 'newyear',
    shortLabel: 'Новый год',
    fullLabel: 'Новогодняя (Зимняя сказка)',
    description: 'Хвойная ночь, тёплое золото огней, морозное стекло и лёгкие падающие снежинки',
    icon: 'fa-snowflake'
  },
  legend: {
    id: 'legend',
    shortLabel: 'Легенда',
    fullLabel: 'Легенда Dark Music',
    description: 'Эксклюзивная обсидианово-золотая тема за полное прохождение Новогоднего Дропа',
    icon: 'fa-crown',
    exclusive: true
  }
};

export function isThemeAllowedForUser(themeId: string, legendUnlocked: boolean): boolean {
  const clean = String(themeId || '').trim().toLowerCase();
  if (clean === 'legend') return Boolean(legendUnlocked);
  return (
    clean === 'dark' ||
    clean === 'ps5' ||
    clean === 'light' ||
    clean === 'gta6' ||
    clean === 'mono' ||
    clean === 'newyear'
  );
}

export function resolveEffectiveAppTheme(params: {
  savedTheme?: string | null;
  systemPrefersLight: boolean;
  previousOsScheme?: 'light' | 'dark' | null;
  legendUnlocked?: boolean;
}): AppThemeId {
  const currentOsScheme: AppThemeId = params.systemPrefersLight ? 'light' : 'dark';
  const cleanSaved = String(params.savedTheme || '').trim().toLowerCase();
  // Exclusive Legend theme stays active if explicitly selected by an unlocked Legend
  if (cleanSaved === 'legend' && params.legendUnlocked) {
    return 'legend';
  }
  if (params.previousOsScheme && params.previousOsScheme !== currentOsScheme) {
    return currentOsScheme;
  }
  if (isThemeAllowedForUser(cleanSaved, Boolean(params.legendUnlocked))) {
    return cleanSaved as AppThemeId;
  }
  return currentOsScheme;
}

export function resolveThemeOnSystemSchemeChange(
  systemPrefersLight: boolean
): AppThemeId {
  return systemPrefersLight ? 'light' : 'dark';
}

export function cycleNextAppTheme(currentTheme: AppThemeId, legendUnlocked: boolean = false): AppThemeId {
  const order: AppThemeId[] = legendUnlocked
    ? ['dark', 'ps5', 'gta6', 'mono', 'newyear', 'legend', 'light']
    : ['dark', 'ps5', 'gta6', 'mono', 'newyear', 'light'];
  const idx = order.indexOf(currentTheme);
  if (idx === -1) return 'dark';
  return order[(idx + 1) % order.length];
}

// =========================================================================
// v4.6 — ADVANCED 10-BAND EQUALIZER LOGIC
// =========================================================================

export interface EqBandDescriptor {
  freq: number;
  label: string;
  filterType: 'lowshelf' | 'peaking' | 'highshelf';
}

export const EQ_BANDS: EqBandDescriptor[] = [
  { freq: 32, label: '32 Гц', filterType: 'lowshelf' },
  { freq: 64, label: '64 Гц', filterType: 'peaking' },
  { freq: 125, label: '125 Гц', filterType: 'peaking' },
  { freq: 250, label: '250 Гц', filterType: 'peaking' },
  { freq: 500, label: '500 Гц', filterType: 'peaking' },
  { freq: 1000, label: '1 кГц', filterType: 'peaking' },
  { freq: 2000, label: '2 кГц', filterType: 'peaking' },
  { freq: 4000, label: '4 кГц', filterType: 'peaking' },
  { freq: 8000, label: '8 кГц', filterType: 'peaking' },
  { freq: 16000, label: '16 кГц', filterType: 'highshelf' }
];

export type EqPresetId =
  | 'flat'
  | 'bass_boost'
  | 'rap'
  | 'phonk'
  | 'club'
  | 'vocal'
  | 'rock'
  | 'night'
  | 'custom';

export interface EqPresetDescriptor {
  id: Exclude<EqPresetId, 'custom'>;
  label: string;
  shortDesc: string;
  gains: number[];
}

export const EQ_PRESETS: EqPresetDescriptor[] = [
  {
    id: 'flat',
    label: 'По умолчанию',
    shortDesc: 'Ровный студийный звук',
    gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  },
  {
    id: 'bass_boost',
    label: 'Сильные басы',
    shortDesc: 'Глубокий саб-бас и удар кика',
    gains: [8, 7, 5, 2, 0, 0, 1, 2, 2, 1]
  },
  {
    id: 'rap',
    label: 'Рэп / Хип-хоп',
    shortDesc: 'Плотный низ и чёткая читка',
    gains: [6, 5, 3, 0, -1, 1, 3, 2, 3, 4]
  },
  {
    id: 'phonk',
    label: 'Фонк / Dark Bass',
    shortDesc: 'Максимальный 808 и яркие хай-хэты',
    gains: [9, 7, 4, -1, -2, 0, 2, 4, 5, 3]
  },
  {
    id: 'club',
    label: 'Клуб / Электро',
    shortDesc: 'Энергичный бас и широкие верха',
    gains: [5, 4, 2, 0, 1, 2, 3, 4, 4, 3]
  },
  {
    id: 'vocal',
    label: 'Вокал / Речь',
    shortDesc: 'Выразительный голос на переднем плане',
    gains: [-2, -1, 0, 2, 4, 5, 4, 2, 0, -1]
  },
  {
    id: 'rock',
    label: 'Рок / Драйв',
    shortDesc: 'Панч гитар и звон тарелок',
    gains: [4, 3, 1, -1, -1, 1, 3, 4, 4, 3]
  },
  {
    id: 'night',
    label: 'Ночной',
    shortDesc: 'Мягкий комфортный звук на тихой громкости',
    gains: [2, 1, 0, -1, 0, 0, -1, -2, -3, -4]
  }
];

export interface EqSettingsState {
  enabled: boolean;
  presetId: EqPresetId;
  gains: number[];
}

export function clampEqGain(db: unknown): number {
  const num = Number(db);
  if (!Number.isFinite(num)) return 0;
  return Math.max(-12, Math.min(12, Math.round(num * 2) / 2));
}

export function resolveEqPresetGains(presetId: string): number[] {
  const found = EQ_PRESETS.find((p) => p.id === presetId);
  return found ? [...found.gains] : new Array(EQ_BANDS.length).fill(0);
}

export function detectMatchingEqPreset(gains: number[]): EqPresetId {
  if (!Array.isArray(gains) || gains.length !== EQ_BANDS.length) return 'custom';
  for (const preset of EQ_PRESETS) {
    const matches = preset.gains.every((val, idx) => Math.abs(val - clampEqGain(gains[idx])) < 0.01);
    if (matches) return preset.id;
  }
  return 'custom';
}

export function normalizeEqSettings(raw: unknown): EqSettingsState {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const enabled = Boolean(obj.enabled);
  const rawGains = Array.isArray(obj.gains) ? obj.gains : null;
  let gains: number[];
  if (rawGains && rawGains.length === EQ_BANDS.length) {
    gains = rawGains.map((g) => clampEqGain(g));
  } else if (typeof obj.presetId === 'string' && obj.presetId !== 'custom') {
    gains = resolveEqPresetGains(obj.presetId);
  } else {
    gains = new Array(EQ_BANDS.length).fill(0);
  }
  const presetId = detectMatchingEqPreset(gains);
  return { enabled, presetId, gains };
}

export function computeEqHeadroomGain(gains: number[], enabled: boolean): number {
  if (!enabled || !Array.isArray(gains) || gains.length === 0) return 1;
  const maxBoostDb = Math.max(0, ...gains.map((g) => clampEqGain(g)));
  if (maxBoostDb <= 2) return 1;
  // Gentle attenuation to prevent clipping when boosting bass/bands heavily
  const cutDb = Math.min(5.5, (maxBoostDb - 2) * 0.45);
  return Number(Math.pow(10, -cutDb / 20).toFixed(4));
}

// =========================================================================
// v4.6 — EQUAL-POWER CROSSFADE LOGIC
// =========================================================================

export const CROSSFADE_MIN_SECONDS = 0;
export const CROSSFADE_MAX_SECONDS = 12;
export const CROSSFADE_DEFAULT_SECONDS = 3;

export function clampCrossfadeSeconds(seconds: unknown): number {
  const num = Number(seconds);
  if (!Number.isFinite(num)) return 0;
  return Math.max(CROSSFADE_MIN_SECONDS, Math.min(CROSSFADE_MAX_SECONDS, Math.round(num)));
}

export function computeEqualPowerCrossfadeGains(progress01: number): {
  outGain: number;
  inGain: number;
} {
  const t = Math.max(0, Math.min(1, Number.isFinite(progress01) ? progress01 : 0));
  const outGain = Math.cos(t * Math.PI * 0.5);
  const inGain = Math.sin(t * Math.PI * 0.5);
  return {
    outGain: Math.max(0, Math.min(1, outGain)),
    inGain: Math.max(0, Math.min(1, inGain))
  };
}

export function buildEqualPowerCrossfadeCurves(steps: number = 32): {
  outCurve: Float32Array;
  inCurve: Float32Array;
} {
  const count = Math.max(2, Math.min(256, Math.round(Number(steps) || 32)));
  const outCurve = new Float32Array(count);
  const inCurve = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const { outGain, inGain } = computeEqualPowerCrossfadeGains(t);
    outCurve[i] = outGain;
    inCurve[i] = inGain;
  }
  return { outCurve, inCurve };
}

export function shouldStartCrossfade(params: {
  isPlaying: boolean;
  isRepeat: boolean;
  isCrossfading: boolean;
  crossfadeSeconds: number;
  currentTime: number;
  duration: number;
  isDocumentHidden?: boolean;
}): boolean {
  const cfSec = clampCrossfadeSeconds(params.crossfadeSeconds);
  if (!params.isPlaying || params.isRepeat || params.isCrossfading || cfSec <= 0) {
    return false;
  }
  // Never initiate dual-deck crossfade when page/app is hidden in background:
  // mobile OS / WebView may reject play() on the secondary deck or freeze rAF.
  // Keeping single-deck playback in background ensures reliable ended -> nextTrack.
  if (params.isDocumentHidden) {
    return false;
  }
  const dur = Number(params.duration);
  const cur = Number(params.currentTime);
  if (!Number.isFinite(dur) || !Number.isFinite(cur) || dur <= 0 || cur < 0.5) {
    return false;
  }
  if (dur <= cfSec + 1.5) {
    return false;
  }
  const remaining = dur - cur;
  return remaining <= cfSec && remaining > 0.15;
}

export function shouldAutoAdvanceStalledTrack(params: {
  isPlaying: boolean;
  isTransitioningTrack: boolean;
  isCrossfading: boolean;
  ended: boolean;
  paused: boolean;
  currentTime: number;
  duration: number;
}): boolean {
  if (!params.isPlaying || params.isTransitioningTrack || params.isCrossfading) {
    return false;
  }
  if (params.ended) {
    return true;
  }
  const dur = Number(params.duration);
  const cur = Number(params.currentTime);
  if (params.paused && Number.isFinite(dur) && dur > 1 && Number.isFinite(cur) && cur >= dur - 0.25) {
    return true;
  }
  return false;
}

// =========================================================================
// v4.6 — NEW YEAR EVENT («НОВОГОДНИЙ ДРОП DARK MUSIC») LOGIC
// =========================================================================

export const BEAT_DROP_TARGET_SCORE = 250;

export interface NewYearQuestDefinition {
  id: 'listen_3' | 'like_1' | 'open_gift' | 'tune_sound' | 'try_ny_theme' | 'speed_mix' | 'minigame_win';
  title: string;
  description: string;
  target: number;
  points: number;
  actionType: 'play' | 'like' | 'gift' | 'settings' | 'theme' | 'speed' | 'minigame';
}

export const NEW_YEAR_EVENT_QUESTS: NewYearQuestDefinition[] = [
  {
    id: 'listen_3',
    title: 'Новогодний марафон',
    description: 'Включи 3 разных трека в Dark Music',
    target: 3,
    points: 25,
    actionType: 'play'
  },
  {
    id: 'like_1',
    title: 'Трек в праздничный топ',
    description: 'Поставь лайк любимому треку',
    target: 1,
    points: 15,
    actionType: 'like'
  },
  {
    id: 'open_gift',
    title: 'Снежный дроп-сюрприз',
    description: 'Открой «Новогодний трек-подарок»',
    target: 1,
    points: 20,
    actionType: 'gift'
  },
  {
    id: 'tune_sound',
    title: 'Студийный саунд',
    description: 'Включи эквалайзер или плавный переход в Настройках',
    target: 1,
    points: 20,
    actionType: 'settings'
  },
  {
    id: 'try_ny_theme',
    title: 'Зимняя атмосфера',
    description: 'Активируй Новогоднюю тему оформления',
    target: 1,
    points: 20,
    actionType: 'theme'
  },
  {
    id: 'speed_mix',
    title: 'Ночной ремикс (Slowed / Nightcore)',
    description: 'Измени скорость воспроизведения трека в плеере',
    target: 1,
    points: 20,
    actionType: 'speed'
  },
  {
    id: 'minigame_win',
    title: 'Бит-Дроп: Новогодний сет',
    description: `Набери ${BEAT_DROP_TARGET_SCORE}+ очков в мини-игре «Beat Drop»`,
    target: BEAT_DROP_TARGET_SCORE,
    points: 40,
    actionType: 'minigame'
  }
];

export interface NewYearEventProgressState {
  listenedTrackIds: string[];
  likedCount: number;
  giftsOpened: number;
  soundTuned: boolean;
  usedNewYearTheme: boolean;
  speedChanged: boolean;
  miniGameBestScore: number;
  miniGameWon: boolean;
  legendUnlocked: boolean;
  legendUnlockedAt?: number;
  lastGiftTrackId?: string;
}

export interface NewYearEventSummary {
  completedCount: number;
  totalQuests: number;
  points: number;
  maxPoints: number;
  percent: number;
  isLegendUnlocked: boolean;
  rankTitle: string;
  rankSubtitle: string;
  quests: Array<NewYearQuestDefinition & { current: number; completed: boolean }>;
}

export function computeNewYearEventProgress(state: Partial<NewYearEventProgressState>): NewYearEventSummary {
  const listened = Array.isArray(state.listenedTrackIds) ? Array.from(new Set(state.listenedTrackIds.filter(Boolean))).length : 0;
  const liked = Math.max(0, Number(state.likedCount) || 0);
  const gifts = Math.max(0, Number(state.giftsOpened) || 0);
  const soundTuned = Boolean(state.soundTuned);
  const usedNyTheme = Boolean(state.usedNewYearTheme);
  const speedChanged = Boolean(state.speedChanged);
  const bestScore = Math.max(0, Math.floor(Number(state.miniGameBestScore) || 0));
  const miniGameScore = state.miniGameWon ? Math.max(BEAT_DROP_TARGET_SCORE, bestScore) : Math.min(BEAT_DROP_TARGET_SCORE, bestScore);

  const progressMap: Record<NewYearQuestDefinition['id'], number> = {
    listen_3: Math.min(3, listened),
    like_1: Math.min(1, liked),
    open_gift: Math.min(1, gifts),
    tune_sound: soundTuned ? 1 : 0,
    try_ny_theme: usedNyTheme ? 1 : 0,
    speed_mix: speedChanged ? 1 : 0,
    minigame_win: miniGameScore
  };

  let completedCount = 0;
  let points = 0;
  let maxPoints = 0;

  const quests = NEW_YEAR_EVENT_QUESTS.map((q) => {
    const current = progressMap[q.id] || 0;
    const completed = current >= q.target;
    maxPoints += q.points;
    if (completed) {
      completedCount += 1;
      points += q.points;
    }
    return { ...q, current, completed };
  });

  const isLegendUnlocked = Boolean(state.legendUnlocked) || completedCount >= NEW_YEAR_EVENT_QUESTS.length;
  const percent = isLegendUnlocked ? 100 : (maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 0);

  let rankTitle = 'Гость вечера';
  let rankSubtitle = 'Выполняй задания и сыграй в Beat Drop, чтобы открыть статус и тему Легенды';
  if (isLegendUnlocked) {
    rankTitle = 'Легенда Dark Music';
    rankSubtitle = 'Все испытания пройдены! Значок и эксклюзивная тема «Легенда» сохранены навсегда.';
  } else if (completedCount >= 5) {
    rankTitle = 'Хедлайнер Новогодней ночи';
    rankSubtitle = 'Почти у цели — ещё чуть-чуть до значка и эксклюзивной темы Легенды!';
  } else if (completedCount >= 3) {
    rankTitle = 'Резидент Новогодней ночи';
    rankSubtitle = 'Отличный темп! Загляни в мини-игру «Beat Drop» и настрой скорость трека.';
  } else if (completedCount >= 1) {
    rankTitle = 'Зимний битмейкер';
    rankSubtitle = 'Хороший старт! Продолжай собирать снежинки.';
  }

  return {
    completedCount,
    totalQuests: NEW_YEAR_EVENT_QUESTS.length,
    points,
    maxPoints,
    percent,
    isLegendUnlocked,
    rankTitle,
    rankSubtitle,
    quests
  };
}

// =========================================================================
// v4.6 — PLAYBACK SPEED, HAPTICS, PERMANENT LEGEND VAULT & BEAT DROP GAME
// =========================================================================

export const PLAYBACK_SPEED_PRESETS = [0.5, 0.75, 0.85, 1, 1.15, 1.25, 1.5, 1.75, 2] as const;

export function clampPlaybackSpeed(rate: unknown): number {
  const num = Number(rate);
  if (!Number.isFinite(num)) return 1;
  const clamped = Math.max(0.5, Math.min(2, num));
  return Math.round(clamped * 20) / 20;
}

export function formatPlaybackSpeedLabel(rate: unknown): string {
  const clean = clampPlaybackSpeed(rate);
  const str = Number.isInteger(clean) ? String(clean) : String(Number(clean.toFixed(2)));
  return `${str}x`;
}

export type HapticFeedbackKind = 'light' | 'medium' | 'heavy' | 'success' | 'error';

export function resolveHapticPattern(
  kind: HapticFeedbackKind,
  enabled: boolean,
  isDesktop = false
): number | number[] | null {
  if (!enabled || isDesktop) return null;
  switch (kind) {
    case 'light':
      return 22;
    case 'medium':
      return 36;
    case 'heavy':
      return 55;
    case 'success':
      return [22, 42, 34];
    case 'error':
      return [38, 36, 38, 36, 38];
    default:
      return 22;
  }
}

export interface AppIconOption {
  id: AppThemeId;
  label: string;
  shortLabel: string;
  filePath: string;
  exclusive?: boolean;
}

export const APP_ICON_OPTIONS: AppIconOption[] = [
  { id: 'dark', label: 'Тёмная классика', shortLabel: 'Тёмная', filePath: 'icons/icon-dark.png' },
  { id: 'ps5', label: 'Неон стекло', shortLabel: 'Неон', filePath: 'icons/icon-ps5.png' },
  { id: 'gta6', label: 'Vice City закат', shortLabel: 'GTA VI', filePath: 'icons/icon-gta6.png' },
  { id: 'mono', label: 'Чёрно-белый контур', shortLabel: 'Контур', filePath: 'icons/icon-mono.png' },
  { id: 'newyear', label: 'Новогодняя', shortLabel: 'Новый год', filePath: 'icons/icon-newyear.png' },
  { id: 'light', label: 'Светлая', shortLabel: 'Светлая', filePath: 'icons/icon-light.png' },
  { id: 'legend', label: 'Легенда Dark Music', shortLabel: 'Легенда', filePath: 'icons/icon-legend.png', exclusive: true }
];

export function resolveEffectiveAppIcon(params: {
  iconPreference?: string | null;
  activeTheme?: string | null;
  legendUnlocked?: boolean;
}): AppThemeId {
  const validIds: AppThemeId[] = ['dark', 'ps5', 'gta6', 'mono', 'newyear', 'light', 'legend'];
  const unlocked = Boolean(params.legendUnlocked);
  const pref = String(params.iconPreference || 'auto').trim().toLowerCase();
  const theme = String(params.activeTheme || 'dark').trim().toLowerCase();
  const candidate = pref && pref !== 'auto' && validIds.includes(pref as AppThemeId) ? pref : theme;
  if (!validIds.includes(candidate as AppThemeId)) return 'dark';
  if (candidate === 'legend' && !unlocked) return 'dark';
  return candidate as AppThemeId;
}

export interface PermanentLegendVault {
  legendUnlocked: boolean;
  legendUnlockedAt: number;
  selectedTheme?: string;
  listenedTrackIds: string[];
  likedCount: number;
  giftsOpened: number;
  soundTuned: boolean;
  usedNewYearTheme: boolean;
  speedChanged: boolean;
  miniGameBestScore: number;
  miniGameWon: boolean;
  lastGiftTrackId: string;
  recentGiftIds: string[];
}

export function mergePermanentLegendVault(
  a?: Partial<PermanentLegendVault> | null,
  b?: Partial<PermanentLegendVault> | null
): PermanentLegendVault {
  const left = a && typeof a === 'object' ? a : {};
  const right = b && typeof b === 'object' ? b : {};
  const listened = Array.from(
    new Set([
      ...(Array.isArray(left.listenedTrackIds) ? left.listenedTrackIds : []),
      ...(Array.isArray(right.listenedTrackIds) ? right.listenedTrackIds : [])
    ].filter((x): x is string => typeof x === 'string' && x.length > 0))
  );
  const recentGifts = Array.from(
    new Set([
      ...(Array.isArray(left.recentGiftIds) ? left.recentGiftIds : []),
      ...(Array.isArray(right.recentGiftIds) ? right.recentGiftIds : [])
    ].filter((x): x is string => typeof x === 'string' && x.length > 0))
  ).slice(-8);

  const miniGameBestScore = Math.max(
    0,
    Math.floor(Number(left.miniGameBestScore) || 0),
    Math.floor(Number(right.miniGameBestScore) || 0)
  );
  const miniGameWon = Boolean(left.miniGameWon || right.miniGameWon || miniGameBestScore >= BEAT_DROP_TARGET_SCORE);
  const likedCount = Math.max(0, Math.floor(Number(left.likedCount) || 0), Math.floor(Number(right.likedCount) || 0));
  const giftsOpened = Math.max(0, Math.floor(Number(left.giftsOpened) || 0), Math.floor(Number(right.giftsOpened) || 0));
  const soundTuned = Boolean(left.soundTuned || right.soundTuned);
  const usedNewYearTheme = Boolean(left.usedNewYearTheme || right.usedNewYearTheme);
  const speedChanged = Boolean(left.speedChanged || right.speedChanged);

  const summary = computeNewYearEventProgress({
    listenedTrackIds: listened,
    likedCount,
    giftsOpened,
    soundTuned,
    usedNewYearTheme,
    speedChanged,
    miniGameBestScore,
    miniGameWon,
    legendUnlocked: Boolean(left.legendUnlocked || right.legendUnlocked)
  });

  const unlockedAtCandidates = [Number(left.legendUnlockedAt) || 0, Number(right.legendUnlockedAt) || 0].filter((n) => n > 0);
  const legendUnlockedAt = summary.isLegendUnlocked
    ? (unlockedAtCandidates.length > 0 ? Math.min(...unlockedAtCandidates) : Date.now())
    : 0;

  const pickTheme = (t: unknown): string => {
    const clean = String(t || '').trim().toLowerCase();
    return isThemeAllowedForUser(clean, summary.isLegendUnlocked) ? clean : '';
  };
  const rightTheme = pickTheme(right.selectedTheme);
  const leftTheme = pickTheme(left.selectedTheme);
  const selectedTheme = rightTheme || leftTheme || (summary.isLegendUnlocked && (right.selectedTheme === 'legend' || left.selectedTheme === 'legend') ? 'legend' : '');

  return {
    legendUnlocked: summary.isLegendUnlocked,
    legendUnlockedAt,
    selectedTheme,
    listenedTrackIds: listened,
    likedCount,
    giftsOpened,
    soundTuned,
    usedNewYearTheme,
    speedChanged,
    miniGameBestScore,
    miniGameWon,
    lastGiftTrackId: String(right.lastGiftTrackId || left.lastGiftTrackId || ''),
    recentGiftIds: recentGifts
  };
}

// Deterministic salted signature for portable uninstall-proof Legend Pass codes & backup files
function computeLegendVaultMac(coreString: string): string {
  const saltA = 'DM_LGD_V47_PERMANENT_CROWN_91A7';
  const saltB = 'DARK_MUSIC_EXCLUSIVE_THEME_SIG_5E3C';
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const input = `${saltA}|${coreString}|${saltB}`;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ((ch + i * 31) & 0xffff);
    h2 = Math.imul(h2 ^ (h2 >>> 13), 0x85ebca6b) >>> 0;
  }
  for (let r = 0; r < 16; r++) {
    h1 = Math.imul(h1 ^ (h2 >>> 7) ^ (r * 0x45d9f3b), 0x27d4eb2d) >>> 0;
    h2 = Math.imul(h2 ^ (h1 >>> 11) ^ (r * 0x165667b1), 0x1b873593) >>> 0;
  }
  const part1 = h1.toString(36).toUpperCase().padStart(7, '0').slice(-6);
  const part2 = h2.toString(36).toUpperCase().padStart(7, '0').slice(-6);
  return `${part1}${part2}`;
}

export function generateLegendBackupCode(vault: Partial<PermanentLegendVault>): string {
  if (!vault || !vault.legendUnlocked) return '';
  const tsSec = Math.max(1700000000, Math.floor((Number(vault.legendUnlockedAt) || Date.now()) / 1000));
  const best = Math.max(BEAT_DROP_TARGET_SCORE, Math.min(99999, Math.floor(Number(vault.miniGameBestScore) || BEAT_DROP_TARGET_SCORE)));
  const tsPart = tsSec.toString(36).toUpperCase().padStart(6, '0').slice(-6);
  const scorePart = best.toString(36).toUpperCase().padStart(4, '0').slice(-4);
  const core = `V1-${tsPart}-${scorePart}`;
  const sig = computeLegendVaultMac(core);
  return `DM-LEGEND-${tsPart}-${scorePart}-${sig.slice(0, 6)}-${sig.slice(6, 12)}`;
}

export function verifyLegendBackupCode(rawCode: string): {
  valid: boolean;
  unlockedAt?: number;
  miniGameBestScore?: number;
} {
  const normalized = String(rawCode || '').trim().toUpperCase().replace(/\s+/g, '');
  const match = /^DM-LEGEND-([0-9A-Z]{6})-([0-9A-Z]{4})-([0-9A-Z]{6})-([0-9A-Z]{6})$/.exec(normalized);
  if (!match) return { valid: false };
  const [, tsPart, scorePart, sigA, sigB] = match;
  const core = `V1-${tsPart}-${scorePart}`;
  const expected = computeLegendVaultMac(core);
  if (`${sigA}${sigB}` !== expected) return { valid: false };
  const tsSec = parseInt(tsPart, 36);
  const best = parseInt(scorePart, 36);
  if (!Number.isFinite(tsSec) || tsSec < 1700000000 || !Number.isFinite(best) || best < BEAT_DROP_TARGET_SCORE) {
    return { valid: false };
  }
  return {
    valid: true,
    unlockedAt: tsSec * 1000,
    miniGameBestScore: best
  };
}

export interface SignedLegendBackupFile {
  format: 'dark-music-legend-backup-v1';
  app: 'Dark Music';
  savedAt: number;
  selectedTheme: string;
  legendCode: string;
  legendProfile: PermanentLegendVault;
  signature: string;
}

export function buildSignedLegendBackupPayload(
  vault: Partial<PermanentLegendVault>,
  selectedTheme: string = 'legend'
): SignedLegendBackupFile | null {
  const merged = mergePermanentLegendVault(vault, {});
  if (!merged.legendUnlocked) return null;
  const legendCode = generateLegendBackupCode(merged);
  const cleanTheme = isThemeAllowedForUser(selectedTheme, true) ? selectedTheme : 'legend';
  const savedAt = Date.now();
  const payloadCore = `${legendCode}|${cleanTheme}|${merged.legendUnlockedAt}|${merged.miniGameBestScore}`;
  return {
    format: 'dark-music-legend-backup-v1',
    app: 'Dark Music',
    savedAt,
    selectedTheme: cleanTheme,
    legendCode,
    legendProfile: { ...merged, selectedTheme: cleanTheme },
    signature: computeLegendVaultMac(payloadCore)
  };
}

export function verifySignedLegendBackupPayload(raw: unknown): {
  valid: boolean;
  vault?: PermanentLegendVault;
  selectedTheme?: string;
} {
  if (!raw || typeof raw !== 'object') return { valid: false };
  const obj = raw as Record<string, unknown>;
  const code = typeof obj.legendCode === 'string' ? obj.legendCode : '';
  const codeCheck = verifyLegendBackupCode(code);
  if (!codeCheck.valid) return { valid: false };

  const profileObj = (obj.legendProfile && typeof obj.legendProfile === 'object')
    ? (obj.legendProfile as Partial<PermanentLegendVault>)
    : {};
  const cleanTheme = typeof obj.selectedTheme === 'string' && isThemeAllowedForUser(obj.selectedTheme, true)
    ? obj.selectedTheme
    : 'legend';

  if (typeof obj.signature === 'string' && obj.signature.length > 0) {
    const unlockedAt = Number(profileObj.legendUnlockedAt) || codeCheck.unlockedAt || 0;
    const best = Math.max(BEAT_DROP_TARGET_SCORE, Math.floor(Number(profileObj.miniGameBestScore) || codeCheck.miniGameBestScore || BEAT_DROP_TARGET_SCORE));
    const expectedSig = computeLegendVaultMac(`${code.trim().toUpperCase()}|${cleanTheme}|${unlockedAt}|${best}`);
    if (obj.signature.trim().toUpperCase() !== expectedSig) {
      return { valid: false };
    }
  }

  const restored = mergePermanentLegendVault(profileObj, {
    legendUnlocked: true,
    legendUnlockedAt: codeCheck.unlockedAt,
    miniGameBestScore: codeCheck.miniGameBestScore,
    miniGameWon: true,
    soundTuned: true,
    usedNewYearTheme: true,
    speedChanged: true,
    giftsOpened: Math.max(1, Number(profileObj.giftsOpened) || 1),
    likedCount: Math.max(1, Number(profileObj.likedCount) || 1),
    listenedTrackIds: Array.isArray(profileObj.listenedTrackIds) && profileObj.listenedTrackIds.length >= 3
      ? profileObj.listenedTrackIds
      : ['legend_restored_1', 'legend_restored_2', 'legend_restored_3'],
    selectedTheme: cleanTheme
  });
  return { valid: true, vault: restored, selectedTheme: cleanTheme };
}

export interface BeatDropHitResult {
  grade: 'perfect' | 'good' | 'miss';
  pointsAwarded: number;
  nextCombo: number;
  multiplier: number;
}

export function evaluateBeatDropHit(params: {
  distancePx: number;
  isGolden: boolean;
  currentCombo: number;
}): BeatDropHitResult {
  const dist = Math.abs(Number(params.distancePx));
  const combo = Math.max(0, Math.floor(Number(params.currentCombo) || 0));
  if (!Number.isFinite(dist) || dist > 56) {
    return { grade: 'miss', pointsAwarded: 0, nextCombo: 0, multiplier: 1 };
  }
  const nextCombo = combo + 1;
  const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 5));
  if (dist <= 26) {
    const base = params.isGolden ? 55 : 30;
    return { grade: 'perfect', pointsAwarded: base * multiplier, nextCombo, multiplier };
  }
  const base = params.isGolden ? 35 : 15;
  return { grade: 'good', pointsAwarded: base * multiplier, nextCombo, multiplier };
}

export function pickSurpriseEventTrack<T extends { id: string }>(
  tracks: T[],
  recentIds: string[] = [],
  rng: () => number = Math.random
): T | null {
  if (!Array.isArray(tracks) || tracks.length === 0) return null;
  if (tracks.length === 1) return tracks[0];
  const recentSet = new Set(recentIds.filter(Boolean));
  const freshPool = tracks.filter((t) => !recentSet.has(t.id));
  const pool = freshPool.length > 0 ? freshPool : tracks;
  const idx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * pool.length);
  return pool[idx] || pool[0];
}

export function computeNewYearCountdown(nowMs: number): {
  targetYear: number;
  isNewYearWeek: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label: string;
} {
  const now = new Date(Number.isFinite(nowMs) ? nowMs : Date.now());
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan
  const day = now.getDate();

  if (month === 0 && day <= 7) {
    return {
      targetYear: year,
      isNewYearWeek: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      label: `С Новым ${year} годом! Ивент активен`
    };
  }

  const targetYear = year + 1;
  const targetMs = new Date(targetYear, 0, 1, 0, 0, 0, 0).getTime();
  const diffSec = Math.max(0, Math.floor((targetMs - now.getTime()) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return {
    targetYear,
    isNewYearWeek: false,
    days,
    hours,
    minutes,
    seconds,
    label: `До ${targetYear}: ${days}д ${pad2(hours)}ч ${pad2(minutes)}м`
  };
}

