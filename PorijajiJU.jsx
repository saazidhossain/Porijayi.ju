import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════ STORAGE ════════════════════════════════ */
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const TODAY = new Date().toISOString().slice(0, 10);

/* ═══════════════════════════════ TOKENS ════════════════════════════════ */
const C = {
  bg: "#050E08",
  s1: "#0C1A10",
  s2: "#112317",
  border: "rgba(255,255,255,0.07)",
  border2: "rgba(255,255,255,0.13)",
  green: "#22C55E",
  teal: "#14B8A6",
  amber: "#F59E0B",
  red: "#EF4444",
  blue: "#3B82F6",
  purple: "#A78BFA",
  sky: "#38BDF8",
  text: "#F0FDF4",
  muted: "#6B7280",
  faint: "#0F1F14",
};

/* ═══════════════════════════════ DATA ══════════════════════════════════ */
const HALLS_MALE = ["আল বেরুনি হল","শহীদ সালাম-বরকত হল","মীর মশাররফ হোসেন হল","শেখ রাসেল হল","বঙ্গবন্ধু হল","শহীদ রফিক-জব্বার হল","আ.ফ.ম. কামালউদ্দিন হল","জাতির পিতা বঙ্গবন্ধু শেখ মুজিবুর রহমান হল"];
const HALLS_FEMALE = ["প্রীতিলতা হল","বেগম খালেদা জিয়া হল","বেগম সুফিয়া কামাল হল","জাহানারা ইমাম হল","বেগম ফজিলাতুন্নেছা মুজিব হল","শামসুন নাহার হল","ড. জোহা হল","নওয়াব ফয়জুন্নেছা চৌধুরানী হল"];
const DEPARTMENTS = ["পরিসংখ্যান","গণিত","পদার্থবিজ্ঞান","রসায়ন","কম্পিউটার সায়েন্স","IIT","অর্থনীতি","সমাজবিজ্ঞান","নৃবিজ্ঞান","দর্শন","বাংলা","ইংরেজি","ইতিহাস","ভূগোল","প্রাণিবিজ্ঞান","উদ্ভিদবিজ্ঞান","মাইক্রোবায়োলজি","বায়োকেমিস্ট্রি","আইন","IBA-JU","রিমোট সেন্সিং"];

const CANTEEN_ITEMS = [
  { id: "f1", name: "ভাত + ডাল + সবজি", price: 35, canteen: "TSC ক্যান্টিন", available: true, votes: 142 },
  { id: "f2", name: "ডিম ভাত", price: 45, canteen: "TSC ক্যান্টিন", available: true, votes: 98 },
  { id: "f3", name: "মুরগি ভাত", price: 70, canteen: "হল ক্যান্টিন", available: true, votes: 87 },
  { id: "f4", name: "খিচুড়ি", price: 25, canteen: "TSC ক্যান্টিন", available: false, votes: 201 },
  { id: "f5", name: "পরোটা + ভাজি", price: 20, canteen: "নতুন ক্যাফেটেরিয়া", available: true, votes: 156 },
  { id: "f6", name: "চা", price: 8, canteen: "সব ক্যান্টিন", available: true, votes: 312 },
  { id: "f7", name: "সিঙ্গারা", price: 10, canteen: "TSC ক্যান্টিন", available: true, votes: 178 },
  { id: "f8", name: "বিরিয়ানি", price: 90, canteen: "নতুন ক্যাফেটেরিয়া", available: false, votes: 267 },
];

const SPOTS = [
  { id: "s1", name: "লেকের পাড়", type: "পড়ার জায়গা", icon: "🏞️", desc: "শান্ত পরিবেশ, সকালে পাখির ডাক। পরীক্ষার আগে গ্রুপ স্টাডির জন্য পারফেক্ট।", rating: 4.8, open: "ভোর ৫টা - রাত ৯টা" },
  { id: "s2", name: "কেন্দ্রীয় লাইব্রেরি", type: "পড়ার জায়গা", icon: "📚", desc: "১,২০,০০০+ বই। AC রুম আছে। পরীক্ষার সিজনে সিট পাওয়া কঠিন।", rating: 4.5, open: "সকাল ৮টা - রাত ৮টা" },
  { id: "s3", name: "TSC মাঠ", type: "আড্ডা", icon: "⛺", desc: "বন্ধুদের সাথে আড্ডা, সন্ধ্যায় বসার জন্য সেরা। শীতকালে জমজমাট।", rating: 4.7, open: "সবসময়" },
  { id: "s4", name: "বোটানিক্যাল গার্ডেন", type: "প্রকৃতি", icon: "🌿", desc: "পরিযায়ী পাখি দেখার সেরা জায়গা। শীতকালে ভোরে আসুন।", rating: 4.9, open: "ভোর ৬টা - বিকাল ৬টা" },
  { id: "s5", name: "মুরাদ চত্বর", type: "আড্ডা", icon: "🎭", desc: "সাংস্কৃতিক কার্যক্রমের কেন্দ্র। রাজনৈতিক আলোচনা ও আড্ডার প্রাণকেন্দ্র।", rating: 4.6, open: "সবসময়" },
  { id: "s6", name: "উন্মুক্ত মঞ্চ", type: "সাংস্কৃতিক", icon: "🎪", desc: "দেশের প্রথম Open Air Theatre। সন্ধ্যায় প্রোগ্রাম দেখতে আসুন।", rating: 4.7, open: "ইভেন্ট অনুযায়ী" },
  { id: "s7", name: "সুইমিং পুল", type: "খেলাধুলা", icon: "🏊", desc: "সকাল ও বিকালে ব্যাটিং স্লট পাওয়া যায়। Student ID লাগবে।", rating: 4.2, open: "সকাল ৭টা - দুপুর ১টা, বিকাল ৩টা - সন্ধ্যা ৭টা" },
  { id: "s8", name: "জিমনেশিয়াম", type: "খেলাধুলা", icon: "💪", desc: "ফ্রি ওয়ার্কআউট জোন। বক্সিং, ব্যাডমিন্টন, টেবিল টেনিস আছে।", rating: 4.3, open: "সকাল ৬টা - রাত ১০টা" },
];

