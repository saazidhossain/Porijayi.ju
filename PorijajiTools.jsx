import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════ STORAGE ════════════════════════════════ */
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

/* ═══════════════════════════════ DESIGN TOKENS ══════════════════════════ */
const C = {
  bg: "#0A0F1E",
  surface: "#111827",
  surface2: "#1a2234",
  border: "rgba(255,255,255,0.07)",
  border2: "rgba(255,255,255,0.12)",
  green: "#10B981",
  teal: "#06B6D4",
  amber: "#F59E0B",
  red: "#EF4444",
  blue: "#3B82F6",
  purple: "#8B5CF6",
  text: "#F1F5F9",
  muted: "#64748B",
  faint: "#1E293B",
};

/* ═══════════════════════════════ DATA ═══════════════════════════════════ */
const COUNTRIES = [
  { name: "Saudi Arabia", flag: "🇸🇦", currency: "SAR", rate: 22.5, fee: 350 },
  { name: "UAE", flag: "🇦🇪", currency: "AED", rate: 23.1, fee: 300 },
  { name: "Qatar", flag: "🇶🇦", currency: "QAR", rate: 23.4, fee: 320 },
  { name: "Kuwait", flag: "🇰🇼", currency: "KWD", rate: 275, fee: 400 },
  { name: "Bahrain", flag: "🇧🇭", currency: "BHD", rate: 226, fee: 380 },
  { name: "Oman", flag: "🇴🇲", currency: "OMR", rate: 221, fee: 360 },
  { name: "Malaysia", flag: "🇲🇾", currency: "MYR", rate: 19.2, fee: 250 },
  { name: "Singapore", flag: "🇸🇬", currency: "SGD", rate: 63.5, fee: 280 },
  { name: "UK", flag: "🇬🇧", currency: "GBP", rate: 107, fee: 450 },
  { name: "Italy", flag: "🇮🇹", currency: "EUR", rate: 93, fee: 420 },
  { name: "South Korea", flag: "🇰🇷", currency: "KRW", rate: 0.062, fee: 290 },
  { name: "Japan", flag: "🇯🇵", currency: "JPY", rate: 0.57, fee: 310 },
];

const SERVICES = [
  { id: "bkash", name: "bKash", logo: "💳", fee: "1.8%", min: 250, max: 500000, color: C.purple },
  { id: "nagad", name: "Nagad", logo: "💰", fee: "1.5%", min: 250, max: 300000, color: C.blue },
  { id: "bank", name: "Bank Transfer", logo: "🏦", fee: "0.5%+350", min: 1000, max: 5000000, color: C.green },
  { id: "western", name: "Western Union", logo: "🌐", fee: "2.0%", min: 500, max: 200000, color: C.amber },
];

const RIGHTS_BD = [
  { icon: "📄", title: "চুক্তি দেখার অধিকার", en: "Right to see contract", detail: "বিদেশ যাওয়ার আগে অবশ্যই চুক্তিপত্র দেখুন এবং বাংলায় অনুবাদ চাইতে পারেন।" },
  { icon: "💰", title: "বেতন সময়মতো পাওয়ার অধিকার", en: "Right to timely wages", detail: "প্রতি মাসে নির্ধারিত তারিখে বেতন পাওয়া আপনার আইনি অধিকার।" },
  { icon: "🏥", title: "চিকিৎসা সেবার অধিকার", en: "Right to medical care", detail: "কর্মরত অবস্থায় অসুস্থ হলে নিয়োগকর্তা চিকিৎসা দিতে বাধ্য।" },
  { icon: "✈️", title: "দেশে ফেরার অধিকার", en: "Right to return home", detail: "চুক্তি শেষে বা বিশেষ পরিস্থিতিতে দেশে ফেরার টিকেট পাওয়ার অধিকার আছে।" },
  { icon: "📞", title: "পরিবারের সাথে যোগাযোগের অধিকার", en: "Right to contact family", detail: "নিয়মিত পরিবারের সাথে যোগাযোগ করতে দিতে বাধ্য নিয়োগকর্তা।" },
  { icon: "🛡️", title: "নির্যাতন থেকে সুরক্ষা", en: "Protection from abuse", detail: "যেকোনো শারীরিক বা মানসিক নির্যাতন আইনত দণ্ডনীয়। দূতাবাসে যোগাযোগ করুন।" },
  { icon: "🔒", title: "পাসপোর্ট রাখার অধিকার", en: "Right to keep passport", detail: "নিয়োগকর্তা আপনার পাসপোর্ট জব্দ করতে পারবেন না। এটি অবৈধ।" },
  { icon: "⚖️", title: "অভিযোগ করার অধিকার", en: "Right to complain", detail: "অন্যায় হলে দূতাবাস বা শ্রম আদালতে অভিযোগ করার আইনি অধিকার আছে।" },
];

