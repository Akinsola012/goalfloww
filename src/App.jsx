import { useState, useEffect, useRef } from "react";

const GOALS = [
  { id: "wedding",   emoji: "💍", label: "Wedding",        suggested: 2000000, color: "#E8C5A0" },
  { id: "travel",    emoji: "✈️", label: "Travel",          suggested: 800000,  color: "#A0C4E8" },
  { id: "laptop",    emoji: "💻", label: "Laptop",          suggested: 350000,  color: "#B8A0E8" },
  { id: "car",       emoji: "🚗", label: "First Car",       suggested: 5000000, color: "#A0E8B8" },
  { id: "school",    emoji: "🎓", label: "School Fees",     suggested: 1500000, color: "#E8A0C4" },
  { id: "emergency", emoji: "🛡️", label: "Emergency Fund",  suggested: 500000,  color: "#E8D5A0" },
  { id: "business",  emoji: "🚀", label: "Business",        suggested: 3000000, color: "#A0E8E8" },
  { id: "custom",    emoji: "✨", label: "Custom Goal",     suggested: 1000000, color: "#C4A0E8" },
];

const fmt   = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
const parse = (s) => Number(String(s).replace(/[^0-9]/g, "")) || 0;

function useAnimatedNumber(target, duration = 700) {
  const [display, setDisplay] = useState(target);
  const prev = useRef(target);
  const raf  = useRef(null);
  useEffect(() => {
    const start = prev.current, diff = target - start;
    if (!diff) return;
    if (raf.current) cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      setDisplay(start + diff * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else prev.current = target;
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target]);
  return display;
}

const S = {
  label: { color: "#888", fontFamily: "'DM Sans',sans-serif", fontSize: "0.78rem", fontWeight: 600, letterSpacing: "0.06em" },
  input: {
    width: "100%", padding: "1rem 1.2rem", borderRadius: "12px",
    background: "#141414", border: "1.5px solid #2A2A2A",
    color: "#F5F5F0", fontSize: "1rem", fontFamily: "'DM Sans',sans-serif",
    outline: "none", boxSizing: "border-box", transition: "border-color 0.2s",
  },
  pill: (active, color) => ({
    padding: "0.45rem 1rem", borderRadius: "100px",
    background: active ? `${color}22` : "#141414",
    border: `1.5px solid ${active ? color : "#2A2A2A"}`,
    color: active ? color : "#555",
    fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: "0.82rem",
    cursor: "pointer", transition: "all 0.2s", whiteSpace: "nowrap",
  }),
  btn: (on) => ({
    width: "100%", padding: "1rem", borderRadius: "14px",
    background: on ? "linear-gradient(135deg,#C8F069,#69F0AE)" : "#1A1A1A",
    border: "none", fontFamily: "'Syne',sans-serif", fontWeight: 700,
    fontSize: "1rem", color: on ? "#0A0A0A" : "#444",
    cursor: on ? "pointer" : "not-allowed", transition: "all 0.25s",
  }),
};

// ─── Tiny reusable atoms ───
function Chip({ children }) {
  return <div style={{ marginBottom:"0.5rem", color:"#C8F069", fontSize:"0.82rem", fontFamily:"'DM Sans',sans-serif", fontWeight:600, letterSpacing:"0.04em" }}>{children}</div>;
}
function H2({ children, style }) {
  return <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:"1.85rem", fontWeight:800, color:"#F5F5F0", margin:"0 0 0.4rem", letterSpacing:"-0.02em", lineHeight:1.15, ...style }}>{children}</h2>;
}
function Sub({ children }) {
  return <p style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.92rem", margin:"0 0 1.5rem", lineHeight:1.6 }}>{children}</p>;
}
function Avatar({ name }) {
  return (
    <div style={{ width:40, height:40, borderRadius:"50%", background:"linear-gradient(135deg,#C8F069,#69F0AE)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Syne',sans-serif", fontWeight:800, color:"#0A0A0A", fontSize:"1rem", flexShrink:0 }}>
      {name[0].toUpperCase()}
    </div>
  );
}
function Modal({ children, onClose }) {
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.88)", display:"flex", alignItems:"center", justifyContent:"center", padding:"1.5rem", zIndex:100, backdropFilter:"blur(10px)" }}>
      <div onClick={e=>e.stopPropagation()} style={{ width:"100%", maxWidth:380, maxHeight:"90vh", overflowY:"auto" }}>
        {children}
      </div>
    </div>
  );
}
function ModalHeader({ emoji, title, color }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", marginBottom:"1.3rem" }}>
      <div style={{ width:42, height:42, borderRadius:"12px", background:`${color}20`, border:`1px solid ${color}40`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.3rem" }}>{emoji}</div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, color:"#F5F5F0", fontSize:"1.1rem" }}>{title}</div>
    </div>
  );
}
function IconBtn({ label, onClick, color, icon }) {
  return (
    <button onClick={onClick} title={label} style={{ padding:"0.4rem 0.7rem", borderRadius:"8px", background:"#1A1A1A", border:"1px solid #2A2A2A", color:"#666", fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem", cursor:"pointer", transition:"all 0.2s" }}
      onMouseEnter={e=>{ e.currentTarget.style.borderColor=color; e.currentTarget.style.color=color; }}
      onMouseLeave={e=>{ e.currentTarget.style.borderColor="#2A2A2A"; e.currentTarget.style.color="#666"; }}>
      {label} {icon}
    </button>
  );
}
function Spinner() {
  return (
    <>
      <style>{`@keyframes gf-spin{to{transform:rotate(360deg)}}`}</style>
      <span style={{ display:"inline-block", width:16, height:16, borderRadius:"50%", border:"2px solid #0A0A0A", borderTopColor:"transparent", animation:"gf-spin 0.7s linear infinite" }} />
    </>
  );
}

// ═══════════════════════════════════
//  SPLASH
// ═══════════════════════════════════
function SplashScreen({ onNext }) {
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 80); }, []);
  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", padding:"2rem", opacity:v?1:0, transition:"opacity 0.6s" }}>
      <div style={{ textAlign:"center", maxWidth:380 }}>
        <div style={{ width:76, height:76, borderRadius:"24px", background:"linear-gradient(135deg,#C8F069,#69F0AE)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 2rem", fontSize:"2.2rem", boxShadow:"0 0 48px rgba(200,240,105,0.35)" }}>🌊</div>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:"clamp(2.2rem,8vw,3rem)", fontWeight:800, color:"#F5F5F0", margin:"0 0 0.5rem", letterSpacing:"-0.03em", lineHeight:1.1 }}>
          GoalFlow.<br /><span style={{ color:"#C8F069" }}>Flow into your future.</span>
        </h1>
        <p style={{ color:"#666", fontSize:"1rem", lineHeight:1.75, margin:"1.2rem 0 2.5rem", fontFamily:"'DM Sans',sans-serif" }}>
          Subscribe to your goals like you subscribe to Netflix.<br />Auto-save monthly, top up anytime.
        </p>
        <button onClick={onNext} style={{ ...S.btn(true), boxShadow:"0 4px 24px rgba(200,240,105,0.3)" }}
          onMouseEnter={e=>e.currentTarget.style.transform="scale(1.02)"}
          onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
          Start Building Your Future →
        </button>
        <div style={{ marginTop:"2rem", display:"flex", gap:"1.5rem", justifyContent:"center", flexWrap:"wrap" }}>
          {["Auto-save monthly","Top up anytime","Cancel anytime"].map(t=>(
            <span key={t} style={{ color:"#444", fontSize:"0.78rem", fontFamily:"'DM Sans',sans-serif" }}>✓ {t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════
//  ONBOARDING
// ═══════════════════════════════════
function OnboardingScreen({ onNext }) {
  const [name,  setName]  = useState("");
  const [email, setEmail] = useState("");
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 80); }, []);
  const ok = name.trim() && email.includes("@");
  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", justifyContent:"center", padding:"2rem", maxWidth:420, margin:"0 auto", opacity:v?1:0, transition:"opacity 0.5s" }}>
      <Chip>STEP 1 OF 4</Chip>
      <H2>Who's building<br />their future?</H2>
      <Sub>Your name and email to get started.</Sub>
      <div style={{ display:"flex", flexDirection:"column", gap:"0.85rem" }}>
        <input placeholder="Your first name" value={name} onChange={e=>setName(e.target.value)}
          style={S.input}
          onFocus={e=>e.target.style.borderColor="#C8F069"}
          onBlur={e=>e.target.style.borderColor="#2A2A2A"} />
        <input placeholder="Email address" type="email" value={email} onChange={e=>setEmail(e.target.value)}
          style={S.input}
          onFocus={e=>e.target.style.borderColor="#C8F069"}
          onBlur={e=>e.target.style.borderColor="#2A2A2A"} />
      </div>
      <button onClick={()=>ok&&onNext(name.trim(), email.trim())} style={{ ...S.btn(ok), marginTop:"1.5rem" }}>
        Continue →
      </button>
    </div>
  );
}

