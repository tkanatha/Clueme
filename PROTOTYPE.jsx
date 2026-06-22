import React, { useState, useEffect, useRef } from 'react';
import {
  ScanLine, Search, MessageCircle, ChevronRight, ChevronLeft, AlertTriangle,
  TrendingUp, Activity, Inbox, BarChart3, ShieldCheck, Sparkles,
  ArrowRight, Check, Zap, Eye, Radio, ArrowUpRight, Hash, Clock,
  Filter, Download, Bell, Settings, Menu, X, Send, ChevronDown,
  CircleDot, ArrowDown, Flame, BookOpen, Users, Building2
} from 'lucide-react';

// ============================================================
// CoreRegistry — Interactive Prototype
// Single-file React artifact. Mobile-first responsive web + dashboard.
// ============================================================

// ---------- Seeded data (small-appliance beachhead) ----------
const BRANDS = {
  halden: { name: 'Halden Home', tagline: 'Considered home appliances', claimed: true, color: '#1A1612' },
  brava: { name: 'Brava', tagline: 'Everyday kitchen', claimed: true, color: '#1A1612' },
  lumi: { name: 'Lumi', tagline: 'For the smallest household', claimed: true, color: '#1A1612' },
  ferra: { name: 'Ferra', tagline: 'Caffè, considered', claimed: true, color: '#1A1612' },
  norske: { name: 'Norske', tagline: '—', claimed: false, color: '#8B847A' },
};

const PRODUCTS = [
  { id: 'hx7', brand: 'halden', name: 'HX-7 Stand Mixer', model: 'HX-7 / 2024 EU', emoji: '🥣' },
  { id: 'crisp', brand: 'brava', name: 'Crisp Air Fryer 5.5L', model: 'AF-55 / v2.1', emoji: '🍟' },
  { id: 'bwp', brand: 'lumi', name: 'Bottle Warmer Pro', model: 'BWP-01 / 2024', emoji: '🍼' },
  { id: 'macinato', brand: 'ferra', name: 'Macinato Grinder', model: 'MC-2 / 2023', emoji: '☕' },
  { id: 'termo', brand: 'norske', name: 'Termo Kettle 1.7L', model: 'TK-17 / unclear', emoji: '🫖' },
];

// Pre-seeded "silent questions" that exist before user interacts
const SEED_SIGNALS = [
  { id: 's1', product: 'hx7', q: 'Mixer wobbles on speed 4 with full bowl', count: 47, trend: '+12%', tag: 'usage', time: '2m', resolved: 71 },
  { id: 's2', product: 'bwp', q: 'Can I sterilize newborn bottles at the same temp as 6mo+?', count: 31, trend: '+8%', tag: 'safety', time: '4m', resolved: 88 },
  { id: 's3', product: 'crisp', q: 'Air fryer beeps 3 times during preheat — is that normal?', count: 22, trend: '+240%', tag: 'defect-signal', time: '6m', resolved: 34 },
  { id: 's4', product: 'macinato', q: 'Coffee grounds too fine on setting 6 — should I recalibrate?', count: 18, trend: '+4%', tag: 'usage', time: '11m', resolved: 92 },
  { id: 's5', product: 'hx7', q: 'Grinding noise when bowl is full of dough', count: 15, trend: '+180%', tag: 'defect-signal', time: '14m', resolved: 22 },
  { id: 's6', product: 'crisp', q: 'Does the basket go in the dishwasher?', count: 12, trend: '+2%', tag: 'usage', time: '18m', resolved: 96 },
  { id: 's7', product: 'bwp', q: 'Temperature reads higher than display in the southeast US', count: 9, trend: '+320%', tag: 'defect-signal', time: '22m', resolved: 18 },
  { id: 's8', product: 'macinato', q: 'How long should I expect burrs to last?', count: 7, trend: '+1%', tag: 'lifecycle', time: '34m', resolved: 84 },
];

const TAG_STYLES = {
  'defect-signal': { bg: '#FCEDE5', fg: '#9C3614', dot: '#C8451B', label: 'Defect signal' },
  'safety':        { bg: '#F1EBE0', fg: '#6B5526', dot: '#A87C3D', label: 'Safety' },
  'usage':         { bg: '#EBEEE8', fg: '#3D5A3D', dot: '#3D5A3D', label: 'Usage' },
  'lifecycle':     { bg: '#E9E6E0', fg: '#5C554B', dot: '#8B847A', label: 'Lifecycle' },
};