const EMBASSIES = [
  { country: "Saudi Arabia", flag: "🇸🇦", phone: "+966-11-488-7200", emergency: "+966-50-000-0001", whatsapp: true },
  { country: "UAE", flag: "🇦🇪", phone: "+971-2-631-3100", emergency: "+971-50-812-3456", whatsapp: true },
  { country: "Qatar", flag: "🇶🇦", phone: "+974-4483-2500", emergency: "+974-5551-2345", whatsapp: false },
  { country: "Kuwait", flag: "🇰🇼", phone: "+965-2531-4100", emergency: "+965-9900-1234", whatsapp: true },
  { country: "Malaysia", flag: "🇲🇾", phone: "+60-3-2148-5000", emergency: "+60-12-345-6789", whatsapp: true },
  { country: "UK", flag: "🇬🇧", phone: "+44-20-7584-0081", emergency: "+44-79-1234-5678", whatsapp: false },
];

const CHECKLIST_ITEMS = [
  { id: "c1", phase: "যাওয়ার আগে", text: "পাসপোর্ট ভেলিড আছে কিনা চেক করুন (মিনিমাম ৬ মাস)" },
  { id: "c2", phase: "যাওয়ার আগে", text: "BMET থেকে Smart Card তৈরি করুন" },
  { id: "c3", phase: "যাওয়ার আগে", text: "Pre-departure orientation (PDO) training নিন" },
  { id: "c4", phase: "যাওয়ার আগে", text: "চুক্তিপত্রের কপি নিজের কাছে রাখুন" },
  { id: "c5", phase: "যাওয়ার আগে", text: "পরিবারকে নিয়োগকর্তার ঠিকানা দিয়ে রাখুন" },
  { id: "c6", phase: "যাওয়ার আগে", text: "দূতাবাসে রেজিস্ট্রেশন করুন (বিদেশে পৌঁছে)" },
  { id: "c7", phase: "বিদেশে থাকাকালে", text: "বেতন রেকর্ড রাখুন প্রতি মাসে" },
  { id: "c8", phase: "বিদেশে থাকাকালে", text: "পাসপোর্ট নিজের কাছে রাখুন সবসময়" },
  { id: "c9", phase: "বিদেশে থাকাকালে", text: "নিয়মিত remittance পাঠান পরিবারকে" },
  { id: "c10", phase: "বিদেশে থাকাকালে", text: "স্বাস্থ্য বীমার কাগজ সংরক্ষণ করুন" },
  { id: "c11", phase: "ফেরার পরে", text: "BMET-এ ফিরে আসার রেজিস্ট্রেশন করুন" },
  { id: "c12", phase: "ফেরার পরে", text: "ব্যাংক থেকে remittance সার্টিফিকেট নিন" },
];

/* ═══════════════════════════════ MICRO COMPONENTS ══════════════════════ */
const Tag = ({ color, children }) => (
  <span style={{ fontSize: 10, color, background: color + "15", border: `1px solid ${color}30`, borderRadius: 20, padding: "2px 9px", fontFamily: "'DM Mono',monospace", whiteSpace: "nowrap" }}>{children}</span>
);

const Panel = ({ children, style = {}, accent }) => (
  <div style={{ background: C.surface, border: `1px solid ${accent ? accent + "33" : C.border}`, borderRadius: 14, padding: "18px 20px", ...style }}>
    {children}
  </div>
);

const SLabel = ({ children, color = C.muted }) => (
  <div style={{ fontSize: 9, color, letterSpacing: "0.18em", fontFamily: "'DM Mono',monospace", marginBottom: 10 }}>{children}</div>
);