// ═══════════════════════════════════
//  GOAL PICK
// ═══════════════════════════════════
function GoalPickScreen({ userName, onNext }) {
  const [selected, setSelected] = useState(null);
  const [customLabel, setCustomLabel] = useState("");
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 80); }, []);
  const canContinue = selected && (selected !== "custom" || customLabel.trim());
  return (
    <div style={{ minHeight:"100vh", padding:"2rem", maxWidth:440, margin:"0 auto", opacity:v?1:0, transition:"opacity 0.5s" }}>
      <Chip>STEP 2 OF 4</Chip>
      <H2>What are you saving<br />for, {userName}?</H2>
      <Sub>Pick your first goal. You can add more later.</Sub>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem", marginBottom:"1.2rem" }}>
        {GOALS.map(g=>(
          <button key={g.id} onClick={()=>setSelected(g.id)} style={{
            padding:"1rem", borderRadius:"14px", border:"1.5px solid",
            borderColor: selected===g.id ? g.color : "#1E1E1E",
            background:  selected===g.id ? `${g.color}15` : "#111",
            cursor:"pointer", textAlign:"left", transition:"all 0.2s",
            boxShadow: selected===g.id ? `0 0 20px ${g.color}20` : "none",
          }}>
            <div style={{ fontSize:"1.5rem", marginBottom:"0.4rem" }}>{g.emoji}</div>
            <div style={{ fontFamily:"'DM Sans',sans-serif", fontWeight:600, color: selected===g.id ? g.color : "#CCC", fontSize:"0.88rem" }}>{g.label}</div>
          </button>
        ))}
      </div>
      {selected==="custom" && (
        <input placeholder="Name your goal (e.g. House Rent)" value={customLabel} onChange={e=>setCustomLabel(e.target.value)}
          style={{ ...S.input, marginBottom:"1rem" }}
          onFocus={e=>e.target.style.borderColor="#C8F069"}
          onBlur={e=>e.target.style.borderColor="#2A2A2A"} />
      )}
      <button onClick={()=>{
        if (!canContinue) return;
        const g = selected==="custom"
          ? { ...GOALS.find(x=>x.id==="custom"), label: customLabel.trim() }
          : GOALS.find(x=>x.id===selected);
        onNext(g);
      }} style={S.btn(canContinue)}>
        Set Up This Goal →
      </button>
    </div>
  );
}

