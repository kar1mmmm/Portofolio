import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { motion } from 'motion/react';
import SectionHeader from '../layout/SectionHeader';
import { handleTablistKeyDown } from '../../lib/tablistKeyboard';
import { SPRING_PILL } from '../motion/MotionPrimitives';

const EMOJI_CODEPOINTS = {
  A: 0x1f411,
  B: 0x1f43b,
  C: 0x1f335,
  D: 0x1f48e,
  E: 0x26a1,
  F: 0x1f98a,
  G: 0x1f3b8,
  H: 0x1f681,
  I: 0x1f366,
  J: 0x1f579,
  K: 0x1f511,
  L: 0x1f34b,
  M: 0x1f319,
  N: 0x1f3b5,
  O: 0x1f419,
  P: 0x1fa90,
  Q: 0x1f451,
  R: 0x1f680,
  S: 0x2b50,
  T: 0x1f996,
  U: 0x1f984,
  V: 0x1f30b,
  W: 0x1f30a,
  X: 0x274c,
  Y: 0x1f9f6,
  Z: 0x1f993,
  ' ': 0x1f30c,
};

const CHAR_TO_EMOJI = Object.fromEntries(
  Object.entries(EMOJI_CODEPOINTS).map(([key, cp]) => [key, String.fromCodePoint(cp)])
);

const EMOJI_TO_CHAR = Object.fromEntries(
  Object.entries(EMOJI_CODEPOINTS).map(([key, cp]) => [String.fromCodePoint(cp), key])
);

const MODES = [
  { key: 'rsa', label: 'RSA Modular (C = M^7 mod 26)' },
  { key: 'emoji', label: 'Emoji Cipher (2-Arah)' },
];

const SAMPLE_TEXTS = ['Informatika Unand', 'CoralLink Sabang', 'Halo Unand 2026!'];

function computeRsa(text) {
  const normalized = String(text || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 28);

  const steps = Array.from(normalized).map((ch) => {
    const m = ch.charCodeAt(0) - 65;
    const c = Number((BigInt(m) ** 7n) % 26n);
    const out = String.fromCharCode(c + 65);
    return { plain: ch, m, c, cipher: out };
  });

  return {
    output: steps.map((s) => s.cipher).join(''),
    steps,
  };
}

function computeEmojiCipher(text) {
  const tokens = Array.from(String(text || '').slice(0, 40)).filter((ch) => ch !== '\uFE0F');
  const isDecoding = tokens.some((ch) => Boolean(EMOJI_TO_CHAR[ch]));

  if (isDecoding) {
    const output = tokens
      .map((ch) => (EMOJI_TO_CHAR[ch] !== undefined ? EMOJI_TO_CHAR[ch] : ch))
      .join('');
    return { direction: 'decode', output };
  }

  const output = tokens
    .map((ch) => {
      const upper = ch.toUpperCase();
      return CHAR_TO_EMOJI[upper] !== undefined ? CHAR_TO_EMOJI[upper] : ch;
    })
    .join('');

  return { direction: 'encode', output };
}