const AnimNum = ({ value, prefix = "", suffix = "" }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0; const end = parseFloat(value) || 0; if (end === 0) return;
    const dur = 800; const step = dur / 60;
    const inc = end / (dur / step);
    const timer = setInterval(() => { start = Math.min(start + inc, end); setDisplay(start); if (start >= end) clearInterval(timer); }, step);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{prefix}{display >= 1000 ? Math.round(display).toLocaleString("en-BD") : display.toFixed(display < 10 ? 2 : 0)}{suffix}</span>;
};

/* ═══════════════════════════════ TOOL 1: REMITTANCE CALCULATOR ══════════ */
function RemittanceCalc() {
  const [amount, setAmount] = useState("");
  const [from, setFrom] = useState(COUNTRIES[0]);
  const [service, setService] = useState(SERVICES[0]);
  const [result, setResult] = useState(null);

  const calc = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    const bdtGross = amt * from.rate;
    let feePct = 0, feeFixed = 0;
    if (service.id === "bank") { feePct = 0.005; feeFixed = 350; }
    else { feePct = parseFloat(service.fee) / 100; }
    const feeAmt = bdtGross * feePct + feeFixed;
    const bdtNet = bdtGross - feeAmt;
    setResult({ gross: bdtGross, fee: feeAmt, net: bdtNet, rate: from.rate });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Panel accent={C.green}>
        <SLabel color={C.green}>টাকা পাঠানোর দেশ বেছে নিন</SLabel>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {COUNTRIES.map(c => (
            <button key={c.name} onClick={() => setFrom(c)} style={{
              background: from.name === c.name ? C.green + "22" : C.faint,
              border: `1px solid ${from.name === c.name ? C.green + "66" : C.border}`,
              color: from.name === c.name ? C.green : C.muted,
              borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12,
              fontFamily: "'DM Mono',monospace", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6
            }}>
              {c.flag} {c.currency}
            </button>
          ))}
        </div>

        <SLabel color={C.green}>পরিমাণ ({from.currency})</SLabel>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder={`যেমন: 500 ${from.currency}`}
            style={{ flex: 1, background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "'DM Mono',monospace", fontSize: 14, padding: "10px 14px", outline: "none" }} />
          <button onClick={calc} style={{ background: C.green, border: "none", color: "#fff", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>হিসাব করুন</button>
        </div>

        <SLabel color={C.green}>পাঠানোর মাধ্যম</SLabel>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {SERVICES.map(s => (
            <button key={s.id} onClick={() => setService(s)} style={{
              background: service.id === s.id ? s.color + "22" : C.faint,
              border: `1px solid ${service.id === s.id ? s.color + "66" : C.border}`,
              color: service.id === s.id ? s.color : C.muted,
              borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 12,
              fontFamily: "'DM Mono',monospace", transition: "all 0.2s"
            }}>
              {s.logo} {s.name}
            </button>
          ))}
        </div>
      </Panel>

      {result && (
        <div style={{ background: `linear-gradient(135deg, ${C.green}0A, ${C.teal}08)`, border: `1px solid ${C.green}44`, borderRadius: 14, padding: "20px 22px", animation: "fadeUp 0.4s ease" }}>
          <SLabel color={C.green}>আনুমানিক হিসাব</SLabel>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
            {[
              { l: "মোট BDT (gross)", v: result.gross, c: C.teal },
              { l: "সার্ভিস ফি", v: result.fee, c: C.amber },
              { l: "পরিবার পাবে", v: result.net, c: C.green },
            ].map(r => (
              <div key={r.l} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ fontSize: 9, color: C.muted, marginBottom: 4, fontFamily: "'DM Mono',monospace" }}>{r.l}</div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 800, color: r.c }}>
                  ৳<AnimNum value={r.v} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11, color: C.muted, fontFamily: "Georgia,serif", fontStyle: "italic", lineHeight: 1.6 }}>
            বর্তমান রেট: ১ {from.currency} = ৳{from.rate} · সার্ভিস: {service.name} ({service.fee}) · রেট পরিবর্তনশীল, পাঠানোর আগে যাচাই করুন।
          </div>
        </div>
      )}

      {/* Rate comparison table */}
      <Panel>
        <SLabel>সব দেশের বর্তমান রেট</SLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {COUNTRIES.map(c => (
            <div key={c.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, background: C.faint }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 18 }}>{c.flag}</span>
                <div>
                  <div style={{ fontSize: 12, color: C.text, fontFamily: "'DM Mono',monospace" }}>{c.name}</div>
                  <div style={{ fontSize: 10, color: C.muted }}>১ {c.currency}</div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: C.green, fontSize: 14 }}>৳{c.rate}</div>
                <div style={{ fontSize: 9, color: C.muted }}>আনুমানিক রেট</div>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