// ═══════════════════════════════════
//  GOAL SETUP
// ═══════════════════════════════════
function GoalSetupScreen({ userName, goal, onNext }) {
  const [amount,    setAmount]    = useState(goal.suggested);
  const [amountRaw, setAmountRaw] = useState(String(goal.suggested));
  const [months,    setMonths]    = useState(12);
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 80); }, []);

  const monthly     = Math.ceil(amount / months);
  const animMonthly = useAnimatedNumber(monthly);
  const QUICK       = [goal.suggested*0.5, goal.suggested, goal.suggested*1.5, goal.suggested*2].map(Math.round);
  const pct         = ((months-3)/(60-3))*100;
  const sliderBg    = `linear-gradient(to right,${goal.color} 0%,${goal.color} ${pct}%,#2A2A2A ${pct}%,#2A2A2A 100%)`;

  return (
    <div style={{ minHeight:"100vh", padding:"2rem", maxWidth:440, margin:"0 auto", opacity:v?1:0, transition:"opacity 0.5s", paddingBottom:"3rem" }}>
      <Chip>STEP 3 OF 4</Chip>
      <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", marginBottom:"0.3rem" }}>
        <span style={{ fontSize:"2rem" }}>{goal.emoji}</span>
        <H2 style={{ margin:0 }}>{goal.label}</H2>
      </div>
      <Sub>Set your target and monthly subscription.</Sub>

      {/* Amount input */}
      <div style={{ marginBottom:"1.5rem" }}>
        <div style={{ ...S.label, display:"block", marginBottom:"0.6rem" }}>TARGET AMOUNT</div>
        <div style={{ background:"#111", border:"1.5px solid #2A2A2A", borderRadius:"12px", padding:"0.9rem 1.2rem", display:"flex", alignItems:"center", gap:"0.5rem" }}>
          <span style={{ color:"#555", fontSize:"1.1rem" }}>₦</span>
          <input type="text" inputMode="numeric" value={amountRaw}
            onChange={e=>{ setAmountRaw(e.target.value); const n=parse(e.target.value); if(n>0) setAmount(n); }}
            onFocus={e=>e.target.parentNode.style.borderColor=goal.color}
            onBlur={e=>{ e.target.parentNode.style.borderColor="#2A2A2A"; setAmountRaw(String(amount)); }}
            style={{ flex:1, background:"transparent", border:"none", color:"#F5F5F0", fontSize:"1.2rem", fontFamily:"'Syne',sans-serif", fontWeight:700, outline:"none", minWidth:0 }} />
        </div>
        <div style={{ display:"flex", gap:"0.5rem", marginTop:"0.75rem", flexWrap:"wrap" }}>
          {QUICK.map(q=>(
            <button key={q} onClick={()=>{ setAmount(q); setAmountRaw(String(q)); }} style={S.pill(amount===q, goal.color)}>{fmt(q)}</button>
          ))}
        </div>
      </div>

      {/* Timeline slider */}
      <div style={{ marginBottom:"2rem" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.8rem" }}>
          <span style={S.label}>TIMELINE</span>
          <span style={{ color:goal.color, fontFamily:"'Syne',sans-serif", fontWeight:700 }}>{months} months</span>
        </div>
        <input type="range" min={3} max={60} value={months} onChange={e=>setMonths(Number(e.target.value))}
          style={{ width:"100%", appearance:"none", height:"4px", borderRadius:"2px", background:sliderBg, outline:"none", cursor:"pointer" }} />
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:"0.5rem" }}>
          <span style={{ color:"#444", fontSize:"0.74rem", fontFamily:"'DM Sans',sans-serif" }}>3 months</span>
          <span style={{ color:"#444", fontSize:"0.74rem", fontFamily:"'DM Sans',sans-serif" }}>5 years</span>
        </div>
      </div>

      {/* Monthly preview */}
      <div style={{ borderRadius:"16px", padding:"1.5rem", background:`${goal.color}10`, border:`1px solid ${goal.color}28`, marginBottom:"1.5rem" }}>
        <div style={{ ...S.label, display:"block", marginBottom:"0.4rem" }}>YOUR MONTHLY SUBSCRIPTION</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"clamp(1.8rem,7vw,2.4rem)", color:goal.color }}>
          {fmt(animMonthly)}<span style={{ fontSize:"1rem", color:"#555", fontWeight:400 }}>/mo</span>
        </div>
        <div style={{ marginTop:"0.4rem", color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.84rem" }}>
          Auto-saved every month → {goal.label} fund
        </div>
      </div>

      <button onClick={()=>onNext({ goal, amount, months, monthly })}
        style={{ ...S.btn(true), boxShadow:"0 4px 24px rgba(200,240,105,0.25)" }}
        onMouseEnter={e=>e.currentTarget.style.transform="scale(1.02)"}
        onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
        Review My Subscription →
      </button>
    </div>
  );
}