// ---------- Shared atoms ----------
const Tag = ({ kind }) => {
  const s = TAG_STYLES[kind];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wide uppercase"
      style={{ background: s.bg, color: s.fg }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
};

const SectionLabel = ({ children }) => (
  <div className="text-[11px] font-mono uppercase tracking-[0.15em] text-stone-500 mb-3">
    {children}
  </div>
);

// ============================================================
// Top hero / pitch
// ============================================================
const Hero = ({ onSeeDemo }) => (
  <section className="relative overflow-hidden">
    <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
         style={{ backgroundImage: 'radial-gradient(#1A1612 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
    <div className="relative max-w-6xl mx-auto px-6 pt-14 pb-12 md:pt-24 md:pb-20">
      <div className="flex items-center gap-2 mb-8">
        <div className="w-7 h-7 rounded-sm flex items-center justify-center" style={{ background: '#1A1612' }}>
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#C8451B' }} />
        </div>
        <div className="font-mono text-[12px] tracking-[0.2em] uppercase" style={{ color: '#1A1612' }}>
          CoreRegistry
        </div>
        <div className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider"
             style={{ background: '#F1EBE0', color: '#6B5526' }}>
          Prototype · v0.1
        </div>
      </div>

      <h1 className="font-serif text-[40px] md:text-[68px] leading-[1.02] tracking-[-0.02em] mb-6 max-w-4xl"
          style={{ color: '#1A1612', fontFamily: '"Instrument Serif", serif' }}>
        Your customers are <em className="italic" style={{ color: '#C8451B' }}>silently asking</em> real questions about your product every day.
        <br />
        You don't hear any of them.
      </h1>

      <p className="text-lg md:text-xl max-w-2xl leading-relaxed mb-10" style={{ color: '#4A4239' }}>
        CoreRegistry is the grounded source of truth for every physical product —
        a portal your customers reach for first, and a signal feed that finally tells you
        what they're struggling with before it ends up on Reddit.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={onSeeDemo}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{ background: '#1A1612', color: '#F4EFE6' }}
        >
          See the live demo
          <ArrowDown size={16} />
        </button>
        <div className="inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-mono"
             style={{ background: '#F1EBE0', color: '#6B5526' }}>
          <CircleDot size={12} className="animate-pulse" style={{ color: '#C8451B' }} />
          Tap questions on the phone — watch them land in the dashboard
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-px mt-16 rounded-lg overflow-hidden" style={{ background: '#1A1612' }}>
        {[
          { k: '$95B', v: 'post-purchase friction crisis' },
          { k: '80%', v: 'of paper manuals are lost in week one' },
          { k: '40%', v: 'of "won\'t work" returns are usage, not defect' },
          { k: '0', v: 'visibility brands have today' },
        ].map((stat) => (
          <div key={stat.k} className="p-5 md:p-6" style={{ background: '#F4EFE6' }}>
            <div className="font-serif text-3xl md:text-4xl mb-1" style={{ fontFamily: '"Instrument Serif", serif' }}>{stat.k}</div>
            <div className="text-xs uppercase tracking-wider" style={{ color: '#8B847A' }}>{stat.v}</div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ============================================================
// Phone Frame — consumer mobile view
// ============================================================
const PhoneFrame = ({ children, onReset, screenLabel }) => (
  <div className="flex flex-col items-center">
    <div className="font-mono text-[11px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2" style={{ color: '#8B847A' }}>
      <Eye size={12} /> What your customer sees · {screenLabel}
    </div>
    <div className="relative" style={{ width: 320 }}>
      {/* Phone bezel */}
      <div className="rounded-[44px] p-2.5 shadow-2xl" style={{ background: '#1A1612' }}>
        <div className="rounded-[36px] overflow-hidden relative" style={{ background: '#F4EFE6', height: 640 }}>
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 rounded-b-2xl z-20" style={{ background: '#1A1612' }} />
          {/* Status bar */}
          <div className="flex justify-between items-center px-7 pt-3 pb-2 text-[11px] font-medium relative z-10" style={{ color: '#1A1612' }}>
            <span className="font-mono">9:41</span>
            <div className="flex items-center gap-1">
              <div className="flex gap-0.5">
                {[1,2,3,4].map(i => <div key={i} className="w-0.5 h-2 rounded-sm" style={{ background: '#1A1612' }} />)}
              </div>
              <div className="w-6 h-2.5 rounded-sm border ml-1" style={{ borderColor: '#1A1612' }}>
                <div className="w-4 h-full rounded-sm" style={{ background: '#1A1612' }} />
              </div>
            </div>
          </div>
          {/* Content */}
          <div className="h-[calc(100%-40px)] overflow-y-auto px-4 pb-4">
            {children}
          </div>
        </div>
      </div>
      {onReset && (
        <button
          onClick={onReset}
          className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-xs font-mono uppercase tracking-wider hover:underline"
          style={{ color: '#8B847A' }}
        >
          ← Restart demo
        </button>
      )}
    </div>
  </div>
);

// ---------- Consumer screens ----------
const ScanScreen = ({ onScan }) => (
  <div className="pt-3">
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="font-serif text-2xl leading-tight" style={{ fontFamily: '"Instrument Serif", serif' }}>Hello.</div>
        <div className="text-xs mt-1" style={{ color: '#8B847A' }}>Scan to get help with anything you own.</div>
      </div>
      <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: '#F1EBE0' }}>
        <Hash size={14} style={{ color: '#6B5526' }} />
      </div>
    </div>

    {/* Scanner viewfinder */}
    <div className="relative rounded-2xl overflow-hidden mb-4" style={{ background: '#1A1612', height: 260 }}>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-44 h-44">
          {/* Corner brackets */}
          {['top-0 left-0 border-t-2 border-l-2', 'top-0 right-0 border-t-2 border-r-2',
            'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map(c => (
            <div key={c} className={`absolute w-8 h-8 ${c}`} style={{ borderColor: '#C8451B' }} />
          ))}
          {/* Scan line */}
          <div className="absolute inset-x-2 h-0.5 animate-scan" style={{ background: '#C8451B', boxShadow: '0 0 12px #C8451B' }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <ScanLine size={28} style={{ color: '#F4EFE6' }} />
          </div>
        </div>
      </div>
      <div className="absolute bottom-3 left-0 right-0 text-center text-xs font-mono" style={{ color: '#F4EFE6', opacity: 0.6 }}>
        Aim at the QR or barcode
      </div>
    </div>

    <SectionLabel>Or pick from your registry</SectionLabel>
    <div className="space-y-2">
      {PRODUCTS.slice(0, 4).map(p => (
        <button key={p.id} onClick={() => onScan(p.id)}
          className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all active:scale-[0.98]"
          style={{ background: '#FFFFFF', border: '1px solid #E9E6E0' }}>
          <div className="text-2xl">{p.emoji}</div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate" style={{ color: '#1A1612' }}>{p.name}</div>
            <div className="text-xs truncate" style={{ color: '#8B847A' }}>{BRANDS[p.brand].name}</div>
          </div>
          <ChevronRight size={16} style={{ color: '#8B847A' }} />
        </button>
      ))}
    </div>
  </div>
);

const ProductScreen = ({ productId, onAsk, onBack, isClaimed }) => {
  const p = PRODUCTS.find(x => x.id === productId);
  const b = BRANDS[p.brand];

  const suggestedQs = isClaimed
    ? [
        'Why does it wobble on speed 4?',
        'Can the bowl go in the dishwasher?',
        'What\'s my warranty status?',
      ]
    : [
        'How do I descale this kettle?',
        'Is the lid dishwasher safe?',
        'Other owners report any issues?',
      ];

  return (
    <div className="pt-3">
      <button onClick={onBack} className="flex items-center gap-1 text-xs font-mono mb-4" style={{ color: '#8B847A' }}>
        <ChevronLeft size={14} /> Registry
      </button>

      {!isClaimed && (
        <div className="rounded-xl p-3 mb-4 flex items-start gap-2" style={{ background: '#FCEDE5', border: '1px solid #F0D2C0' }}>
          <AlertTriangle size={14} style={{ color: '#9C3614', marginTop: 2 }} />
          <div className="text-[11px] leading-snug" style={{ color: '#9C3614' }}>
            <strong>{b.name}</strong> hasn't claimed their portal. Answers below come from other owners — not the manufacturer.
          </div>
        </div>
      )}

      <div className="flex items-center justify-center mb-4 rounded-2xl py-8" style={{ background: '#FFFFFF', border: '1px solid #E9E6E0' }}>
        <div className="text-7xl">{p.emoji}</div>
      </div>

      <div className="text-[11px] font-mono uppercase tracking-wider mb-1" style={{ color: isClaimed ? '#6B5526' : '#8B847A' }}>
        {b.name} {isClaimed && '· verified'}
      </div>
      <div className="font-serif text-2xl leading-tight mb-1" style={{ fontFamily: '"Instrument Serif", serif' }}>{p.name}</div>
      <div className="text-xs font-mono mb-5" style={{ color: '#8B847A' }}>{p.model}</div>

      <button onClick={() => onAsk(null)}
        className="w-full flex items-center gap-3 p-4 rounded-xl mb-4 transition-all active:scale-[0.98]"
        style={{ background: '#1A1612', color: '#F4EFE6' }}>
        <MessageCircle size={16} />
        <div className="flex-1 text-left">
          <div className="text-sm font-medium">Ask anything</div>
          <div className="text-[11px] opacity-60">
            {isClaimed ? 'Grounded in the official manual' : 'From other owners + general knowledge'}
          </div>
        </div>
        <ArrowRight size={16} />
      </button>

      <SectionLabel>Others have asked</SectionLabel>
      <div className="space-y-2">
        {suggestedQs.map((q, i) => (
          <button key={i} onClick={() => onAsk(q)}
            className="w-full text-left p-3 rounded-xl text-sm transition-all active:scale-[0.98]"
            style={{ background: '#FFFFFF', border: '1px solid #E9E6E0', color: '#1A1612' }}>
            <div className="flex items-start gap-2">
              <span className="text-xs font-mono mt-0.5" style={{ color: '#8B847A' }}>{String(i + 1).padStart(2, '0')}</span>
              <span className="leading-snug">{q}</span>
            </div>
          </button>
        ))}
      </div>

      {isClaimed && (
        <div className="mt-5 p-3 rounded-xl flex items-center gap-2" style={{ background: '#EBEEE8' }}>
          <ShieldCheck size={14} style={{ color: '#3D5A3D' }} />
          <div className="text-[11px]" style={{ color: '#3D5A3D' }}>
            <strong>Warranty active</strong> · 18 months remaining
          </div>
        </div>
      )}
    </div>
  );
};

const ChatScreen = ({ productId, initialQuestion, onBack, onAskAnother, isClaimed, onAnswerComplete }) => {
  const p = PRODUCTS.find(x => x.id === productId);
  const b = BRANDS[p.brand];
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const hasSent = useRef(false);

  const getAnswer = (q) => {
    // Lightweight pattern-based answers, just enough to feel real in the demo
    const ql = q.toLowerCase();
    if (ql.includes('wobble') || ql.includes('speed 4')) {
      return {
        text: 'The HX-7 is designed to handle full bowls up to speed 6, but slight vibration on speeds 4–5 with heavy doughs (above 800g) is within spec. If it physically shifts on the counter, place the non-slip mat (included) underneath — the rubber feet alone are designed for a stone or laminate countertop, not glossy tile.',
        source: 'Manual §4.2 — "Operating with heavy loads" · v2024.3',
      };
    }
    if (ql.includes('sterilize') || ql.includes('newborn')) {
      return {
        text: 'Yes — the Sterilize cycle on the BWP runs at 100°C regardless of bottle age setting. The "newborn / 0–6mo" and "6mo+" toggles only change the warming temperature (37°C vs 42°C), not sterilization. You\'re safe to sterilize any glass or BPA-free bottle on either setting.',
        source: 'Manual §3.1 — "Cycle reference" · v2024.1',
      };
    }
    if (ql.includes('beep') || ql.includes('preheat')) {
      return {
        text: 'Three short beeps during preheat indicate the basket sensor confirming it\'s fully seated. This is normal and was added in firmware v2.1 (Sep 2024). If you get a continuous beep instead, the basket isn\'t locked — reseat it firmly until you feel the click.',
        source: 'Manual §2.4 — "Audible signals" · v2.1',
      };
    }
    if (ql.includes('descale')) {
      return {
        text: 'For most kettles in this category, descaling every 1–3 months is recommended. Fill to max with a 1:1 mix of white vinegar and water, boil, let sit 30 minutes, then rinse twice. **This brand hasn\'t verified specifics for this model** — check the included card or contact them directly for the official method.',
        source: 'Owner community (8 reports) · unverified',
      };
    }
    if (ql.includes('dishwasher')) {
      return {
        text: 'The removable basket and tray are dishwasher-safe on the top rack only. The main unit is not — wipe with a damp cloth. Some users report the non-stick coating dulls after ~50 dishwasher cycles; hand-washing extends it.',
        source: 'Manual §6.1 + community (24 reports)',
      };
    }
    if (ql.includes('warranty')) {
      return {
        text: 'Your HX-7 was registered on March 14, 2025, with a 36-month warranty. You\'re covered until March 14, 2028. The warranty covers motor, gearbox, and electronics — not bowl chips or finish wear.',
        source: 'Registry record · brand-verified',
      };
    }
    if (ql.includes('grind') || ql.includes('fine')) {
      return {
        text: 'Setting 6 on the Macinato is calibrated for moka pot / Aeropress fineness. If grounds are powdery and clumping, the burrs may need re-zeroing — turn the dial to zero (no resistance), then count 5 clicks coarser to reset baseline. Setting 12–14 is the range for espresso.',
        source: 'Manual §5 — "Calibration" · v2023',
      };
    }
    return {
      text: 'I can answer specific questions about your ' + p.name + '. Try asking about cleaning, settings, troubleshooting, or warranty.',
      source: isClaimed ? 'Manual + registry' : 'Community + general knowledge',
    };
  };

  const send = (q) => {
    if (!q || !q.trim()) return;
    setMessages(m => [...m, { role: 'user', text: q }]);
    setTyping(true);
    setInput('');
    setTimeout(() => {
      const a = getAnswer(q);
      setTyping(false);
      setMessages(m => [...m, { role: 'ai', text: a.text, source: a.source }]);
      if (onAnswerComplete) onAnswerComplete(q, productId);
    }, 1100);
  };

  useEffect(() => {
    if (initialQuestion && !hasSent.current) {
      hasSent.current = true;
      send(initialQuestion);
    }
  }, [initialQuestion]);

  return (
    <div className="pt-3 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-1 text-xs font-mono" style={{ color: '#8B847A' }}>
          <ChevronLeft size={14} /> Back
        </button>
        <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: '#8B847A' }}>
          {b.name} · {p.model.split(' / ')[0]}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-1">
        {messages.length === 0 && !typing && (
          <div className="text-center py-6">
            <Sparkles size={20} className="mx-auto mb-2" style={{ color: '#A87C3D' }} />
            <div className="text-sm" style={{ color: '#8B847A' }}>What would you like to know?</div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div className={m.role === 'user' ? 'max-w-[85%] rounded-2xl rounded-tr-md px-3.5 py-2.5'
                                              : 'max-w-[92%] rounded-2xl rounded-tl-md px-3.5 py-3'}
                 style={m.role === 'user'
                   ? { background: '#1A1612', color: '#F4EFE6' }
                   : { background: '#FFFFFF', border: '1px solid #E9E6E0', color: '#1A1612' }}>
              <div className="text-sm leading-relaxed">{m.text}</div>
              {m.source && (
                <div className="text-[10px] font-mono mt-2 pt-2 border-t flex items-start gap-1"
                     style={{ color: '#8B847A', borderColor: '#E9E6E0' }}>
                  <BookOpen size={10} style={{ marginTop: 2, flexShrink: 0 }} />
                  <span>{m.source}</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-tl-md px-4 py-3" style={{ background: '#FFFFFF', border: '1px solid #E9E6E0' }}>
              <div className="flex gap-1.5">
                {[0, 150, 300].map(d => (
                  <div key={d} className="w-1.5 h-1.5 rounded-full animate-bounce"
                       style={{ background: '#8B847A', animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 p-2 rounded-2xl" style={{ background: '#FFFFFF', border: '1px solid #E9E6E0' }}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send(input)}
          placeholder="Ask anything…"
          className="flex-1 px-2 bg-transparent outline-none text-sm"
          style={{ color: '#1A1612' }}
        />
        <button onClick={() => send(input)}
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90"
          style={{ background: input.trim() ? '#C8451B' : '#E9E6E0' }}>
          <Send size={14} style={{ color: input.trim() ? '#F4EFE6' : '#8B847A' }} />
        </button>
      </div>
    </div>
  );
};

// ============================================================
// Brand Signal Intelligence dashboard
// ============================================================
const Dashboard = ({ liveSignals }) => {
  const [tab, setTab] = useState('feed');
  const allSignals = [...liveSignals, ...SEED_SIGNALS];

  return (
    <div className="flex flex-col">
      <div className="font-mono text-[11px] uppercase tracking-[0.2em] mb-4 flex items-center gap-2" style={{ color: '#8B847A' }}>
        <Radio size={12} /> What you finally see · Signal Intelligence
      </div>

      <div className="rounded-2xl overflow-hidden shadow-xl" style={{ background: '#FFFFFF', border: '1px solid #E9E6E0' }}>
        {/* Dash header */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: '#E9E6E0' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ background: '#1A1612' }}>
              <div className="w-2 h-2 rounded-full" style={{ background: '#C8451B' }} />
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-wider" style={{ color: '#8B847A' }}>Halden Home</div>
              <div className="text-sm font-medium" style={{ color: '#1A1612' }}>Signal Intelligence</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono"
                 style={{ background: '#EBEEE8', color: '#3D5A3D' }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#3D5A3D' }} />
              LIVE
            </div>
            <button className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: '#F4EFE6' }}>
              <Bell size={14} style={{ color: '#1A1612' }} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-5 border-b" style={{ borderColor: '#E9E6E0' }}>
          {[
            { id: 'feed', label: 'Signal Feed', icon: Inbox },
            { id: 'radar', label: 'Defect Radar', icon: Activity },
            { id: 'friction', label: 'Friction Map', icon: BarChart3 },
          ].map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="flex items-center gap-2 px-1 py-3 mr-6 text-sm transition-all relative"
                style={{ color: active ? '#1A1612' : '#8B847A', fontWeight: active ? 500 : 400 }}>
                <Icon size={14} />
                {t.label}
                {active && <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: '#C8451B' }} />}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div style={{ minHeight: 540 }}>
          {tab === 'feed' && <SignalFeed signals={allSignals} liveCount={liveSignals.length} />}
          {tab === 'radar' && <DefectRadar />}
          {tab === 'friction' && <FrictionMap />}
        </div>
      </div>
    </div>
  );
};

const SignalFeed = ({ signals, liveCount }) => (
  <div>
    {/* Stat row */}
    <div className="grid grid-cols-3 px-5 py-4 gap-4 border-b" style={{ borderColor: '#E9E6E0' }}>
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: '#8B847A' }}>Questions today</div>
        <div className="font-serif text-2xl" style={{ fontFamily: '"Instrument Serif", serif' }}>
          {161 + liveCount}
          {liveCount > 0 && <span className="text-xs ml-2" style={{ color: '#C8451B' }}>+{liveCount} live</span>}
        </div>
      </div>
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: '#8B847A' }}>AI-resolved</div>
        <div className="font-serif text-2xl" style={{ fontFamily: '"Instrument Serif", serif' }}>71<span className="text-base" style={{ color: '#8B847A' }}>%</span></div>
      </div>
      <div>
        <div className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: '#8B847A' }}>Defect signals</div>
        <div className="font-serif text-2xl flex items-center gap-2" style={{ fontFamily: '"Instrument Serif", serif' }}>
          3 <Flame size={16} style={{ color: '#C8451B' }} />
        </div>
      </div>
    </div>

    {/* Filter row */}
    <div className="flex items-center gap-2 px-5 py-3 border-b text-xs" style={{ borderColor: '#E9E6E0', color: '#8B847A' }}>
      <Filter size={12} />
      <span className="font-mono uppercase tracking-wider text-[10px]">Filter:</span>
      <button className="px-2 py-0.5 rounded-full text-[11px]" style={{ background: '#F1EBE0', color: '#1A1612' }}>All products</button>
      <button className="px-2 py-0.5 rounded-full text-[11px]" style={{ background: 'transparent' }}>Last 24h</button>
      <button className="px-2 py-0.5 rounded-full text-[11px]" style={{ background: 'transparent' }}>All regions</button>
      <div className="ml-auto flex items-center gap-1.5">
        <Download size={12} /><span className="text-[11px]">Export</span>
      </div>
    </div>

    {/* Feed */}
    <div className="divide-y" style={{ borderColor: '#E9E6E0' }}>
      {signals.slice(0, 9).map((s, idx) => {
        const p = PRODUCTS.find(x => x.id === s.product);
        const isLive = idx < liveCount;
        return (
          <div key={s.id + idx} className="px-5 py-4 flex items-start gap-4 transition-all"
               style={isLive ? { background: '#FCEDE5', animation: 'fadeInLeft 600ms ease-out' } : {}}>
            <div className="text-2xl flex-shrink-0">{p.emoji}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Tag kind={s.tag} />
                <span className="text-[10px] font-mono" style={{ color: '#8B847A' }}>
                  {p.name} · {p.model.split(' / ')[0]}
                </span>
                {isLive && (
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full"
                        style={{ background: '#C8451B', color: '#F4EFE6' }}>
                    just now
                  </span>
                )}
              </div>
              <div className="text-sm leading-snug" style={{ color: '#1A1612' }}>"{s.q}"</div>
              <div className="flex items-center gap-4 mt-2 text-[11px]" style={{ color: '#8B847A' }}>
                <span className="flex items-center gap-1"><Users size={11} />{s.count} asks this week</span>
                <span className="flex items-center gap-1" style={{ color: s.trend.includes('+2') || s.trend.includes('+1') ? '#C8451B' : '#8B847A' }}>
                  <TrendingUp size={11} />{s.trend}
                </span>
                <span className="flex items-center gap-1"><Clock size={11} />{s.time} ago</span>
                <span className="hidden md:flex items-center gap-1">{s.resolved}% AI-resolved</span>
              </div>
            </div>
            <button className="hidden md:flex items-center gap-1 text-xs px-3 py-1.5 rounded-full transition-all hover:opacity-80"
                    style={{ background: '#F4EFE6', color: '#1A1612' }}>
              View thread <ArrowUpRight size={12} />
            </button>
          </div>
        );
      })}
    </div>
  </div>
);

const DefectRadar = () => {
  // Mocked anomaly chart data
  const baseline = [12, 14, 13, 11, 15, 14, 13, 16, 14];
  const spike = [...baseline, 22, 34, 48, 67];
  const max = Math.max(...spike);

  return (
    <div className="p-5">
      {/* Alert callout */}
      <div className="rounded-xl p-4 mb-5 flex items-start gap-3" style={{ background: '#FCEDE5', border: '1px solid #F0D2C0' }}>
        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#C8451B' }}>
          <AlertTriangle size={14} style={{ color: '#F4EFE6' }} />
        </div>
        <div>
          <div className="text-sm font-medium mb-0.5" style={{ color: '#9C3614' }}>
            Anomaly detected · HX-7 Stand Mixer
          </div>
          <div className="text-xs leading-relaxed" style={{ color: '#9C3614' }}>
            Questions about <strong>"grinding noise with full bowl"</strong> spiked <strong>5.2×</strong> the 30-day baseline in the last 72 hours.
            Concentrated in batch <span className="font-mono">24-Q3-EU</span>. 78% of askers have not contacted support yet.
          </div>
          <div className="flex gap-2 mt-3">
            <button className="text-xs px-3 py-1.5 rounded-full" style={{ background: '#C8451B', color: '#F4EFE6' }}>
              Investigate batch
            </button>
            <button className="text-xs px-3 py-1.5 rounded-full" style={{ background: '#F4EFE6', color: '#1A1612' }}>
              Snooze
            </button>
          </div>
        </div>
      </div>

      {/* Chart */}
      <SectionLabel>Question volume · "grinding noise" cluster · last 13 days</SectionLabel>
      <div className="rounded-xl p-4 mb-5" style={{ background: '#F4EFE6' }}>
        <div className="flex items-end gap-2 h-40">
          {spike.map((v, i) => {
            const isAnomaly = i >= 9;
            const h = (v / max) * 100;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full rounded-t transition-all"
                     style={{
                       height: `${h}%`,
                       background: isAnomaly ? '#C8451B' : '#8B847A',
                       opacity: isAnomaly ? 1 : 0.4,
                     }} />
                <div className="text-[9px] font-mono" style={{ color: '#8B847A' }}>
                  {i < 9 ? `D-${13 - i}` : i === 12 ? 'today' : `D-${13 - i}`}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-3 pt-3 border-t" style={{ borderColor: '#E9E6E0' }}>
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: '#8B847A' }}>
            <div className="w-2 h-2 rounded-sm" style={{ background: '#8B847A', opacity: 0.4 }} /> Baseline (~14/day)
          </div>
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: '#9C3614' }}>
            <div className="w-2 h-2 rounded-sm" style={{ background: '#C8451B' }} /> Anomaly window
          </div>
        </div>
      </div>

      {/* Other active anomalies */}
      <SectionLabel>Other active signals</SectionLabel>
      <div className="space-y-2">
        {[
          { p: 'crisp', desc: 'Preheat beep questions', trend: '+240%', batch: 'firmware v2.1', sev: 'high' },
          { p: 'bwp', desc: 'Temperature accuracy complaints', trend: '+320%', batch: 'southeast US cluster', sev: 'high' },
          { p: 'macinato', desc: 'Burr lifecycle questions', trend: '+45%', batch: 'units >18mo old', sev: 'med' },
        ].map((a, i) => {
          const p = PRODUCTS.find(x => x.id === a.p);
          return (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#F4EFE6' }}>
              <div className="text-xl">{p.emoji}</div>
              <div className="flex-1 min-w-0">
                <div className="text-sm" style={{ color: '#1A1612' }}>{p.name} · <span style={{ color: '#8B847A' }}>{a.desc}</span></div>
                <div className="text-[11px] font-mono mt-0.5" style={{ color: '#8B847A' }}>{a.batch}</div>
              </div>
              <div className="text-sm font-mono" style={{ color: a.sev === 'high' ? '#C8451B' : '#A87C3D' }}>
                {a.trend}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const FrictionMap = () => {
  const topQs = [
    { q: 'How do I clean the bowl gasket?', count: 142, inManual: false, sku: 'HX-7' },
    { q: 'Why does it wobble on speed 4?', count: 98, inManual: true, sku: 'HX-7' },
    { q: 'Is the basket dishwasher safe?', count: 87, inManual: true, sku: 'Crisp' },
    { q: 'What\'s the difference between newborn and 6mo+ modes?', count: 76, inManual: false, sku: 'BWP' },
    { q: 'How do I reset the firmware?', count: 64, inManual: false, sku: 'Crisp' },
    { q: 'Why does my coffee taste burnt on setting 8?', count: 58, inManual: false, sku: 'Macinato' },
    { q: 'Can I use whole-bean dark roast?', count: 51, inManual: true, sku: 'Macinato' },
    { q: 'Where can I buy replacement burrs?', count: 47, inManual: false, sku: 'Macinato' },
  ];

  return (
    <div className="p-5">
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="p-4 rounded-xl" style={{ background: '#F4EFE6' }}>
          <div className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: '#8B847A' }}>Coverage gap</div>
          <div className="font-serif text-3xl" style={{ fontFamily: '"Instrument Serif", serif' }}>
            <span style={{ color: '#C8451B' }}>5 of 8</span>
          </div>
          <div className="text-xs mt-1" style={{ color: '#4A4239' }}>top friction points <em>not in</em> your current manual</div>
        </div>
        <div className="p-4 rounded-xl" style={{ background: '#F4EFE6' }}>
          <div className="text-[10px] font-mono uppercase tracking-wider mb-1" style={{ color: '#8B847A' }}>Est. ticket deflection</div>
          <div className="font-serif text-3xl" style={{ fontFamily: '"Instrument Serif", serif' }}>
            <span style={{ color: '#3D5A3D' }}>$184K</span>
          </div>
          <div className="text-xs mt-1" style={{ color: '#4A4239' }}>annualized if top 8 are addressed</div>
        </div>
      </div>

      <SectionLabel>Top friction · ranked by ask volume</SectionLabel>
      <div className="space-y-1.5">
        {topQs.map((q, i) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-lg transition-all hover:bg-stone-50"
               style={{ background: '#FFFFFF', border: '1px solid #E9E6E0' }}>
            <div className="text-xs font-mono w-6" style={{ color: '#8B847A' }}>{String(i + 1).padStart(2, '0')}</div>
            <div className="flex-1 min-w-0">
              <div className="text-sm leading-snug" style={{ color: '#1A1612' }}>{q.q}</div>
              <div className="text-[10px] font-mono mt-0.5" style={{ color: '#8B847A' }}>{q.sku}</div>
            </div>
            <div className="hidden sm:block w-24">
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#E9E6E0' }}>
                <div className="h-full rounded-full" style={{ background: '#1A1612', width: `${(q.count / 142) * 100}%` }} />
              </div>
              <div className="text-[10px] font-mono mt-0.5 text-right" style={{ color: '#8B847A' }}>{q.count}</div>
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full"
                 style={{ background: q.inManual ? '#EBEEE8' : '#FCEDE5', color: q.inManual ? '#3D5A3D' : '#9C3614' }}>
              {q.inManual ? 'in manual' : 'gap'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================
// Main App
// ============================================================
export default function CoreRegistryPrototype() {
  const [screen, setScreen] = useState('scan'); // scan | product | chat
  const [productId, setProductId] = useState(null);
  const [chatQuestion, setChatQuestion] = useState(null);
  const [liveSignals, setLiveSignals] = useState([]);
  const [unclaimedMode, setUnclaimedMode] = useState(false);
  const demoRef = useRef(null);

  const handleScan = (pid) => {
    setProductId(pid);
    setUnclaimedMode(pid === 'termo');
    setScreen('product');
  };

  const handleAsk = (q) => {
    setChatQuestion(q);
    setScreen('chat');
  };

  const handleAnswerComplete = (q, pid) => {
    const p = PRODUCTS.find(x => x.id === pid);
    if (!p) return;
    const tag = q.toLowerCase().includes('sterilize') ? 'safety'
              : q.toLowerCase().includes('grind') || q.toLowerCase().includes('beep') ? 'defect-signal'
              : 'usage';
    const newSignal = {
      id: 'live-' + Date.now(),
      product: pid,
      q,
      count: 1,
      trend: 'new',
      tag,
      time: 'now',
      resolved: 100,
    };
    setLiveSignals(s => [newSignal, ...s].slice(0, 3));
  };

  const reset = () => {
    setScreen('scan');
    setProductId(null);
    setChatQuestion(null);
    setUnclaimedMode(false);
  };

  const scrollToDemo = () => demoRef.current?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="min-h-screen" style={{ background: '#F4EFE6', color: '#1A1612', fontFamily: '"IBM Plex Sans", system-ui, sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        .font-serif { font-family: 'Instrument Serif', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
        @keyframes scan { 0% { top: 0; } 50% { top: 100%; } 100% { top: 0; } }
        .animate-scan { animation: scan 2.4s ease-in-out infinite; }
        @keyframes fadeInLeft { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>

      <Hero onSeeDemo={scrollToDemo} />

      {/* DEMO */}
      <section ref={demoRef} className="max-w-6xl mx-auto px-6 pb-20">
        <div className="mb-10">
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] mb-3" style={{ color: '#8B847A' }}>
            Live demo
          </div>
          <h2 className="font-serif text-3xl md:text-5xl leading-[1.05] tracking-[-0.01em] max-w-3xl"
              style={{ fontFamily: '"Instrument Serif", serif' }}>
            One side helps the customer. The other side tells you <em style={{ color: '#C8451B' }}>what you never knew</em>.
          </h2>
          <p className="text-base mt-4 max-w-2xl" style={{ color: '#4A4239' }}>
            Tap a question on the phone. Watch it appear, tagged and ranked, in the Signal Feed.
            This is the loop that's been broken for a hundred years.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Phone */}
          <div className="flex justify-center">
            <PhoneFrame
              onReset={screen !== 'scan' ? reset : null}
              screenLabel={screen === 'scan' ? 'Home' : screen === 'product' ? (unclaimedMode ? 'Unclaimed product' : 'Claimed product') : 'Grounded chat'}
            >
              {screen === 'scan' && <ScanScreen onScan={handleScan} />}
              {screen === 'product' && <ProductScreen productId={productId} onAsk={handleAsk} onBack={reset} isClaimed={!unclaimedMode} />}
              {screen === 'chat' && (
                <ChatScreen
                  productId={productId}
                  initialQuestion={chatQuestion}
                  onBack={() => setScreen('product')}
                  isClaimed={!unclaimedMode}
                  onAnswerComplete={handleAnswerComplete}
                />
              )}
            </PhoneFrame>
          </div>

          {/* Dashboard */}
          <Dashboard liveSignals={liveSignals} />
        </div>
      </section>

      {/* The economics */}
      <section className="border-t" style={{ borderColor: '#E9E6E0' }}>
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="font-mono text-[11px] uppercase tracking-[0.25em] mb-3" style={{ color: '#8B847A' }}>
            Pilot economics · for a mid-tier small-appliance brand
          </div>
          <h2 className="font-serif text-3xl md:text-5xl leading-[1.05] tracking-[-0.01em] max-w-3xl mb-10"
              style={{ fontFamily: '"Instrument Serif", serif' }}>
            Paid pilots. 90 days. Real metrics.
          </h2>

          <div className="grid md:grid-cols-3 gap-px rounded-xl overflow-hidden" style={{ background: '#1A1612' }}>
            {[
              { label: 'Pilot fee', value: '$5K–$10K', sub: '90-day engagement, fixed scope' },
              { label: 'Target deflection', value: '30–40%', sub: 'of tier-1 support tickets' },
              { label: 'ROI floor', value: '4–6×', sub: 'on pilot fee, in pilot window' },
            ].map((c) => (
              <div key={c.label} className="p-7" style={{ background: '#F4EFE6' }}>
                <div className="text-[11px] font-mono uppercase tracking-wider mb-3" style={{ color: '#8B847A' }}>{c.label}</div>
                <div className="font-serif text-5xl mb-2" style={{ fontFamily: '"Instrument Serif", serif' }}>{c.value}</div>
                <div className="text-sm" style={{ color: '#4A4239' }}>{c.sub}</div>
              </div>
            ))}
          </div>

          <div className="mt-12 grid md:grid-cols-3 gap-8">
            {[
              { t: 'Week 1–2', d: 'You upload your manuals + product list. We generate the branded portal, version-aware. QR codes go on next packaging run or sticker batch.' },
              { t: 'Week 3–8', d: 'Live with a subset of SKUs. Signal Feed populates daily. We share a weekly briefing — the questions, the gaps, the early defect signals.' },
              { t: 'Week 9–12', d: 'Pilot review. Real deflection numbers. Top 3 product improvements identified. Renewal conversation at month four.' },
            ].map(p => (
              <div key={p.t}>
                <div className="font-mono text-[11px] uppercase tracking-wider mb-2" style={{ color: '#C8451B' }}>{p.t}</div>
                <div className="text-sm leading-relaxed" style={{ color: '#1A1612' }}>{p.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t" style={{ borderColor: '#E9E6E0' }}>
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-sm flex items-center justify-center" style={{ background: '#1A1612' }}>
                <div className="w-2 h-2 rounded-full" style={{ background: '#C8451B' }} />
              </div>
              <div className="font-mono text-[12px] tracking-[0.2em] uppercase">CoreRegistry</div>
            </div>
            <div className="text-xs" style={{ color: '#8B847A' }}>
              A grounded source of truth for every physical product. Prototype v0.1.
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-xs px-4 py-2.5 rounded-full" style={{ background: '#1A1612', color: '#F4EFE6' }}>
              Request pilot conversation
            </button>
            <button className="text-xs px-4 py-2.5 rounded-full" style={{ border: '1px solid #1A1612', color: '#1A1612' }}>
              See the data appendix
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