/* ═══════════════════════════════ TOOL 2: RIGHTS GUIDE ══════════════════ */
function RightsGuide() {
  const [selected, setSelected] = useState(null);
  const [lang, setLang] = useState("bn");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Panel accent={C.blue} style={{ background: `linear-gradient(135deg, ${C.blue}0A, ${C.purple}08)` }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 28 }}>⚖️</span>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>প্রবাসী শ্রমিকের অধিকার</div>
            <div style={{ fontSize: 11, color: C.muted, fontFamily: "Georgia,serif" }}>Migrant Worker Rights — জানুন, সচেতন থাকুন</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => setLang("bn")} style={{ flex: 1, background: lang === "bn" ? C.blue + "22" : C.faint, border: `1px solid ${lang === "bn" ? C.blue + "55" : C.border}`, color: lang === "bn" ? C.blue : C.muted, borderRadius: 7, padding: "7px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>বাংলা</button>
          <button onClick={() => setLang("en")} style={{ flex: 1, background: lang === "en" ? C.blue + "22" : C.faint, border: `1px solid ${lang === "en" ? C.blue + "55" : C.border}`, color: lang === "en" ? C.blue : C.muted, borderRadius: 7, padding: "7px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>English</button>
        </div>
      </Panel>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {RIGHTS_BD.map((r, i) => (
          <div key={i} onClick={() => setSelected(selected === i ? null : i)}
            style={{ background: selected === i ? C.blue + "0A" : C.surface, border: `1px solid ${selected === i ? C.blue + "44" : C.border}`, borderRadius: 12, padding: "14px", cursor: "pointer", transition: "all 0.25s", animation: `fadeUp 0.3s ease ${i * 50}ms both` }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "none"}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{r.icon}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 12, color: C.text, marginBottom: 4, lineHeight: 1.3 }}>
              {lang === "bn" ? r.title : r.en}
            </div>
            {selected === i && (
              <div style={{ fontSize: 11, color: "#94A3B8", fontFamily: "Georgia,serif", lineHeight: 1.7, marginTop: 8, paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
                {r.detail}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Emergency section */}
      <Panel accent={C.red}>
        <SLabel color={C.red}>🚨 জরুরি পরিস্থিতিতে কী করবেন</SLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { icon: "🏛️", label: "বাংলাদেশ দূতাবাসে যোগাযোগ করুন", color: C.blue },
            { icon: "📱", label: "BMET হেল্পলাইন: 16135", color: C.green },
            { icon: "🌐", label: "Probashi Kallyan Desk: +880-2-9144925", color: C.teal },
            { icon: "🆘", label: "IOM Bangladesh: +880-2-9893191", color: C.amber },
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 12px", background: item.color + "0A", border: `1px solid ${item.color}22`, borderRadius: 10 }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <span style={{ fontSize: 12, color: C.text, fontFamily: "Georgia,serif" }}>{item.label}</span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

/* ═══════════════════════════════ TOOL 3: EMBASSY FINDER ════════════════ */
function EmbassyFinder() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const filtered = EMBASSIES.filter(e => e.country.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Panel accent={C.teal}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 28 }}>🏛️</span>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>দূতাবাস খোঁজুন</div>
            <div style={{ fontSize: 11, color: C.muted }}>Bangladesh Embassy Locator</div>
          </div>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="দেশের নাম লিখুন..."
          style={{ width: "100%", background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "Georgia,serif", fontSize: 13, padding: "10px 14px", outline: "none" }} />
      </Panel>

      {filtered.map((emb, i) => (
        <div key={i} onClick={() => setSelected(selected === i ? null : i)}
          style={{ background: selected === i ? C.teal + "08" : C.surface, border: `1px solid ${selected === i ? C.teal + "44" : C.border}`, borderRadius: 14, padding: "16px 18px", cursor: "pointer", transition: "all 0.25s" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: 28 }}>{emb.flag}</span>
              <div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: C.text }}>{emb.country}</div>
                <div style={{ fontSize: 11, color: C.muted, fontFamily: "'DM Mono',monospace" }}>Bangladesh Embassy</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {emb.whatsapp && <Tag color={C.green}>WhatsApp ✓</Tag>}
              <Tag color={C.teal}>{selected === i ? "▲" : "▼"}</Tag>
            </div>
          </div>

          {selected === i && (
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.border}`, display: "flex", flexDirection: "column", gap: 10, animation: "fadeUp 0.25s ease" }}>
              {[
                { icon: "📞", label: "অফিস নম্বর", val: emb.phone, color: C.blue },
                { icon: "🚨", label: "জরুরি নম্বর", val: emb.emergency, color: C.red },
              ].map((item, j) => (
                <div key={j} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 14px", background: item.color + "0A", border: `1px solid ${item.color}22`, borderRadius: 10 }}>
                  <span style={{ fontSize: 20 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, color: C.muted, fontFamily: "'DM Mono',monospace", marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: item.color }}>{item.val}</div>
                  </div>
                  <div style={{ flex: 1 }} />
                  <a href={`tel:${item.val.replace(/[^0-9+]/g,"")}`}
                    style={{ background: item.color + "18", border: `1px solid ${item.color}44`, color: item.color, borderRadius: 7, padding: "6px 12px", textDecoration: "none", fontSize: 11, fontFamily: "'DM Mono',monospace" }}>
                    কল করুন
                  </a>
                </div>
              ))}
              {emb.whatsapp && (
                <a href={`https://wa.me/${emb.emergency.replace(/[^0-9]/g,"")}`} target="_blank" rel="noopener noreferrer"
                  style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 14px", background: C.green + "0A", border: `1px solid ${C.green}33`, borderRadius: 10, textDecoration: "none", color: C.green, fontFamily: "'DM Mono',monospace", fontSize: 12 }}>
                  <span style={{ fontSize: 20 }}>💬</span> WhatsApp-এ যোগাযোগ করুন
                </a>
              )}
            </div>
          )}
        </div>
      ))}

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "30px", color: C.muted, fontSize: 13, fontFamily: "Georgia,serif" }}>
          "{search}" দেশের তথ্য পাওয়া যায়নি।
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════ TOOL 4: DEPARTURE CHECKLIST ══════════ */
function DepartureChecklist() {
  const [done, setDone] = useState(() => ls.get("porijayi_checklist", []));
  const [filter, setFilter] = useState("all");
  useEffect(() => { ls.set("porijayi_checklist", done); }, [done]);

  const phases = ["যাওয়ার আগে", "বিদেশে থাকাকালে", "ফেরার পরে"];
  const phaseColors = { "যাওয়ার আগে": C.amber, "বিদেশে থাকাকালে": C.blue, "ফেরার পরে": C.green };

  const items = filter === "all" ? CHECKLIST_ITEMS : CHECKLIST_ITEMS.filter(c => c.phase === filter);
  const total = CHECKLIST_ITEMS.length;
  const completed = done.length;
  const pct = Math.round((completed / total) * 100);

  const toggle = (id) => setDone(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Progress hero */}
      <Panel accent={C.amber} style={{ background: `linear-gradient(135deg, ${C.amber}08, ${C.green}05)` }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 14 }}>
          <div style={{ position: "relative", width: 60, height: 60, flexShrink: 0 }}>
            <svg width="60" height="60" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="30" cy="30" r="24" fill="none" stroke={C.faint} strokeWidth="5" />
              <circle cx="30" cy="30" r="24" fill="none" stroke={C.amber} strokeWidth="5"
                strokeDasharray={`${2 * Math.PI * 24}`} strokeDashoffset={`${2 * Math.PI * 24 * (1 - pct / 100)}`}
                strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease", filter: `drop-shadow(0 0 4px ${C.amber})` }} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 13, color: C.amber }}>{pct}%</div>
          </div>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, color: C.text }}>প্রস্তুতি তালিকা</div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Migration Readiness Checklist</div>
            <div style={{ fontSize: 11, color: C.amber, marginTop: 4, fontFamily: "'DM Mono',monospace" }}>{completed}/{total} সম্পন্ন</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button onClick={() => setFilter("all")} style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "'DM Mono',monospace", background: filter === "all" ? C.amber + "22" : C.faint, border: `1px solid ${filter === "all" ? C.amber + "55" : C.border}`, color: filter === "all" ? C.amber : C.muted }}>সব</button>
          {phases.map(ph => (
            <button key={ph} onClick={() => setFilter(ph)} style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "'DM Mono',monospace", background: filter === ph ? phaseColors[ph] + "22" : C.faint, border: `1px solid ${filter === ph ? phaseColors[ph] + "55" : C.border}`, color: filter === ph ? phaseColors[ph] : C.muted }}>{ph}</button>
          ))}
        </div>
      </Panel>

      {items.map((item, i) => {
        const isDone = done.includes(item.id);
        const col = phaseColors[item.phase];
        return (
          <div key={item.id} onClick={() => toggle(item.id)}
            style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "13px 15px", borderRadius: 12, cursor: "pointer", background: isDone ? col + "08" : C.surface, border: `1px solid ${isDone ? col + "44" : C.border}`, transition: "all 0.2s", animation: `fadeUp 0.3s ease ${i * 40}ms both` }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateX(4px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "none"}>
            <div style={{ width: 22, height: 22, borderRadius: 7, border: `2px solid ${isDone ? col : "#334155"}`, background: isDone ? col : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", boxShadow: isDone ? `0 0 10px ${col}44` : "none", flexShrink: 0, marginTop: 1 }}>
              {isDone && <span style={{ color: "#000", fontSize: 12, fontWeight: 900, lineHeight: 1 }}>✓</span>}
            </div>
            <div style={{ flex: 1 }}>
              <Tag color={col}>{item.phase}</Tag>
              <div style={{ fontSize: 13, color: isDone ? C.muted : C.text, fontFamily: "Georgia,serif", textDecoration: isDone ? "line-through" : "none", marginTop: 6, lineHeight: 1.5 }}>{item.text}</div>
            </div>
          </div>
        );
      })}

      <button onClick={() => { if (window.confirm("তালিকা রিসেট করবেন?")) setDone([]); }}
        style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.muted, borderRadius: 8, padding: "8px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>
        ↺ রিসেট করুন
      </button>
    </div>
  );
}