export default function LiveCipherWorkbench() {
  const [mode, setMode] = useState('rsa');
  const [text, setText] = useState('Informatika Unand');
  const [copied, setCopied] = useState(false);
  const tabRefs = useRef([]);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const rsaResult = useMemo(() => computeRsa(text), [text]);
  const emojiResult = useMemo(() => computeEmojiCipher(text), [text]);

  const activeOutput = mode === 'rsa' ? rsaResult.output : emojiResult.output;
  const activeRepoUrl =
    mode === 'rsa'
      ? 'https://github.com/kar1mmmm/Simple-RSA-Encryption'
      : 'https://github.com/kar1mmmm/Emoji-Cipher';

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setCopied(false);
    if (nextMode === 'rsa') {
      const hasEmoji = Array.from(text).some((ch) => Boolean(EMOJI_TO_CHAR[ch]));
      if (hasEmoji) {
        setText('Informatika Unand');
      }
    }
  };

  const handleSwapRoundTrip = () => {
    if (!activeOutput) return;
    setText(activeOutput);
    setCopied(false);
  };

  const handleCopyOutput = async () => {
    if (!activeOutput) return;
    try {
      await navigator.clipboard.writeText(activeOutput);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="fp-section" aria-labelledby="workbench-heading">
      <Container>
        <SectionHeader
          eyebrow="Eksperimen Langsung"
          title="Uji logika kriptografi dari repositori"
          headingId="workbench-heading"
          layout="rail"
          lead="Ketik teks singkat untuk menjalankan transformasi langsung dari kode Simple-RSA-Encryption dan Emoji-Cipher tanpa meninggalkan halaman."
        />

        <div className="fp-workbench-shell">
          <div className="fp-stage-rail mb-4" role="tablist" aria-label="Pilih mode sandi langsung">
            {MODES.map((item, idx) => {
              const isActive = mode === item.key;
              return (
                <button
                  key={item.key}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  className={`fp-stage-btn${isActive ? ' is-active' : ''}`}
                  onClick={() => handleModeChange(item.key)}
                  onKeyDown={(e) =>
                    handleTablistKeyDown(e, {
                      index: idx,
                      count: MODES.length,
                      buttonRefs: tabRefs,
                      onSelect: (nextIdx) => handleModeChange(MODES[nextIdx].key),
                    })
                  }
                >
                  {isActive ? (
                    <motion.span
                      layoutId="cipher-mode-pill"
                      className="fp-stage-pill"
                      transition={SPRING_PILL}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <Row className="gy-4 gx-lg-5 align-items-start pt-2">
            <Col lg={5}>
              <Form.Group controlId="cipher-workbench-input" className="mb-3">
                <Form.Label className="small fw-semibold mb-2">
                  {mode === 'rsa'
                    ? 'Teks masukan (disaring A–Z otomatis)'
                    : 'Teks masukan atau emoji sandi'}
                </Form.Label>
                <Form.Control
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={40}
                  placeholder={
                    mode === 'rsa'
                      ? 'Ketik kata huruf A-Z...'
                      : 'Ketik pesan atau tempel emoji...'
                  }
                  className="fp-workbench-input"
                />
              </Form.Group>

              <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
                <span className="small fp-text-muted me-1">Contoh cepat:</span>
                {SAMPLE_TEXTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    className={`fp-preset-chip${text === sample ? ' is-active' : ''}`}
                    onClick={() => setText(sample)}
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <Button
                  type="button"
                  variant="outline-secondary"
                  size="sm"
                  disabled={!activeOutput}
                  onClick={handleSwapRoundTrip}
                >
                  <i className="bi bi-arrow-left-right" aria-hidden="true" />
                  <span>Uji Balik Hasil ke Input</span>
                </Button>

                <Button
                  type="button"
                  variant="outline-secondary"
                  size="sm"
                  disabled={!activeOutput}
                  onClick={handleCopyOutput}
                >
                  <i className={`bi ${copied ? 'bi-check2' : 'bi-clipboard'}`} aria-hidden="true" />
                  <span>{copied ? 'Tersalin' : 'Salin Hasil'}</span>
                </Button>
              </div>
            </Col>

            <Col lg={7}>
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                <span className="small fw-semibold">
                  {mode === 'rsa'
                    ? 'Hasil transformasi C = M^7 mod 26'
                    : emojiResult.direction === 'decode'
                      ? 'Hasil dekripsi emoji ke teks'
                      : 'Hasil enkripsi teks ke emoji'}
                </span>
                <a
                  href={activeRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fp-arrow-link small fw-semibold text-decoration-none"
                >
                  <i className="bi bi-github" aria-hidden="true" />
                  <span>Lihat kode asli</span>
                  <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </a>
              </div>

              <div className="fp-workbench-output mb-3" aria-live="polite">
                {activeOutput || (
                  <span className="small fp-text-muted fw-normal">
                    Masukkan minimal 1 huruf untuk melihat keluaran langsung.
                  </span>
                )}
              </div>

              {mode === 'rsa' && rsaResult.steps.length > 0 ? (
                <div className="fp-cipher-trace" aria-label="Jejak pemetaan karakter RSA">
                  {rsaResult.steps.slice(0, 10).map((step, idx) => (
                    <div key={`${step.plain}-${idx}`} className="fp-cipher-step">
                      <span className="fp-mono small fw-semibold">
                        {step.plain} ({step.m})
                      </span>
                      <span className="fp-mono fp-text-muted small">→</span>
                      <span className="fp-mono small fp-accent-text fw-semibold">
                        {step.cipher} ({step.c})
                      </span>
                    </div>
                  ))}
                </div>
              ) : mode === 'emoji' ? (
                <p className="small fp-text-muted mb-0">
                  Klik &ldquo;Uji Balik Hasil ke Input&rdquo; untuk memasukkan deretan sandi kembali
                  ke kolom kiri dan memverifikasi dekripsi dua arah.
                </p>
              ) : null}
            </Col>
          </Row>
        </div>
      </Container>
    </section>
  );
}