const RESOURCES = [
  { id: "r1", type: "নোট", dept: "কম্পিউটার সায়েন্স", title: "Data Structure Final Notes", year: "3rd", uploader: "রাহুল হাসান", size: "2.4MB", downloads: 234, date: "2026-03-15" },
  { id: "r2", type: "প্রশ্নপত্র", dept: "গণিত", title: "Calculus Mid-term 2025", year: "1st", uploader: "নাফিসা আক্তার", size: "1.1MB", downloads: 456, date: "2026-02-20" },
  { id: "r3", type: "নোট", dept: "পদার্থবিজ্ঞান", title: "Quantum Mechanics সম্পূর্ণ নোট", year: "4th", uploader: "তানভীর আহমেদ", size: "5.7MB", downloads: 189, date: "2026-03-01" },
  { id: "r4", type: "প্রশ্নপত্র", dept: "অর্থনীতি", title: "Macro Economics Final 2025", year: "2nd", uploader: "সাদিয়া ইসলাম", size: "890KB", downloads: 312, date: "2026-01-10" },
  { id: "r5", type: "সিলেবাস", dept: "IBA-JU", title: "BBA সম্পূর্ণ সিলেবাস ২০২৪-২৫", year: "সব", uploader: "ফারহান মাহমুদ", size: "340KB", downloads: 678, date: "2025-12-05" },
  { id: "r6", type: "নোট", dept: "ইংরেজি", title: "Literary Theory Short Notes", year: "3rd", uploader: "মাহফুজা বেগম", size: "1.8MB", downloads: 145, date: "2026-03-20" },
];

const LOST_ITEMS = [
  { id: "l1", type: "হারানো", title: "নীল রঙের ব্যাগ", desc: "আল বেরুনি হলের সামনে হারিয়েছি। ভেতরে laptop charger ও বই আছে।", contact: "01712-345678", date: "2026-04-02", hall: "আল বেরুনি হল", icon: "🎒", color: C.red },
  { id: "l2", type: "পাওয়া গেছে", title: "Student ID Card", desc: "লাইব্রেরিতে পেয়েছি। নাম: আবির হোসেন, CSE 3rd year।", contact: "01811-234567", date: "2026-04-01", hall: "কেন্দ্রীয় লাইব্রেরি", icon: "🪪", color: C.green },
  { id: "l3", type: "হারানো", title: "কালো রঙের ছাতা", desc: "TSC ক্যান্টিনে রেখে এসেছি। হাতলে লাল ফিতা আছে।", contact: "01912-456789", date: "2026-03-30", hall: "TSC এলাকা", icon: "☂️", color: C.amber },
];

const MENTAL_TIPS = [
  { icon: "🌬️", title: "Box Breathing", time: "৫ মিনিট", desc: "৪ সেকেন্ড শ্বাস নিন → ৪ সেকেন্ড ধরে রাখুন → ৪ সেকেন্ড ছাড়ুন → ৪ সেকেন্ড অপেক্ষা করুন। পরীক্ষার আগে অ্যাংজাইটি কমায়।", color: C.teal },
  { icon: "🚶", title: "লেকের পাড়ে হাঁটা", time: "১৫ মিনিট", desc: "প্রকৃতির মাঝে হাঁটলে cortisol কমে। JU-র লেক ও পাখির শব্দ natural therapy।", color: C.green },
  { icon: "📓", title: "জার্নালিং", time: "১০ মিনিট", desc: "রাতে ঘুমানোর আগে মনের কথা লিখুন। anxiety কমাতে সবচেয়ে effective পদ্ধতি।", color: C.purple },
  { icon: "🤝", title: "বন্ধুর সাথে কথা বলুন", time: "যেকোনো সময়", desc: "হলের roommate বা বিভাগের বন্ধুর সাথে কথা বলুন। একা থাকবেন না।", color: C.amber },
  { icon: "📞", title: "SCGC Counseling", time: "TSC-তে", desc: "JU-র Students Counselling Center বিনামূল্যে সেবা দেয়। লজ্জা নেই — সাহায্য নিন।", color: C.blue },
];

const MOOD_OPTIONS = [
  { v: 5, label: "দারুণ!", icon: "😄", color: C.green },
  { v: 4, label: "ভালো", icon: "🙂", color: C.teal },
  { v: 3, label: "ঠিকঠাক", icon: "😐", color: C.amber },
  { v: 2, label: "একটু খারাপ", icon: "😟", color: "#F97316" },
  { v: 1, label: "খুব খারাপ", icon: "😞", color: C.red },
];

/* ═══════════════════════════════ MICRO UI ══════════════════════════════ */
const Tag = ({ color, children, sm }) => (
  <span style={{ fontSize: sm ? 9 : 10, color, background: color + "14", border: `1px solid ${color}28`, borderRadius: 20, padding: sm ? "1px 7px" : "2px 9px", fontFamily: "'DM Mono',monospace", whiteSpace: "nowrap" }}>{children}</span>
);

const Card = ({ children, style = {}, accent, onClick, hover }) => {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => hover && setHov(true)} onMouseLeave={() => hover && setHov(false)}
      style={{ background: hov ? (accent ? accent + "0C" : "rgba(255,255,255,0.04)") : C.s1, border: `1px solid ${accent && hov ? accent + "44" : C.border}`, borderRadius: 14, padding: "16px 18px", transition: "all 0.25s", cursor: onClick ? "pointer" : "default", ...style }}>
      {children}
    </div>
  );
};