// ═══════════════════════════════════
//  PAYMENT SUMMARY
// ═══════════════════════════════════
function PaymentSummaryScreen({ userName, userEmail, plan, onConfirm, onBack }) {
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 80); }, []);
  const { goal, amount, months, monthly } = plan;
  const today    = new Date();
  const nextDate = new Date(); nextDate.setMonth(nextDate.getMonth() + 1);
  const fmtDate  = d => d.toLocaleDateString("en-NG", { day:"numeric", month:"long", year:"numeric" });

  return (
    <div style={{ minHeight:"100vh", padding:"2rem", maxWidth:440, margin:"0 auto", opacity:v?1:0, transition:"opacity 0.5s", paddingBottom:"3rem" }}>
      <Chip>STEP 4 OF 4</Chip>
      <H2>Review your<br />subscription</H2>
      <Sub>Everything look good? Activate your goal.</Sub>

      {/* Goal summary card */}
      <div style={{ borderRadius:"18px", padding:"1.4rem", background:`${goal.color}0E`, border:`1px solid ${goal.color}30`, marginBottom:"1.2rem" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", marginBottom:"1rem" }}>
          <span style={{ fontSize:"2rem" }}>{goal.emoji}</span>
          <div>
            <div style={{ color:"#F5F5F0", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1.1rem" }}>{goal.label} Fund</div>
            <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem" }}>Goal: {fmt(amount)} in {months} months</div>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem" }}>
          {[
            { label:"Monthly saving",  value: fmt(monthly),      highlight: true  },
            { label:"Total goal",      value: fmt(amount),       highlight: false },
            { label:"Starts",          value: fmtDate(today),    highlight: false },
            { label:"Next save date",  value: fmtDate(nextDate), highlight: false },
          ].map(row=>(
            <div key={row.label} style={{ background:"#111", borderRadius:"10px", padding:"0.85rem 1rem" }}>
              <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", marginBottom:"0.2rem" }}>{row.label}</div>
              <div style={{ color: row.highlight ? goal.color : "#DDD", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"0.95rem" }}>{row.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Account row */}
      <div style={{ borderRadius:"14px", padding:"1rem 1.2rem", background:"#111", border:"1px solid #1E1E1E", marginBottom:"1.5rem", display:"flex", alignItems:"center", gap:"0.75rem" }}>
        <Avatar name={userName} />
        <div>
          <div style={{ color:"#DDD", fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>{userName}</div>
          <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem" }}>{userEmail}</div>
        </div>
      </div>

      {/* What happens notice */}
      <div style={{ borderRadius:"12px", padding:"1rem 1.2rem", background:"#0E0E0E", border:"1px solid #1C1C1C", marginBottom:"1.8rem" }}>
        <div style={{ color:"#888", fontFamily:"'DM Sans',sans-serif", fontWeight:600, fontSize:"0.8rem", marginBottom:"0.5rem" }}>What happens next</div>
        <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", lineHeight:1.85 }}>
          ① <span style={{ color:"#C8F069" }}>{fmt(monthly)}</span> will be set aside automatically every month.<br />
          ② Your {goal.label} fund grows quietly in the background.<br />
          ③ Pause, edit, or top up anytime from your dashboard.
        </div>
      </div>

      <button onClick={onConfirm}
        style={{ ...S.btn(true), boxShadow:"0 4px 24px rgba(200,240,105,0.25)", marginBottom:"0.85rem" }}
        onMouseEnter={e=>e.currentTarget.style.transform="scale(1.02)"}
        onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
        Activate My Goal →
      </button>
      <button onClick={onBack} style={{ width:"100%", padding:"0.9rem", borderRadius:"14px", background:"transparent", border:"1px solid #222", color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem", cursor:"pointer" }}>
        ← Go back
      </button>
    </div>
  );
}

// ═══════════════════════════════════
//  FAKE PROCESSING SCREEN
//  Simulates the feel of a real
//  payment gateway — 2.5s animation
// ═══════════════════════════════════
function ProcessingScreen({ plan, onDone }) {
  const [step, setStep] = useState(0);
  const { goal, monthly } = plan;

  const steps = [
    { label: "Verifying your details…",    icon: "🔍" },
    { label: "Setting up your fund…",      icon: "🏦" },
    { label: "Activating subscription…",   icon: "✅" },
  ];

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 800),
      setTimeout(() => setStep(2), 1600),
      setTimeout(() => setStep(3), 2400),
      setTimeout(() => onDone(),   3000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", padding:"2rem", maxWidth:440, margin:"0 auto" }}>

      {/* Pulsing logo */}
      <div style={{ width:80, height:80, borderRadius:"24px", background:`linear-gradient(135deg,${goal.color},#69F0AE)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"2.2rem", marginBottom:"2rem", animation:"gf-pulse 1.5s ease-in-out infinite", boxShadow:`0 0 40px ${goal.color}40` }}>
        🌊
      </div>

      <h2 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.6rem", color:"#F5F5F0", margin:"0 0 0.5rem", letterSpacing:"-0.02em", textAlign:"center" }}>
        Activating your goal
      </h2>
      <p style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem", marginBottom:"2.5rem", textAlign:"center" }}>
        {fmt(monthly)}/month · {goal.label} fund
      </p>

      {/* Steps */}
      <div style={{ width:"100%", maxWidth:320, display:"flex", flexDirection:"column", gap:"0.85rem" }}>
        {steps.map((s, i) => {
          const done    = step > i;
          const active  = step === i;
          return (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:"0.85rem", opacity: done || active ? 1 : 0.25, transition:"opacity 0.4s" }}>
              <div style={{
                width:36, height:36, borderRadius:"50%", flexShrink:0,
                background: done ? `linear-gradient(135deg,${goal.color},#69F0AE)` : active ? `${goal.color}20` : "#141414",
                border: `1.5px solid ${done ? "transparent" : active ? goal.color : "#2A2A2A"}`,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:"1rem", transition:"all 0.4s",
              }}>
                {done ? "✓" : s.icon}
              </div>
              <span style={{ color: done ? "#F5F5F0" : active ? goal.color : "#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem", fontWeight: active ? 600 : 400, transition:"color 0.3s" }}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes gf-pulse {
          0%, 100% { transform: scale(1);    box-shadow: 0 0 40px ${goal.color}40; }
          50%       { transform: scale(1.06); box-shadow: 0 0 60px ${goal.color}60; }
        }
      `}</style>
    </div>
  );
}

// ═══════════════════════════════════
//  SUCCESS SCREEN
// ═══════════════════════════════════
function SuccessScreen({ userName, plan, onDone }) {
  const [v,    setV]    = useState(false);
  const [show, setShow] = useState(false);
  useEffect(() => { setTimeout(()=>setV(true),80); setTimeout(()=>setShow(true),350); }, []);
  const { goal, monthly, amount, months } = plan;
  const nextDate = new Date(); nextDate.setMonth(nextDate.getMonth()+1);
  // Make a short reference so the receipt feels real
  const ref = `GF-${Date.now().toString(36).toUpperCase().slice(-8)}`;

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", padding:"2rem", maxWidth:440, margin:"0 auto", opacity:v?1:0, transition:"opacity 0.6s" }}>

      {/* Animated checkmark */}
      <div style={{ marginBottom:"2rem", textAlign:"center" }}>
        <div style={{
          width:80, height:80, borderRadius:"50%", margin:"0 auto 1.2rem",
          background:`linear-gradient(135deg,${goal.color},#69F0AE)`,
          display:"flex", alignItems:"center", justifyContent:"center", fontSize:"2.2rem",
          transform: show?"scale(1)":"scale(0.2)", opacity: show?1:0,
          transition:"transform 0.55s cubic-bezier(0.175,0.885,0.32,1.275), opacity 0.4s",
          boxShadow:`0 0 50px ${goal.color}50`,
        }}>✓</div>
        <H2 style={{ textAlign:"center" }}>You're subscribed!</H2>
        <p style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.95rem", marginTop:"0.3rem" }}>
          Your {goal.label} fund is now active 🎉
        </p>
      </div>

      {/* Receipt card */}
      <div style={{ width:"100%", borderRadius:"18px", padding:"1.4rem", background:"#111", border:`1px solid ${goal.color}25`, marginBottom:"1.5rem" }}>
        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", marginBottom:"1.1rem", paddingBottom:"1rem", borderBottom:"1px solid #1E1E1E" }}>
          <span style={{ fontSize:"1.8rem" }}>{goal.emoji}</span>
          <div>
            <div style={{ color:"#F5F5F0", fontFamily:"'Syne',sans-serif", fontWeight:700 }}>{goal.label} Fund</div>
            <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem" }}>Subscription active</div>
          </div>
          <div style={{ marginLeft:"auto", background:`${goal.color}20`, border:`1px solid ${goal.color}40`, color:goal.color, fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", fontWeight:600, padding:"0.3rem 0.75rem", borderRadius:"100px" }}>
            ACTIVE
          </div>
        </div>

        {/* Details */}
        {[
          { label:"Monthly saving",    value: fmt(monthly), color: goal.color },
          { label:"Goal target",       value: fmt(amount)   },
          { label:"Timeline",          value: `${months} months` },
          { label:"Next save date",    value: nextDate.toLocaleDateString("en-NG",{day:"numeric",month:"long"}) },
          { label:"Reference",         value: ref },
        ].map(row=>(
          <div key={row.label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.6rem" }}>
            <span style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem" }}>{row.label}</span>
            <span style={{ color:row.color||"#CCC", fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:"0.88rem" }}>{row.value}</span>
          </div>
        ))}
      </div>

      <button onClick={onDone}
        style={{ ...S.btn(true), boxShadow:"0 4px 24px rgba(200,240,105,0.25)", marginBottom:"0.75rem" }}
        onMouseEnter={e=>e.currentTarget.style.transform="scale(1.02)"}
        onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>
        Go to My Dashboard →
      </button>
    </div>
  );
}

// ═══════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════
function DashboardScreen({ userName, subscriptions, setSubscriptions, onAddGoal }) {
  const [shareGoal, setShareGoal] = useState(null);
  const [editGoal,  setEditGoal]  = useState(null);
  const [topUpGoal, setTopUpGoal] = useState(null);
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 80); }, []);

  const totalMonthly = subscriptions.reduce((s,g)=>s+g.monthly, 0);
  const totalSaved   = subscriptions.reduce((s,g)=>s+g.saved,   0);
  const totalTarget  = subscriptions.reduce((s,g)=>s+g.amount,  0);
  const overallPct   = totalTarget>0 ? Math.min(Math.round((totalSaved/totalTarget)*100),100) : 0;

  return (
    <div style={{ minHeight:"100vh", padding:"1.5rem 1.5rem 4rem", maxWidth:440, margin:"0 auto", opacity:v?1:0, transition:"opacity 0.5s" }}>

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1.8rem" }}>
        <div>
          <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem" }}>Good morning,</div>
          <div style={{ color:"#F5F5F0", fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.5rem", letterSpacing:"-0.02em" }}>{userName} 👋</div>
        </div>
        <Avatar name={userName} />
      </div>

      {/* Summary card */}
      <div style={{ borderRadius:"20px", padding:"1.5rem", background:"linear-gradient(135deg,#141414,#111)", border:"1px solid #1E1E1E", marginBottom:"1.5rem", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:-40, right:-40, width:140, height:140, borderRadius:"50%", background:"radial-gradient(circle,rgba(200,240,105,0.08),transparent)", pointerEvents:"none" }} />
        <div style={{ ...S.label, display:"block", marginBottom:"0.3rem" }}>TOTAL MONTHLY FLOW</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"2rem", color:"#C8F069" }}>
          {fmt(totalMonthly)}<span style={{ color:"#444", fontSize:"0.95rem", fontWeight:400 }}>/mo</span>
        </div>
        <div style={{ color:"#444", fontSize:"0.84rem", fontFamily:"'DM Sans',sans-serif", marginTop:"0.3rem" }}>
          {fmt(totalSaved)} saved · {overallPct}% to all goals
        </div>
        <div style={{ marginTop:"1rem", background:"#1A1A1A", borderRadius:"100px", height:"5px", overflow:"hidden" }}>
          <div style={{ height:"100%", borderRadius:"100px", width:`${overallPct}%`, background:"linear-gradient(90deg,#C8F06999,#C8F069)", transition:"width 1s ease" }} />
        </div>
      </div>

      {/* Goals list */}
      <div style={{ ...S.label, display:"block", marginBottom:"0.8rem" }}>MY SUBSCRIPTIONS</div>
      <div style={{ display:"flex", flexDirection:"column", gap:"0.8rem", marginBottom:"1rem" }}>
        {subscriptions.map((sub,i)=>(
          <GoalCard key={i} sub={sub}
            onShare={()=>setShareGoal(sub)}
            onEdit={()=>setEditGoal({sub,index:i})}
            onTopUp={()=>setTopUpGoal({sub,index:i})} />
        ))}
      </div>

      <button onClick={onAddGoal} style={{ width:"100%", padding:"1rem", borderRadius:"14px", background:"#0E0E0E", border:"1.5px dashed #252525", color:"#444", fontFamily:"'DM Sans',sans-serif", fontSize:"0.95rem", cursor:"pointer", transition:"all 0.2s" }}
        onMouseEnter={e=>{ e.currentTarget.style.borderColor="#C8F069"; e.currentTarget.style.color="#C8F069"; }}
        onMouseLeave={e=>{ e.currentTarget.style.borderColor="#252525"; e.currentTarget.style.color="#444"; }}>
        + Add another goal
      </button>

      {shareGoal && <ShareModal sub={shareGoal} userName={userName} onClose={()=>setShareGoal(null)} />}
      {editGoal  && <EditAmountModal sub={editGoal.sub} onClose={()=>setEditGoal(null)}
        onSave={n=>{ setSubscriptions(p=>p.map((s,i)=>i===editGoal.index?{...s,amount:n,monthly:Math.ceil(n/s.months)}:s)); setEditGoal(null); }} />}
      {topUpGoal && <TopUpModal sub={topUpGoal.sub} onClose={()=>setTopUpGoal(null)}
        onSave={a=>{ setSubscriptions(p=>p.map((s,i)=>i===topUpGoal.index?{...s,saved:s.saved+a}:s)); setTopUpGoal(null); }} />}
    </div>
  );
}

// ─── Goal Card ───
function GoalCard({ sub, onShare, onEdit, onTopUp }) {
  const pct = Math.min(Math.round((sub.saved/sub.amount)*100),100);
  const [h,setH] = useState(false);
  return (
    <div onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{ borderRadius:"18px", padding:"1.2rem", background:h?"#141414":"#111", border:`1px solid ${h?sub.goal.color+"30":"#1E1E1E"}`, transition:"all 0.25s" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1rem" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"0.75rem" }}>
          <span style={{ fontSize:"1.6rem" }}>{sub.goal.emoji}</span>
          <div>
            <div style={{ color:"#F5F5F0", fontFamily:"'Syne',sans-serif", fontWeight:700 }}>{sub.goal.label}</div>
            <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem" }}>{fmt(sub.monthly)}/month · auto</div>
          </div>
        </div>
        <IconBtn label="Share" onClick={onShare} color={sub.goal.color} icon="↗" />
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:"0.6rem" }}>
        <div>
          <div style={{ color:sub.goal.color, fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.1rem" }}>{fmt(sub.saved)}</div>
          <div style={{ color:"#444", fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem" }}>saved so far</div>
        </div>
        <button onClick={onEdit} style={{ background:"none", border:"none", cursor:"pointer", padding:0, display:"flex", alignItems:"center", gap:"0.3rem" }}
          onMouseEnter={e=>e.currentTarget.querySelector(".tgt").style.color=sub.goal.color}
          onMouseLeave={e=>e.currentTarget.querySelector(".tgt").style.color="#666"}>
          <span className="tgt" style={{ color:"#666", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:"1rem", transition:"color 0.2s" }}>{fmt(sub.amount)}</span>
          <span style={{ fontSize:"0.7rem" }}>✏️</span>
        </button>
      </div>
      <div style={{ background:"#1A1A1A", borderRadius:"100px", height:"6px", overflow:"hidden", marginBottom:"0.5rem" }}>
        <div style={{ height:"100%", borderRadius:"100px", width:`${pct}%`, background:`linear-gradient(90deg,${sub.goal.color}80,${sub.goal.color})`, transition:"width 1s ease" }} />
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span style={{ color:"#444", fontFamily:"'DM Sans',sans-serif", fontSize:"0.76rem" }}>{pct}% complete</span>
        <button onClick={onTopUp} style={{ padding:"0.35rem 0.85rem", borderRadius:"8px", background:`${sub.goal.color}18`, border:`1px solid ${sub.goal.color}40`, color:sub.goal.color, fontFamily:"'DM Sans',sans-serif", fontSize:"0.76rem", fontWeight:600, cursor:"pointer", transition:"all 0.2s" }}
          onMouseEnter={e=>e.currentTarget.style.background=`${sub.goal.color}30`}
          onMouseLeave={e=>e.currentTarget.style.background=`${sub.goal.color}18`}>
          + Add funds
        </button>
      </div>
    </div>
  );
}

// ─── Edit Amount Modal ───
function EditAmountModal({ sub, onClose, onSave }) {
  const [raw,setRaw] = useState(String(sub.amount));
  const amount     = parse(raw);
  const newMonthly = amount>0 ? Math.ceil(amount/sub.months) : sub.monthly;
  const QUICK      = [500000,1000000,2000000,5000000];
  return (
    <Modal onClose={onClose}>
      <ModalHeader emoji={sub.goal.emoji} title={`Edit ${sub.goal.label} Target`} color={sub.goal.color} />
      <div style={{ marginBottom:"1rem" }}>
        <div style={{ ...S.label, display:"block", marginBottom:"0.6rem" }}>NEW TARGET AMOUNT</div>
        <div style={{ background:"#0D0D0D", border:`1.5px solid ${sub.goal.color}50`, borderRadius:"12px", padding:"0.9rem 1.2rem", display:"flex", alignItems:"center", gap:"0.5rem" }}>
          <span style={{ color:"#555" }}>₦</span>
          <input type="text" inputMode="numeric" value={raw} onChange={e=>setRaw(e.target.value)}
            onFocus={e=>e.target.parentNode.style.borderColor=sub.goal.color}
            onBlur={e=>e.target.parentNode.style.borderColor=`${sub.goal.color}50`}
            style={{ flex:1, background:"transparent", border:"none", color:"#F5F5F0", fontSize:"1.2rem", fontFamily:"'Syne',sans-serif", fontWeight:700, outline:"none" }} />
        </div>
        <div style={{ display:"flex", gap:"0.5rem", marginTop:"0.7rem", flexWrap:"wrap" }}>
          {QUICK.map(q=><button key={q} onClick={()=>setRaw(String(q))} style={S.pill(parse(raw)===q,sub.goal.color)}>{fmt(q)}</button>)}
        </div>
      </div>
      {amount>0 && (
        <div style={{ borderRadius:"12px", padding:"1rem 1.2rem", background:`${sub.goal.color}10`, border:`1px solid ${sub.goal.color}25`, marginBottom:"1.2rem" }}>
          <div style={{ color:"#666", fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", marginBottom:"0.2rem" }}>New monthly saving</div>
          <div style={{ color:sub.goal.color, fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem" }}>{fmt(newMonthly)}<span style={{ color:"#555", fontSize:"0.85rem", fontWeight:400 }}>/mo</span></div>
        </div>
      )}
      <div style={{ display:"flex", gap:"0.75rem" }}>
        <button onClick={onClose} style={{ flex:1, padding:"0.9rem", borderRadius:"12px", background:"#111", border:"1px solid #2A2A2A", color:"#777", fontFamily:"'DM Sans',sans-serif", cursor:"pointer" }}>Cancel</button>
        <button onClick={()=>amount>0&&onSave(amount)} style={{ flex:2, ...S.btn(amount>0) }}>Save Target</button>
      </div>
    </Modal>
  );
}

// ─── Top-Up Modal ───
function TopUpModal({ sub, onClose, onSave }) {
  const [raw,setRaw] = useState("");
  const amount   = parse(raw);
  const QUICK    = [5000,10000,25000,50000,100000];
  const newSaved = sub.saved+(amount||0);
  const newPct   = Math.min(Math.round((newSaved/sub.amount)*100),100);
  return (
    <Modal onClose={onClose}>
      <ModalHeader emoji={sub.goal.emoji} title={`Add Funds to ${sub.goal.label}`} color={sub.goal.color} />
      <div style={{ marginBottom:"1rem" }}>
        <div style={{ ...S.label, display:"block", marginBottom:"0.6rem" }}>AMOUNT TO ADD</div>
        <div style={{ background:"#0D0D0D", border:`1.5px solid ${sub.goal.color}50`, borderRadius:"12px", padding:"0.9rem 1.2rem", display:"flex", alignItems:"center", gap:"0.5rem" }}>
          <span style={{ color:"#555" }}>₦</span>
          <input type="text" inputMode="numeric" placeholder="0" value={raw} onChange={e=>setRaw(e.target.value)} autoFocus
            onFocus={e=>e.target.parentNode.style.borderColor=sub.goal.color}
            onBlur={e=>e.target.parentNode.style.borderColor=`${sub.goal.color}50`}
            style={{ flex:1, background:"transparent", border:"none", color:"#F5F5F0", fontSize:"1.3rem", fontFamily:"'Syne',sans-serif", fontWeight:700, outline:"none" }} />
        </div>
        <div style={{ display:"flex", gap:"0.5rem", marginTop:"0.75rem", flexWrap:"wrap" }}>
          {QUICK.map(q=><button key={q} onClick={()=>setRaw(String(q))} style={S.pill(amount===q,sub.goal.color)}>{fmt(q)}</button>)}
        </div>
      </div>
      {amount>0 && (
        <div style={{ borderRadius:"14px", padding:"1.1rem 1.2rem", background:`${sub.goal.color}10`, border:`1px solid ${sub.goal.color}25`, marginBottom:"1.2rem" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.7rem" }}>
            <div>
              <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem" }}>After top-up</div>
              <div style={{ color:sub.goal.color, fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.2rem" }}>{fmt(newSaved)}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem" }}>Progress</div>
              <div style={{ color:"#F5F5F0", fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.2rem" }}>{newPct}%</div>
            </div>
          </div>
          <div style={{ background:"#1A1A1A", borderRadius:"100px", height:"6px", overflow:"hidden" }}>
            <div style={{ height:"100%", borderRadius:"100px", width:`${newPct}%`, background:`linear-gradient(90deg,${sub.goal.color}80,${sub.goal.color})`, transition:"width 0.5s ease" }} />
          </div>
        </div>
      )}
      <div style={{ display:"flex", gap:"0.75rem" }}>
        <button onClick={onClose} style={{ flex:1, padding:"0.9rem", borderRadius:"12px", background:"#111", border:"1px solid #2A2A2A", color:"#777", fontFamily:"'DM Sans',sans-serif", cursor:"pointer" }}>Cancel</button>
        <button onClick={()=>amount>0&&onSave(amount)} style={{ flex:2, ...S.btn(amount>0) }}>Add {amount>0?fmt(amount):"Funds"}</button>
      </div>
    </Modal>
  );
}

// ─── Share Modal ───
function ShareModal({ sub, userName, onClose }) {
  const pct        = Math.min(Math.round((sub.saved/sub.amount)*100),100);
  const monthsDone = sub.monthly>0 ? Math.round(sub.saved/sub.monthly) : 0;
  return (
    <Modal onClose={onClose}>
      <div style={{ borderRadius:"20px", padding:"1.8rem", background:"linear-gradient(135deg,#0D0D0D,#141414)", border:`1px solid ${sub.goal.color}40`, boxShadow:`0 0 50px ${sub.goal.color}18`, marginBottom:"1rem" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"0.6rem", marginBottom:"1.5rem" }}>
          <div style={{ width:30, height:30, borderRadius:"9px", background:"linear-gradient(135deg,#C8F069,#69F0AE)", display:"flex", alignItems:"center", justifyContent:"center" }}>🌊</div>
          <span style={{ color:"#C8F069", fontFamily:"'Syne',sans-serif", fontWeight:800 }}>GoalFlow</span>
        </div>
        <div style={{ fontSize:"2.5rem", marginBottom:"0.5rem" }}>{sub.goal.emoji}</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"1.4rem", color:"#F5F5F0", marginBottom:"0.2rem" }}>{sub.goal.label} Fund</div>
        <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", marginBottom:"1.5rem" }}>{userName}'s future subscription</div>
        <div style={{ marginBottom:"1.2rem" }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:"2rem", color:sub.goal.color }}>{pct}%</div>
          <div style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem" }}>{fmt(sub.saved)} of {fmt(sub.amount)} goal</div>
        </div>
        <div style={{ background:"#1A1A1A", borderRadius:"100px", height:"8px", overflow:"hidden", marginBottom:"0.6rem" }}>
          <div style={{ height:"100%", borderRadius:"100px", width:`${pct}%`, background:`linear-gradient(90deg,${sub.goal.color}70,${sub.goal.color})` }} />
        </div>
        <div style={{ display:"flex", justifyContent:"space-between" }}>
          <span style={{ color:"#555", fontFamily:"'DM Sans',sans-serif", fontSize:"0.76rem" }}>{monthsDone} month{monthsDone!==1?"s":""} subscribed</span>
          <span style={{ color:sub.goal.color, fontFamily:"'DM Sans',sans-serif", fontSize:"0.76rem", fontWeight:600 }}>{fmt(sub.monthly)}/mo</span>
        </div>
        <div style={{ marginTop:"1.5rem", paddingTop:"1.1rem", borderTop:"1px solid #1E1E1E", color:"#333", fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem" }}>
          Flow into your future → goalflow.app
        </div>
      </div>
      <div style={{ display:"flex", gap:"0.75rem" }}>
        <button onClick={onClose} style={{ flex:1, padding:"0.9rem", borderRadius:"12px", background:"#111", border:"1px solid #2A2A2A", color:"#777", fontFamily:"'DM Sans',sans-serif", cursor:"pointer" }}>Close</button>
        <button style={{ flex:2, ...S.btn(true) }}>Copy & Share ↗</button>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════
//  MAIN APP
// ═══════════════════════════════════
export default function App() {
  const [screen,        setScreen]        = useState("splash");
  const [userName,      setUserName]      = useState("");
  const [userEmail,     setUserEmail]     = useState("");
  const [currentPlan,   setCurrentPlan]   = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);

  const handleGoalSetup = (plan) => {
    setCurrentPlan(plan);
    setScreen("payment-summary");
  };

  const handleSuccessDone = () => {
    setSubscriptions(prev => [...prev, { ...currentPlan, saved: currentPlan.monthly }]);
    setCurrentPlan(null);
    setScreen("dashboard");
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0A0A0A", color:"#F5F5F0", fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing:border-box; margin:0; }
        input[type=range] { -webkit-appearance:none; }
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance:none; width:18px; height:18px; border-radius:50%;
          background:#C8F069; cursor:pointer; box-shadow:0 0 10px rgba(200,240,105,0.5);
        }
        ::-webkit-scrollbar { width:4px; }
        ::-webkit-scrollbar-thumb { background:#2A2A2A; border-radius:2px; }
      `}</style>

      <div style={{ position:"fixed", top:"15%", left:"50%", transform:"translateX(-50%)", width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle,rgba(200,240,105,0.035),transparent 70%)", pointerEvents:"none", zIndex:0 }} />

      <div style={{ position:"relative", zIndex:1 }}>
        {screen === "splash" && (
          <SplashScreen onNext={()=>setScreen("onboard")} />
        )}
        {screen === "onboard" && (
          <OnboardingScreen onNext={(name,email)=>{ setUserName(name); setUserEmail(email); setScreen("goal-pick"); }} />
        )}
        {screen === "goal-pick" && (
          <GoalPickScreen userName={userName} onNext={goal=>setScreen({type:"goal-setup",goal})} />
        )}
        {screen?.type === "goal-setup" && (
          <GoalSetupScreen userName={userName} goal={screen.goal} onNext={handleGoalSetup} />
        )}
        {screen === "payment-summary" && currentPlan && (
          <PaymentSummaryScreen
            userName={userName} userEmail={userEmail} plan={currentPlan}
            onConfirm={()=>setScreen("processing")}
            onBack={()=>setScreen({type:"goal-setup", goal:currentPlan.goal})} />
        )}
        {screen === "processing" && currentPlan && (
          <ProcessingScreen plan={currentPlan} onDone={()=>setScreen("success")} />
        )}
        {screen === "success" && currentPlan && (
          <SuccessScreen userName={userName} plan={currentPlan} onDone={handleSuccessDone} />
        )}
        {screen === "dashboard" && (
          <DashboardScreen
            userName={userName} subscriptions={subscriptions}
            setSubscriptions={setSubscriptions}
            onAddGoal={()=>setScreen("goal-pick")} />
        )}
      </div>
    </div>
  );
}