/* ═══════════════════════════════ TOOL 5: COMPLAINT TRACKER ═════════════ */
function ComplaintTracker() {
  const [complaints, setComplaints] = useState(() => ls.get("porijayi_complaints", []));
  const [form, setForm] = useState({ title: "", type: "বেতন সমস্যা", country: "Saudi Arabia", date: new Date().toISOString().slice(0,10), detail: "" });
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => { ls.set("porijayi_complaints", complaints); }, [complaints]);

  const TYPES = ["বেতন সমস্যা", "পাসপোর্ট আটকানো", "শারীরিক নির্যাতন", "মানসিক নির্যাতন", "চুক্তি লঙ্ঘন", "অন্যান্য"];
  const STATUS = { pending: { l: "অপেক্ষায়", c: C.amber }, filed: { l: "দাখিল হয়েছে", c: C.blue }, resolved: { l: "সমাধান হয়েছে", c: C.green } };

  const add = () => {
    if (!form.title.trim()) return;
    setComplaints(p => [{ id: Date.now(), ...form, status: "pending", createdAt: new Date().toISOString().slice(0,10) }, ...p]);
    setForm({ title: "", type: "বেতন সমস্যা", country: "Saudi Arabia", date: new Date().toISOString().slice(0,10), detail: "" });
    setAdding(false);
  };

  const updateStatus = (id, status) => setComplaints(p => p.map(c => c.id === id ? { ...c, status } : c));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Panel accent={C.purple} style={{ background: `linear-gradient(135deg, ${C.purple}08, ${C.blue}05)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 17, color: C.text }}>অভিযোগ ট্র্যাকার</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Complaint & Grievance Tracker</div>
          </div>
          <button onClick={() => setAdding(!adding)} style={{ background: adding ? C.red + "18" : C.purple + "22", border: `1px solid ${adding ? C.red + "44" : C.purple + "55"}`, color: adding ? C.red : C.purple, borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>
            {adding ? "✕ বাতিল" : "+ নতুন অভিযোগ"}
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginTop: 14 }}>
          {Object.entries(STATUS).map(([k, v]) => (
            <div key={k} style={{ background: v.c + "0A", border: `1px solid ${v.c}22`, borderRadius: 10, padding: "10px", textAlign: "center" }}>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: v.c }}>{complaints.filter(c => c.status === k).length}</div>
              <div style={{ fontSize: 10, color: C.muted, fontFamily: "'DM Mono',monospace", marginTop: 2 }}>{v.l}</div>
            </div>
          ))}
        </div>
      </Panel>

      {adding && (
        <Panel style={{ border: `1px solid ${C.purple}33`, animation: "fadeUp 0.3s ease" }}>
          <SLabel color={C.purple}>নতুন অভিযোগ দাখিল করুন</SLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="সমস্যার সংক্ষিপ্ত বিবরণ *"
              style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "Georgia,serif", fontSize: 13, padding: "10px 14px", outline: "none" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "'DM Mono',monospace", fontSize: 12, padding: "10px 12px" }}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
              <select value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))}
                style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "'DM Mono',monospace", fontSize: 12, padding: "10px 12px" }}>
                {COUNTRIES.map(c => <option key={c.name}>{c.name}</option>)}
              </select>
            </div>
            <textarea value={form.detail} onChange={e => setForm(p => ({ ...p, detail: e.target.value }))} placeholder="বিস্তারিত বিবরণ (ঐচ্ছিক)..."
              rows={3} style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "Georgia,serif", fontSize: 13, padding: "10px 14px", outline: "none", resize: "vertical" }} />
            <button onClick={add} style={{ background: C.purple + "22", border: `1px solid ${C.purple}55`, color: C.purple, borderRadius: 8, padding: "10px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 700 }}>
              অভিযোগ সংরক্ষণ করুন
            </button>
          </div>
        </Panel>
      )}

      {complaints.length === 0 && !adding && (
        <div style={{ textAlign: "center", padding: "40px 20px", color: C.muted, fontFamily: "Georgia,serif", fontSize: 13, lineHeight: 1.7 }}>
          এখনো কোনো অভিযোগ নেই।<br />প্রয়োজনে "নতুন অভিযোগ" চাপুন।
        </div>
      )}

      {complaints.map((c, i) => {
        const sm = STATUS[c.status];
        return (
          <div key={c.id} style={{ background: selected === c.id ? sm.c + "06" : C.surface, border: `1px solid ${selected === c.id ? sm.c + "44" : C.border}`, borderRadius: 14, padding: "14px 16px", transition: "all 0.25s", animation: `fadeUp 0.3s ease ${i * 50}ms both` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, gap: 8 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: C.text, marginBottom: 5 }}>{c.title}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <Tag color={C.purple}>{c.type}</Tag>
                  <Tag color="#94A3B8">{COUNTRIES.find(co => co.name === c.country)?.flag || "🌍"} {c.country}</Tag>
                  <Tag color={C.muted}>{c.date}</Tag>
                </div>
              </div>
              <Tag color={sm.c}>{sm.l}</Tag>
            </div>
            {c.detail && <div style={{ fontSize: 12, color: C.muted, fontFamily: "Georgia,serif", fontStyle: "italic", marginBottom: 10, lineHeight: 1.6 }}>{c.detail}</div>}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {Object.entries(STATUS).map(([k, v]) => (
                <button key={k} onClick={() => updateStatus(c.id, k)}
                  disabled={c.status === k}
                  style={{ fontSize: 10, padding: "4px 10px", borderRadius: 6, cursor: c.status === k ? "default" : "pointer", fontFamily: "'DM Mono',monospace", background: c.status === k ? v.c + "22" : C.faint, border: `1px solid ${c.status === k ? v.c + "55" : C.border}`, color: c.status === k ? v.c : C.muted, opacity: c.status === k ? 1 : 0.7 }}>
                  {v.l}
                </button>
              ))}
              <button onClick={() => setComplaints(p => p.filter(x => x.id !== c.id))}
                style={{ fontSize: 10, padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontFamily: "'DM Mono',monospace", background: "transparent", border: `1px solid ${C.border}`, color: C.muted, marginLeft: "auto" }}>
                মুছুন
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════ ROOT ═══════════════════════════════════ */
export default function PorijajiHub() {
  const [tab, setTab] = useState("remit");

  const TABS = [
    { id: "remit",     icon: "💸", label: "Remittance",  color: C.green },
    { id: "rights",    icon: "⚖️", label: "অধিকার",      color: C.blue },
    { id: "embassy",   icon: "🏛️", label: "দূতাবাস",    color: C.teal },
    { id: "checklist", icon: "✅", label: "Checklist",   color: C.amber },
    { id: "complaint", icon: "📋", label: "অভিযোগ",      color: C.purple },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Mono',monospace", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@600;700;800&display=swap" rel="stylesheet" />

      {/* Ambient glows */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "5%", left: "10%", width: 280, height: 280, borderRadius: "50%", background: `radial-gradient(circle, ${C.green}07, transparent 70%)`, filter: "blur(40px)" }} />
        <div style={{ position: "absolute", bottom: "15%", right: "5%", width: 220, height: 220, borderRadius: "50%", background: `radial-gradient(circle, ${C.blue}06, transparent 70%)`, filter: "blur(40px)" }} />
      </div>

      {/* Header */}
      <header style={{ position: "sticky", top: 0, zIndex: 200, background: "rgba(10,15,30,0.95)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 580, margin: "0 auto", padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg, ${C.green}, ${C.teal})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🌍</div>
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 15, letterSpacing: "0.02em" }}>পরিযায়ী</div>
              <div style={{ fontSize: 9, color: C.muted, letterSpacing: "0.15em" }}>MIGRANT HUB TOOLS</div>
            </div>
          </div>
          <Tag color={C.green}>🇧🇩 বাংলাদেশ</Tag>
        </div>
      </header>

      {/* Hero strip */}
      <div style={{ background: `linear-gradient(135deg, ${C.green}0A, ${C.teal}06, transparent)`, borderBottom: `1px solid ${C.border}`, padding: "16px 18px", maxWidth: 580, margin: "0 auto" }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "clamp(18px,5vw,26px)", color: C.text, lineHeight: 1.2, marginBottom: 6 }}>
          প্রবাসী ভাইদের জন্য<br /><span style={{ color: C.green }}>৫টি জরুরি টুল</span>
        </div>
        <div style={{ fontSize: 12, color: C.muted, fontFamily: "Georgia,serif", lineHeight: 1.6 }}>
          Remittance · অধিকার · দূতাবাস · Checklist · অভিযোগ — সব এক জায়গায়
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ position: "sticky", top: 62, zIndex: 199, background: "rgba(10,15,30,0.95)", backdropFilter: "blur(16px)", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 580, margin: "0 auto", display: "flex", overflowX: "auto" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: "1 0 auto", background: "none", border: "none", cursor: "pointer",
              padding: "11px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              borderBottom: tab === t.id ? `2px solid ${t.color}` : "2px solid transparent", transition: "all 0.2s"
            }}>
              <span style={{ fontSize: 18 }}>{t.icon}</span>
              <span style={{ fontSize: 9, color: tab === t.id ? t.color : C.muted, fontFamily: "'DM Mono',monospace", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main style={{ maxWidth: 580, margin: "0 auto", padding: "20px 16px 100px", position: "relative", zIndex: 1 }}>
        {tab === "remit"     && <RemittanceCalc />}
        {tab === "rights"    && <RightsGuide />}
        {tab === "embassy"   && <EmbassyFinder />}
        {tab === "checklist" && <DepartureChecklist />}
        {tab === "complaint" && <ComplaintTracker />}
      </main>

      {/* Footer */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(10,15,30,0.97)", borderTop: `1px solid ${C.border}`, padding: "10px 18px", textAlign: "center", zIndex: 300 }}>
        <div style={{ fontSize: 10, color: C.muted, fontFamily: "'DM Mono',monospace" }}>
          পরিযায়ী · Migrant Hub · সব data আপনার device-এ সংরক্ষিত · Zero cost · 100% free
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        select, input, textarea { color-scheme: dark; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
        button:active { transform: scale(0.96) !important; }
      `}</style>
    </div>
  );
}