const SLabel = ({ children, color = C.muted }) => (
  <div style={{ fontSize: 9, color, letterSpacing: "0.18em", fontFamily: "'DM Mono',monospace", marginBottom: 10, textTransform: "uppercase" }}>{children}</div>
);

const RatingStars = ({ rating }) => (
  <span style={{ fontSize: 11, color: C.amber }}>{"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))} <span style={{ color: C.muted, fontSize: 10 }}>{rating}</span></span>
);

const AnimBar = ({ val, color, h = 5, delay = 0 }) => {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(Math.min(val, 100)), 250 + delay); return () => clearTimeout(t); }, [val]);
  return (
    <div style={{ height: h, background: "rgba(255,255,255,0.06)", borderRadius: h, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${w}%`, background: `linear-gradient(90deg,${color}77,${color})`, transition: "width 1.1s cubic-bezier(.16,1,.3,1)", boxShadow: `0 0 8px ${color}44` }} />
    </div>
  );
};

/* ═══════════════════════════════ TOOL 1: CANTEEN & FOOD ════════════════ */
function CanteenTool() {
  const [votes, setVotes] = useState(() => ls.get("ju_canteen_votes", {}));
  const [filter, setFilter] = useState("সব");
  const [myVotes, setMyVotes] = useState(() => ls.get("ju_my_votes", []));

  useEffect(() => { ls.set("ju_canteen_votes", votes); }, [votes]);
  useEffect(() => { ls.set("ju_my_votes", myVotes); }, [myVotes]);

  const voteItem = (id) => {
    if (myVotes.includes(id)) return;
    setMyVotes(p => [...p, id]);
    setVotes(p => ({ ...p, [id]: (p[id] || 0) + 1 }));
  };

  const canteens = ["সব", "TSC ক্যান্টিন", "হল ক্যান্টিন", "নতুন ক্যাফেটেরিয়া"];
  const items = filter === "সব" ? CANTEEN_ITEMS : CANTEEN_ITEMS.filter(i => i.canteen === filter);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card accent={C.amber} style={{ background: `linear-gradient(135deg,${C.amber}08,${C.green}06)` }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 28 }}>🍽️</span>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>ক্যান্টিন মেনু ও ভোট</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>আজকের খাবারের তালিকা ও আপনার মতামত</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {canteens.map(c => (
            <button key={c} onClick={() => setFilter(c)} style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "'DM Mono',monospace", background: filter === c ? C.amber + "22" : C.faint, border: `1px solid ${filter === c ? C.amber + "55" : C.border}`, color: filter === c ? C.amber : C.muted, transition: "all 0.2s" }}>{c}</button>
          ))}
        </div>
      </Card>

      {items.map((item, i) => {
        const extraVotes = votes[item.id] || 0;
        const total = item.votes + extraVotes;
        const voted = myVotes.includes(item.id);
        return (
          <Card key={item.id} style={{ animation: `fadeUp 0.3s ease ${i * 50}ms both` }} accent={item.available ? C.green : C.red} hover>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: item.available ? C.text : C.muted, marginBottom: 5 }}>{item.name}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <Tag color={C.teal}>{item.canteen}</Tag>
                  <Tag color={item.available ? C.green : C.red}>{item.available ? "✓ পাওয়া যাচ্ছে" : "✗ শেষ হয়েছে"}</Tag>
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 12 }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, color: C.amber }}>৳{item.price}</div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 10, color: C.muted, fontFamily: "'DM Mono',monospace" }}>জনপ্রিয়তা</span>
                  <span style={{ fontSize: 10, color: C.amber, fontFamily: "'DM Mono',monospace" }}>❤️ {total}</span>
                </div>
                <AnimBar val={Math.min((total / 350) * 100, 100)} color={C.amber} delay={i * 50} />
              </div>
              <button onClick={() => voteItem(item.id)} disabled={voted || !item.available}
                style={{ flexShrink: 0, background: voted ? C.green + "18" : item.available ? C.amber + "18" : "rgba(255,255,255,0.04)", border: `1px solid ${voted ? C.green + "44" : item.available ? C.amber + "44" : C.border}`, color: voted ? C.green : item.available ? C.amber : C.muted, borderRadius: 8, padding: "6px 12px", cursor: voted || !item.available ? "default" : "pointer", fontFamily: "'DM Mono',monospace", fontSize: 10, transition: "all 0.2s" }}>
                {voted ? "❤️ Voted" : "পছন্দ করুন"}
              </button>
            </div>
          </Card>
        );
      })}

      <Card style={{ border: `1px solid ${C.blue}22`, background: C.blue + "06" }}>
        <SLabel color={C.blue}>💡 টিপস</SLabel>
        <div style={{ fontSize: 12, color: "#94A3B8", fontFamily: "Georgia,serif", lineHeight: 1.8 }}>
          TSC ক্যান্টিনে দুপুর ১২:৩০-১:৩০ সবচেয়ে ভিড় থাকে। ১১:৪৫ বা ২টার পরে গেলে লম্বা লাইন এড়ানো যায়। হলের ক্যান্টিনে রাতের খাবার ৮টার মধ্যে শেষ হয়ে যায়।
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════ TOOL 2: CAMPUS SPOTS ═════════════════ */
function CampusSpots() {
  const [typeFilter, setTypeFilter] = useState("সব");
  const [selected, setSelected] = useState(null);
  const [visited, setVisited] = useState(() => ls.get("ju_visited", []));
  useEffect(() => { ls.set("ju_visited", visited); }, [visited]);

  const types = ["সব", "পড়ার জায়গা", "আড্ডা", "প্রকৃতি", "সাংস্কৃতিক", "খেলাধুলা"];
  const typeColors = { "পড়ার জায়গা": C.blue, "আড্ডা": C.purple, "প্রকৃতি": C.green, "সাংস্কৃতিক": C.amber, "খেলাধুলা": C.red };
  const filtered = typeFilter === "সব" ? SPOTS : SPOTS.filter(s => s.type === typeFilter);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card accent={C.green} style={{ background: `linear-gradient(135deg,${C.green}08,${C.teal}06)` }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 28 }}>🗺️</span>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>ক্যাম্পাস গাইড</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>JU-র সেরা জায়গাগুলো আবিষ্কার করুন</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {types.map(t => {
            const col = typeColors[t] || C.green;
            return (
              <button key={t} onClick={() => setTypeFilter(t)} style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20, cursor: "pointer", fontFamily: "'DM Mono',monospace", background: typeFilter === t ? col + "22" : C.faint, border: `1px solid ${typeFilter === t ? col + "55" : C.border}`, color: typeFilter === t ? col : C.muted, transition: "all 0.2s" }}>{t}</button>
            );
          })}
        </div>
        <div style={{ marginTop: 12, fontSize: 11, color: C.muted }}>
          ✅ {visited.length}/{SPOTS.length} জায়গা visit করেছেন
        </div>
        <AnimBar val={(visited.length / SPOTS.length) * 100} color={C.green} h={4} />
      </Card>

      {filtered.map((spot, i) => {
        const col = typeColors[spot.type] || C.green;
        const isVisited = visited.includes(spot.id);
        const isSel = selected === spot.id;
        return (
          <Card key={spot.id} accent={col} hover onClick={() => setSelected(isSel ? null : spot.id)}
            style={{ border: `1px solid ${isSel ? col + "55" : isVisited ? col + "22" : C.border}`, animation: `fadeUp 0.3s ease ${i * 50}ms both` }}>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: col + "15", border: `1px solid ${col}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{spot.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, gap: 6 }}>
                  <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: C.text }}>{spot.name}</span>
                  {isVisited && <Tag color={C.green} sm>✓ গেছি</Tag>}
                </div>
                <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                  <Tag color={col}>{spot.type}</Tag>
                  <RatingStars rating={spot.rating} />
                </div>
                <div style={{ fontSize: 11, color: C.muted, fontFamily: "'DM Mono',monospace" }}>⏰ {spot.open}</div>
              </div>
            </div>

            {isSel && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.border}`, animation: "fadeUp 0.2s ease" }}>
                <p style={{ fontSize: 12, color: "#94A3B8", fontFamily: "Georgia,serif", lineHeight: 1.7, marginBottom: 12 }}>{spot.desc}</p>
                <button onClick={e => { e.stopPropagation(); setVisited(p => isVisited ? p.filter(x => x !== spot.id) : [...p, spot.id]); }}
                  style={{ background: isVisited ? C.red + "14" : col + "18", border: `1px solid ${isVisited ? C.red + "44" : col + "55"}`, color: isVisited ? C.red : col, borderRadius: 8, padding: "7px 16px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11, transition: "all 0.2s" }}>
                  {isVisited ? "✕ বাদ দিন" : "✓ Visit করেছি"}
                </button>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════ TOOL 3: RESOURCE BANK ════════════════ */
function ResourceBank() {
  const [resources, setResources] = useState(() => ls.get("ju_resources", RESOURCES));
  const [deptFilter, setDeptFilter] = useState("সব");
  const [typeFilter, setTypeFilter] = useState("সব");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: "", dept: "কম্পিউটার সায়েন্স", type: "নোট", year: "1st", uploader: "" });
  const [downloads, setDownloads] = useState(() => ls.get("ju_downloads", {}));

  useEffect(() => { ls.set("ju_resources", resources); }, [resources]);
  useEffect(() => { ls.set("ju_downloads", downloads); }, [downloads]);

  const types = ["সব", "নোট", "প্রশ্নপত্র", "সিলেবাস"];
  const typeColors = { "নোট": C.blue, "প্রশ্নপত্র": C.amber, "সিলেবাস": C.purple };
  const depts = ["সব", ...new Set(resources.map(r => r.dept))];
  const filtered = resources.filter(r => (deptFilter === "সব" || r.dept === deptFilter) && (typeFilter === "সব" || r.type === typeFilter));

  const addResource = () => {
    if (!form.title.trim() || !form.uploader.trim()) return;
    const newR = { id: "r" + Date.now(), ...form, size: "N/A", downloads: 0, date: TODAY };
    setResources(p => [newR, ...p]);
    setForm({ title: "", dept: "কম্পিউটার সায়েন্স", type: "নোট", year: "1st", uploader: "" });
    setAdding(false);
  };

  const handleDownload = (id) => {
    setDownloads(p => ({ ...p, [id]: (p[id] || 0) + 1 }));
    setResources(prev => prev.map(r => r.id === id ? { ...r, downloads: r.downloads + 1 } : r));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card accent={C.blue} style={{ background: `linear-gradient(135deg,${C.blue}08,${C.purple}06)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <span style={{ fontSize: 28 }}>📂</span>
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>রিসোর্স ব্যাংক</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>নোট, প্রশ্নপত্র, সিলেবাস শেয়ার করুন</div>
            </div>
          </div>
          <button onClick={() => setAdding(!adding)} style={{ background: adding ? C.red + "18" : C.blue + "22", border: `1px solid ${adding ? C.red + "44" : C.blue + "55"}`, color: adding ? C.red : C.blue, borderRadius: 8, padding: "7px 12px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 10 }}>
            {adding ? "✕ বাতিল" : "+ যোগ করুন"}
          </button>
        </div>

        {/* Type filter */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
          {types.map(t => <button key={t} onClick={() => setTypeFilter(t)} style={{ fontSize: 10, padding: "4px 10px", borderRadius: 20, cursor: "pointer", fontFamily: "'DM Mono',monospace", background: typeFilter === t ? (typeColors[t] || C.blue) + "22" : C.faint, border: `1px solid ${typeFilter === t ? (typeColors[t] || C.blue) + "55" : C.border}`, color: typeFilter === t ? (typeColors[t] || C.blue) : C.muted }}>{t}</button>)}
        </div>

        {/* Dept filter */}
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
          {depts.slice(0, 8).map(d => <button key={d} onClick={() => setDeptFilter(d)} style={{ fontSize: 10, padding: "4px 10px", borderRadius: 20, cursor: "pointer", fontFamily: "'DM Mono',monospace", background: deptFilter === d ? C.teal + "22" : C.faint, border: `1px solid ${deptFilter === d ? C.teal + "44" : C.border}`, color: deptFilter === d ? C.teal : C.muted, whiteSpace: "nowrap" }}>{d}</button>)}
        </div>
      </Card>

      {/* Add form */}
      {adding && (
        <Card style={{ border: `1px solid ${C.blue}33`, animation: "fadeUp 0.3s ease" }}>
          <SLabel color={C.blue}>নতুন রিসোর্স শেয়ার করুন</SLabel>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="ফাইলের নাম / বিষয় *"
              style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "Georgia,serif", fontSize: 13, padding: "9px 13px", outline: "none" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[
                { val: form.type, key: "type", opts: ["নোট", "প্রশ্নপত্র", "সিলেবাস"] },
                { val: form.year, key: "year", opts: ["1st", "2nd", "3rd", "4th", "Masters", "সব"] },
              ].map(sel => (
                <select key={sel.key} value={sel.val} onChange={e => setForm(p => ({ ...p, [sel.key]: e.target.value }))}
                  style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "'DM Mono',monospace", fontSize: 11, padding: "9px 10px" }}>
                  {sel.opts.map(o => <option key={o}>{o}</option>)}
                </select>
              ))}
              <select value={form.dept} onChange={e => setForm(p => ({ ...p, dept: e.target.value }))}
                style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "'DM Mono',monospace", fontSize: 11, padding: "9px 10px" }}>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <input value={form.uploader} onChange={e => setForm(p => ({ ...p, uploader: e.target.value }))} placeholder="আপনার নাম *"
              style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "Georgia,serif", fontSize: 13, padding: "9px 13px", outline: "none" }} />
            <button onClick={addResource} style={{ background: C.blue + "22", border: `1px solid ${C.blue}55`, color: C.blue, borderRadius: 8, padding: "9px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11, fontWeight: 700 }}>
              শেয়ার করুন
            </button>
          </div>
        </Card>
      )}

      {filtered.length === 0 && <div style={{ textAlign: "center", padding: "30px", color: C.muted, fontSize: 12, fontFamily: "Georgia,serif" }}>এই ফিল্টারে কোনো রিসোর্স নেই।</div>}

      {filtered.map((r, i) => {
        const tc = typeColors[r.type] || C.blue;
        return (
          <Card key={r.id} accent={tc} hover style={{ animation: `fadeUp 0.3s ease ${i * 50}ms both` }}>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: tc + "15", border: `1px solid ${tc}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                {r.type === "নোট" ? "📝" : r.type === "প্রশ্নপত্র" ? "📋" : "📄"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: C.text, marginBottom: 6, lineHeight: 1.3 }}>{r.title}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  <Tag color={tc}>{r.type}</Tag>
                  <Tag color={C.teal}>{r.dept}</Tag>
                  <Tag color="#94A3B8">{r.year} year</Tag>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 10, color: C.muted, fontFamily: "'DM Mono',monospace" }}>
                    👤 {r.uploader} · 📥 {r.downloads + (downloads[r.id] || 0)} downloads
                  </div>
                  <button onClick={() => handleDownload(r.id)}
                    style={{ background: tc + "18", border: `1px solid ${tc}44`, color: tc, borderRadius: 7, padding: "5px 12px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 10, transition: "all 0.2s" }}>
                    ⬇ ডাউনলোড
                  </button>
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════ TOOL 4: LOST & FOUND ═════════════════ */
function LostFound() {
  const [items, setItems] = useState(() => ls.get("ju_lost", LOST_ITEMS));
  const [filter, setFilter] = useState("সব");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ type: "হারানো", title: "", desc: "", contact: "", hall: HALLS_MALE[0], icon: "🎒" });
  useEffect(() => { ls.set("ju_lost", items); }, [items]);

  const ICONS = ["🎒","📱","💻","🔑","🪪","☂️","👓","📚","🎧","👜","⌚","💳"];
  const filtered = filter === "সব" ? items : items.filter(i => i.type === filter);

  const addItem = () => {
    if (!form.title.trim()) return;
    setItems(p => [{ id: "l" + Date.now(), ...form, date: TODAY, color: form.type === "হারানো" ? C.red : C.green }, ...p]);
    setForm({ type: "হারানো", title: "", desc: "", contact: "", hall: HALLS_MALE[0], icon: "🎒" });
    setAdding(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card accent={C.amber} style={{ background: `linear-gradient(135deg,${C.amber}08,${C.red}06)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <span style={{ fontSize: 28 }}>🔍</span>
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>হারানো ও পাওয়া</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Lost & Found — JU Campus</div>
            </div>
          </div>
          <button onClick={() => setAdding(!adding)} style={{ background: adding ? C.red + "18" : C.amber + "22", border: `1px solid ${adding ? C.red + "44" : C.amber + "55"}`, color: adding ? C.red : C.amber, borderRadius: 8, padding: "7px 12px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 10 }}>
            {adding ? "✕ বাতিল" : "+ পোস্ট করুন"}
          </button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["সব", "হারানো", "পাওয়া গেছে"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ flex: 1, fontSize: 11, padding: "7px", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Mono',monospace", background: filter === f ? (f === "হারানো" ? C.red : f === "পাওয়া গেছে" ? C.green : C.amber) + "22" : C.faint, border: `1px solid ${filter === f ? (f === "হারানো" ? C.red : f === "পাওয়া গেছে" ? C.green : C.amber) + "55" : C.border}`, color: filter === f ? (f === "হারানো" ? C.red : f === "পাওয়া গেছে" ? C.green : C.amber) : C.muted }}>{f}</button>
          ))}
        </div>
      </Card>

      {adding && (
        <Card style={{ border: `1px solid ${C.amber}33`, animation: "fadeUp 0.3s ease" }}>
          <SLabel color={C.amber}>নতুন পোস্ট যোগ করুন</SLabel>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <button onClick={() => setForm(p => ({ ...p, type: "হারানো" }))} style={{ flex: 1, padding: "8px", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11, background: form.type === "হারানো" ? C.red + "18" : C.faint, border: `1px solid ${form.type === "হারানো" ? C.red + "44" : C.border}`, color: form.type === "হারানো" ? C.red : C.muted }}>হারিয়েছি</button>
            <button onClick={() => setForm(p => ({ ...p, type: "পাওয়া গেছে" }))} style={{ flex: 1, padding: "8px", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11, background: form.type === "পাওয়া গেছে" ? C.green + "18" : C.faint, border: `1px solid ${form.type === "পাওয়া গেছে" ? C.green + "44" : C.border}`, color: form.type === "পাওয়া গেছে" ? C.green : C.muted }}>পেয়েছি</button>
          </div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontSize: 10, color: C.muted, marginBottom: 6, fontFamily: "'DM Mono',monospace" }}>আইকন বেছে নিন</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {ICONS.map(ic => <button key={ic} onClick={() => setForm(p => ({ ...p, icon: ic }))} style={{ width: 34, height: 34, borderRadius: 8, cursor: "pointer", fontSize: 18, background: form.icon === ic ? "rgba(255,255,255,0.15)" : C.faint, border: `1px solid ${form.icon === ic ? C.border2 : C.border}` }}>{ic}</button>)}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="জিনিসের নাম *" style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "Georgia,serif", fontSize: 13, padding: "9px 13px", outline: "none" }} />
            <textarea value={form.desc} onChange={e => setForm(p => ({ ...p, desc: e.target.value }))} placeholder="বিস্তারিত বিবরণ..." rows={2} style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "Georgia,serif", fontSize: 13, padding: "9px 13px", outline: "none", resize: "vertical" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input value={form.contact} onChange={e => setForm(p => ({ ...p, contact: e.target.value }))} placeholder="যোগাযোগ নম্বর" style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "'DM Mono',monospace", fontSize: 12, padding: "9px 12px", outline: "none" }} />
              <select value={form.hall} onChange={e => setForm(p => ({ ...p, hall: e.target.value }))} style={{ background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 8, color: C.text, fontFamily: "'DM Mono',monospace", fontSize: 11, padding: "9px 10px" }}>
                {[...HALLS_MALE, ...HALLS_FEMALE, "TSC এলাকা", "কেন্দ্রীয় লাইব্রেরি", "বোটানিক্যাল গার্ডেন"].map(h => <option key={h}>{h}</option>)}
              </select>
            </div>
            <button onClick={addItem} style={{ background: C.amber + "22", border: `1px solid ${C.amber}55`, color: C.amber, borderRadius: 8, padding: "9px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11, fontWeight: 700 }}>পোস্ট করুন</button>
          </div>
        </Card>
      )}

      {filtered.map((item, i) => (
        <Card key={item.id} accent={item.color} style={{ animation: `fadeUp 0.3s ease ${i * 60}ms both`, border: `1px solid ${item.color}33` }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: item.color + "15", border: `1px solid ${item.color}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{item.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, gap: 6 }}>
                <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: C.text }}>{item.title}</span>
                <Tag color={item.color}>{item.type}</Tag>
              </div>
              <p style={{ fontSize: 12, color: "#94A3B8", fontFamily: "Georgia,serif", lineHeight: 1.6, marginBottom: 8 }}>{item.desc}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <Tag color={C.teal}>{item.hall}</Tag>
                <Tag color="#475569">{item.date}</Tag>
                {item.contact && (
                  <a href={`tel:${item.contact}`} style={{ fontSize: 10, color: C.green, background: C.green + "12", border: `1px solid ${C.green}28`, borderRadius: 20, padding: "2px 9px", textDecoration: "none", fontFamily: "'DM Mono',monospace" }}>
                    📞 {item.contact}
                  </a>
                )}
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ═══════════════════════════════ TOOL 5: MENTAL HEALTH ════════════════ */
function MentalHealth() {
  const [moodLog, setMoodLog] = useState(() => ls.get("ju_mood", []));
  const [journalEntry, setJournalEntry] = useState("");
  const [journalSaved, setJournalSaved] = useState(() => ls.get("ju_journal", []));
  const [selectedTip, setSelectedTip] = useState(null);
  const [breathPhase, setBreathPhase] = useState(null);
  const [breathCount, setBreathCount] = useState(0);
  const breathRef = useRef(null);

  useEffect(() => { ls.set("ju_mood", moodLog); }, [moodLog]);
  useEffect(() => { ls.set("ju_journal", journalSaved); }, [journalSaved]);

  const logMood = (v) => {
    const entry = { v, date: TODAY, time: new Date().toLocaleTimeString("en-BD", { hour: "2-digit", minute: "2-digit" }) };
    setMoodLog(p => [entry, ...p].slice(0, 30));
  };

  const saveJournal = () => {
    if (!journalEntry.trim()) return;
    setJournalSaved(p => [{ text: journalEntry, date: TODAY, time: new Date().toLocaleTimeString() }, ...p].slice(0, 20));
    setJournalEntry("");
  };

  const startBreath = () => {
    if (breathPhase) { setBreathPhase(null); clearInterval(breathRef.current); return; }
    const phases = ["শ্বাস নিন", "ধরে রাখুন", "ছাড়ুন", "অপেক্ষা করুন"];
    let i = 0;
    setBreathPhase(phases[0]);
    setBreathCount(0);
    breathRef.current = setInterval(() => {
      i = (i + 1) % 4;
      setBreathPhase(phases[i]);
      if (i === 0) setBreathCount(c => c + 1);
    }, 4000);
  };
  useEffect(() => () => clearInterval(breathRef.current), []);

  const todayMood = moodLog.find(m => m.date === TODAY);
  const avgMood = moodLog.length ? (moodLog.slice(0, 7).reduce((s, m) => s + m.v, 0) / Math.min(moodLog.length, 7)).toFixed(1) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Hero */}
      <Card accent={C.purple} style={{ background: `linear-gradient(135deg,${C.purple}08,${C.blue}06)` }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 28 }}>🌿</span>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: C.text }}>মানসিক স্বাস্থ্য কোণ</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Depression ও anxiety JU-তে real — সাহায্য নিন, লুকাবেন না</div>
          </div>
        </div>
        {avgMood && <div style={{ fontSize: 11, color: C.purple, fontFamily: "'DM Mono',monospace" }}>গত ৭ দিনের গড় মুড: {avgMood}/5</div>}
      </Card>

      {/* Mood tracker */}
      <Card>
        <SLabel color={C.purple}>আজকে কেমন আছেন?</SLabel>
        <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
          {MOOD_OPTIONS.map(m => (
            <button key={m.v} onClick={() => logMood(m.v)}
              style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "10px 4px", borderRadius: 10, cursor: "pointer", background: todayMood?.v === m.v ? m.color + "22" : C.faint, border: `1px solid ${todayMood?.v === m.v ? m.color + "66" : C.border}`, transition: "all 0.2s" }}>
              <span style={{ fontSize: 22 }}>{m.icon}</span>
              <span style={{ fontSize: 9, color: todayMood?.v === m.v ? m.color : C.muted, fontFamily: "'DM Mono',monospace" }}>{m.label}</span>
            </button>
          ))}
        </div>
        {moodLog.length > 0 && (
          <div style={{ marginTop: 12, display: "flex", gap: 4 }}>
            {moodLog.slice(0, 7).reverse().map((m, i) => {
              const mo = MOOD_OPTIONS.find(x => x.v === m.v);
              return <div key={i} title={m.date} style={{ flex: 1, height: 8, borderRadius: 4, background: mo?.color || C.muted, opacity: 0.7 + i * 0.04 }} />;
            })}
          </div>
        )}
      </Card>

      {/* Box breathing */}
      <Card accent={C.teal} style={{ textAlign: "center" }}>
        <SLabel color={C.teal}>🌬️ বক্স ব্রিদিং — পরীক্ষার আগে অ্যাংজাইটি কমান</SLabel>
        <div style={{ position: "relative", width: 110, height: 110, margin: "0 auto 14px", borderRadius: 20, border: `2px solid ${breathPhase ? C.teal + "66" : C.border}`, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 4s ease", background: breathPhase ? C.teal + "0A" : "transparent" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: breathPhase ? C.teal : C.muted }}>{breathPhase || "প্রস্তুত?"}</div>
            {breathCount > 0 && <div style={{ fontSize: 10, color: C.muted, marginTop: 4 }}>{breathCount} cycle</div>}
          </div>
        </div>
        <button onClick={startBreath} style={{ background: breathPhase ? C.red + "18" : C.teal + "22", border: `1px solid ${breathPhase ? C.red + "44" : C.teal + "55"}`, color: breathPhase ? C.red : C.teal, borderRadius: 8, padding: "9px 24px", cursor: "pointer", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>
          {breathPhase ? "⏹ থামুন" : "▶ শুরু করুন"}
        </button>
      </Card>

      {/* Tips */}
      <div>
        <SLabel>💚 কার্যকর পরামর্শ</SLabel>
        {MENTAL_TIPS.map((tip, i) => (
          <Card key={i} accent={tip.color} hover onClick={() => setSelectedTip(selectedTip === i ? null : i)}
            style={{ marginBottom: 8, border: `1px solid ${selectedTip === i ? tip.color + "55" : C.border}`, animation: `fadeUp 0.3s ease ${i * 50}ms both` }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: 24 }}>{tip.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: C.text }}>{tip.title}</div>
                <Tag color={tip.color}>{tip.time}</Tag>
              </div>
              <span style={{ color: C.muted, transition: "transform 0.2s", display: "inline-block", transform: selectedTip === i ? "rotate(180deg)" : "none" }}>▾</span>
            </div>
            {selectedTip === i && <p style={{ marginTop: 10, fontSize: 12, color: "#94A3B8", fontFamily: "Georgia,serif", lineHeight: 1.7, paddingTop: 10, borderTop: `1px solid ${C.border}` }}>{tip.desc}</p>}
          </Card>
        ))}
      </div>

      {/* Journal */}
      <Card>
        <SLabel color={C.purple}>📓 গোপন জার্নাল — শুধু আপনার জন্য</SLabel>
        <textarea value={journalEntry} onChange={e => setJournalEntry(e.target.value)} placeholder="মনের কথা লিখুন... এখানে লেখা শুধু আপনার device-এ থাকবে।"
          rows={4} style={{ width: "100%", background: C.faint, border: `1px solid ${C.border2}`, borderRadius: 10, color: C.text, fontFamily: "Georgia,serif", fontSize: 13, padding: "12px 14px", outline: "none", resize: "vertical", lineHeight: 1.7 }} />
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button onClick={saveJournal} disabled={!journalEntry.trim()} style={{ flex: 1, background: journalEntry.trim() ? C.purple + "22" : "rgba(255,255,255,0.04)", border: `1px solid ${journalEntry.trim() ? C.purple + "55" : C.border}`, color: journalEntry.trim() ? C.purple : C.muted, borderRadius: 8, padding: "9px", cursor: journalEntry.trim() ? "pointer" : "default", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>
            💾 সংরক্ষণ করুন
          </button>
          {journalSaved.length > 0 && <Tag color={C.muted}>{journalSaved.length} এন্ট্রি</Tag>}
        </div>
        {journalSaved.slice(0, 2).map((j, i) => (
          <div key={i} style={{ marginTop: 8, padding: "10px 12px", background: C.faint, borderRadius: 8, border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 9, color: C.muted, marginBottom: 4, fontFamily: "'DM Mono',monospace" }}>{j.date} · {j.time}</div>
            <div style={{ fontSize: 12, color: "#94A3B8", fontFamily: "Georgia,serif", lineHeight: 1.6 }}>{j.text.slice(0, 100)}{j.text.length > 100 ? "..." : ""}</div>
          </div>
        ))}
      </Card>

      {/* Crisis support */}
      <Card style={{ border: `1px solid ${C.red}22`, background: C.red + "05" }}>
        <SLabel color={C.red}>🆘 সাহায্য দরকার হলে</SLabel>
        <div style={{ fontSize: 12, color: "#94A3B8", fontFamily: "Georgia,serif", lineHeight: 1.8 }}>
          <strong style={{ color: C.text }}>SCGC (JU):</strong> TSC ভবন, ১ম তলা · বিনামূল্যে কাউন্সেলিং<br/>
          <strong style={{ color: C.text }}>Kaan Pete Roi:</strong> 01779-554391 (রাত ৮টা - ভোর ২টা)<br/>
          <strong style={{ color: C.text }}>Moner Bondhu:</strong> 01779-110636<br/>
          <strong style={{ color: C.text }}>National Crisis:</strong> 16789
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════ ROOT APP ══════════════════════════════ */
export default function JUHub() {
  const [tab, setTab] = useState("canteen");

  const TABS = [
    { id: "canteen",   icon: "🍽️", label: "ক্যান্টিন",  color: C.amber },
    { id: "campus",    icon: "🗺️", label: "ক্যাম্পাস",  color: C.green },
    { id: "resources", icon: "📂", label: "রিসোর্স",    color: C.blue },
    { id: "lost",      icon: "🔍", label: "হারানো",     color: C.red },
    { id: "mental",    icon: "🌿", label: "মানসিক",     color: C.purple },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Mono', monospace", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@600;700;800&display=swap" rel="stylesheet" />

      {/* Ambient */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "8%", right: "15%", width: 260, height: 260, borderRadius: "50%", background: `radial-gradient(circle,${C.green}06,transparent 70%)`, filter: "blur(50px)" }} />
        <div style={{ position: "absolute", bottom: "20%", left: "5%", width: 200, height: 200, borderRadius: "50%", background: `radial-gradient(circle,${C.purple}05,transparent 70%)`, filter: "blur(40px)" }} />
      </div>

      {/* Header */}
      <header style={{ position: "sticky", top: 0, zIndex: 200, background: "rgba(5,14,8,0.96)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 580, margin: "0 auto", padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg,${C.green},${C.teal})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🏫</div>
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 15 }}>পরিযায়ী <span style={{ color: C.green }}>JU</span></div>
              <div style={{ fontSize: 9, color: C.muted, letterSpacing: "0.12em" }}>JAHANGIRNAGAR UNIVERSITY HUB</div>
            </div>
          </div>
          <Tag color={C.green}>১২,৯৩৮+ শিক্ষার্থী</Tag>
        </div>
      </header>

      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg,${C.green}08,${C.teal}05,transparent)`, borderBottom: `1px solid ${C.border}`, padding: "14px 18px", maxWidth: 580, margin: "0 auto" }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "clamp(17px,5vw,24px)", color: C.text, lineHeight: 1.2, marginBottom: 5 }}>
          JU শিক্ষার্থীদের<br /><span style={{ color: C.green }}>৫টি জরুরি টুল</span>
        </div>
        <div style={{ fontSize: 11, color: C.muted, fontFamily: "Georgia,serif" }}>
          ক্যান্টিন · ক্যাম্পাস গাইড · রিসোর্স ব্যাংক · হারানো-পাওয়া · মানসিক স্বাস্থ্য
        </div>
      </div>

      {/* Tabs */}
      <div style={{ position: "sticky", top: 58, zIndex: 199, background: "rgba(5,14,8,0.95)", backdropFilter: "blur(16px)", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 580, margin: "0 auto", display: "flex" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", padding: "10px 4px", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, borderBottom: tab === t.id ? `2px solid ${t.color}` : "2px solid transparent", transition: "all 0.2s" }}>
              <span style={{ fontSize: 18 }}>{t.icon}</span>
              <span style={{ fontSize: 9, color: tab === t.id ? t.color : C.muted, fontFamily: "'DM Mono',monospace", letterSpacing: "0.05em" }}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main style={{ maxWidth: 580, margin: "0 auto", padding: "18px 14px 90px", position: "relative", zIndex: 1 }}>
        {tab === "canteen"   && <CanteenTool />}
        {tab === "campus"    && <CampusSpots />}
        {tab === "resources" && <ResourceBank />}
        {tab === "lost"      && <LostFound />}
        {tab === "mental"    && <MentalHealth />}
      </main>

      {/* Footer */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(5,14,8,0.97)", borderTop: `1px solid ${C.border}`, padding: "8px 18px", textAlign: "center", zIndex: 300 }}>
        <div style={{ fontSize: 10, color: C.muted, fontFamily: "'DM Mono',monospace" }}>
          পরিযায়ী JU · সব data আপনার device-এ · Zero cost · 100% free for JU community
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        select,input,textarea { color-scheme: dark; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
        button:active { transform: scale(0.96) !important; }
      `}</style>
    </div>
  );
}
