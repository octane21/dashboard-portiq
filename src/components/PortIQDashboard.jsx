import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

// ── DATA (from PTP_Integrity_Dashboard_v2.xlsx) ────────────────────────────────
const KPI = {
  totalAssets: 6, integrityIndex: 84, highRiskAssets: 3,
  openFindings: 12, actionCompletion: 78, inspectionProgress: 91,
  riskExposure: 68, highestRiskScore: 22,
};

const integrityTrend = [
  { period: "Baseline", integrity: 72, coating: 78, findings: 12, action: 0,  critical: 4 },
  { period: "M3",       integrity: 80, coating: 82, findings: 9,  action: 35, critical: 2 },
  { period: "M6",       integrity: 85, coating: 85, findings: 7,  action: 50, critical: 1 },
  { period: "M9",       integrity: 89, coating: 87, findings: 5,  action: 75, critical: 1 },
  { period: "M12",      integrity: 92, coating: 88, findings: 3,  action: 88, critical: 0 },
];

const assets = [
  { id:"PL-001", name:"Jetty Pipeline A",       area:"Jetty A",          type:"Pipeline",  service:"Fresh Water",        length:250, dia:"8\"",  year:2018, crit:"High",   status:"Active" },
  { id:"PL-002", name:"Jetty Pipeline B",       area:"Jetty B",          type:"Pipeline",  service:"Utility Water",      length:180, dia:"6\"",  year:2017, crit:"Medium", status:"Active" },
  { id:"PL-003", name:"Utility Corridor Line",  area:"Utility Corridor", type:"Pipeline",  service:"Process Water",      length:320, dia:"10\"", year:2016, crit:"High",   status:"Active" },
  { id:"PR-001", name:"Pipe Rack South A",      area:"Pipe Rack South",  type:"Pipe Rack", service:"Support Structure",  length:250, dia:"—",    year:2015, crit:"High",   status:"Active" },
  { id:"PR-002", name:"Pipe Rack North A",      area:"Pipe Rack North",  type:"Pipe Rack", service:"Support Structure",  length:200, dia:"—",    year:2017, crit:"Medium", status:"Active" },
  { id:"PR-003", name:"Loading Corridor Rack",  area:"Loading Corridor", type:"Pipe Rack", service:"Support Structure",  length:160, dia:"—",    year:2019, crit:"Medium", status:"Active" },
];

const dftData = [
  { id:"PL-001", area:"Jetty A",          actual:285,   target:300, health:95.0,  status:"Good"   },
  { id:"PL-002", area:"Jetty B",          actual:187.5, target:300, health:62.5,  status:"Action" },
  { id:"PL-003", area:"Utility Corridor", actual:127.5, target:300, health:42.5,  status:"Action" },
  { id:"PR-001", area:"Pipe Rack South",  actual:210,   target:300, health:70.0,  status:"Action" },
  { id:"PR-002", area:"Pipe Rack North",  actual:190,   target:300, health:63.3,  status:"Action" },
  { id:"PR-003", area:"Loading Corridor", actual:275,   target:300, health:91.7,  status:"Good"   },
];

const utData = [
  { id:"PL-001", area:"Jetty A",          actual:7.8, nominal:8, health:97.5,  status:"Good"    },
  { id:"PL-002", area:"Jetty B",          actual:6.2, nominal:8, health:77.5,  status:"Monitor" },
  { id:"PL-003", area:"Utility Corridor", actual:4.9, nominal:8, health:61.25, status:"Action"  },
  { id:"PR-001", area:"Pipe Rack South",  actual:7.0, nominal:8, health:87.5,  status:"Good"    },
  { id:"PR-002", area:"Pipe Rack North",  actual:6.0, nominal:8, health:75.0,  status:"Monitor" },
  { id:"PR-003", area:"Loading Corridor", actual:7.5, nominal:8, health:93.75, status:"Good"    },
];

const integrityCalc = [
  { id:"PL-001", coatH:95.0,  thickH:97.5,  cr:0.033, rl:114.5, L:1, C:5, score:5,  cat:"Medium",  action:"Routine monitoring",                             trigger:"NO"  },
  { id:"PL-002", coatH:62.5,  thickH:77.5,  cr:0.300, rl:7.3,   L:3, C:3, score:9,  cat:"Medium",  action:"Thickness monitoring",                           trigger:"YES" },
  { id:"PL-003", coatH:42.5,  thickH:61.25, cr:0.517, rl:1.7,   L:4, C:5, score:20, cat:"Extreme", action:"Immediate engineering review / repair priority",  trigger:"YES" },
  { id:"PR-001", coatH:70.0,  thickH:87.5,  cr:0.167, rl:18.0,  L:3, C:5, score:15, cat:"High",    action:"Schedule corrective maintenance",                 trigger:"YES" },
  { id:"PR-002", coatH:63.3,  thickH:75.0,  cr:0.333, rl:6.0,   L:3, C:3, score:9,  cat:"Medium",  action:"Thickness monitoring",                           trigger:"YES" },
  { id:"PR-003", coatH:91.7,  thickH:93.75, cr:0.083, rl:42.2,  L:2, C:3, score:6,  cat:"Medium",  action:"Routine monitoring",                             trigger:"NO"  },
];

const findings = [
  { id:"FND-001", asset:"PL-001", area:"Jetty A",          risk:"Medium",  status:"Open",           desc:"Routine monitoring required",                    pic:"Integrity Engineer", due:"2026-12-01", priority:"3-Medium"   },
  { id:"FND-002", asset:"PL-002", area:"Jetty B",          risk:"Medium",  status:"Open",           desc:"Thickness monitoring — RL 7.3 yr",               pic:"Integrity Engineer", due:"2026-12-01", priority:"3-Medium"   },
  { id:"FND-003", asset:"PL-003", area:"Utility Corridor", risk:"Extreme", status:"Open - Critical",desc:"Immediate engineering review / repair priority",  pic:"Integrity Engineer", due:"2026-07-01", priority:"1-Critical" },
  { id:"FND-004", asset:"PR-001", area:"Pipe Rack South",  risk:"High",    status:"Open - Urgent",  desc:"Schedule corrective maintenance",                 pic:"Integrity Engineer", due:"2026-09-01", priority:"2-High"     },
  { id:"FND-005", asset:"PR-002", area:"Pipe Rack North",  risk:"Medium",  status:"Open",           desc:"Thickness monitoring — RL 6.0 yr",               pic:"Integrity Engineer", due:"2026-12-01", priority:"3-Medium"   },
  { id:"FND-006", asset:"PR-003", area:"Loading Corridor", risk:"Medium",  status:"Open",           desc:"Routine monitoring required",                    pic:"Integrity Engineer", due:"2026-12-01", priority:"3-Medium"   },
  { id:"FND-007", asset:"PL-001", area:"Jetty A",          risk:"Medium",  status:"Open",           desc:"Coating touch-up scheduled",                     pic:"Integrity Engineer", due:"2026-12-01", priority:"3-Medium"   },
  { id:"FND-008", asset:"PL-002", area:"Jetty B",          risk:"Medium",  status:"Open",           desc:"Recoating / coating repair required",             pic:"Integrity Engineer", due:"2026-12-01", priority:"3-Medium"   },
  { id:"FND-009", asset:"PL-003", area:"Utility Corridor", risk:"Extreme", status:"Open - Critical",desc:"Recoating priority — coating health critical",    pic:"Integrity Engineer", due:"2026-07-01", priority:"1-Critical" },
  { id:"FND-010", asset:"PR-001", area:"Pipe Rack South",  risk:"High",    status:"Open - Urgent",  desc:"Recoating / coating repair — below threshold",    pic:"Integrity Engineer", due:"2026-09-01", priority:"2-High"     },
  { id:"FND-011", asset:"PR-002", area:"Pipe Rack North",  risk:"Medium",  status:"Open",           desc:"Monitor coating — below 75% threshold",          pic:"Integrity Engineer", due:"2026-12-01", priority:"3-Medium"   },
  { id:"FND-012", asset:"PR-003", area:"Loading Corridor", risk:"Medium",  status:"Open",           desc:"Inspection required — monitor status",            pic:"Integrity Engineer", due:"2026-12-01", priority:"3-Medium"   },
];

const actionPlan = [
  { id:"ACT-001", asset:"PL-001", area:"Jetty A",          plan:"Routine monitoring",                            pct:0.90, status:"On Track",    due:"2026-09-30", period:"M6", finding:"FND-001", priority:"3-Medium"   },
  { id:"ACT-002", asset:"PL-002", area:"Jetty B",          plan:"Thickness monitoring",                          pct:0.70, status:"In Progress", due:"2026-09-30", period:"M6", finding:"FND-002", priority:"3-Medium"   },
  { id:"ACT-003", asset:"PL-003", area:"Utility Corridor", plan:"Immediate engineering review / repair priority", pct:0.50, status:"In Progress", due:"2026-09-30", period:"M6", finding:"FND-003", priority:"1-Critical" },
  { id:"ACT-004", asset:"PR-001", area:"Pipe Rack South",  plan:"Schedule corrective maintenance",                pct:0.80, status:"On Track",    due:"2026-09-30", period:"M6", finding:"FND-004", priority:"2-High"     },
  { id:"ACT-005", asset:"PR-002", area:"Pipe Rack North",  plan:"Thickness monitoring",                          pct:0.60, status:"In Progress", due:"2026-09-30", period:"M6", finding:"FND-005", priority:"3-Medium"   },
  { id:"ACT-006", asset:"PR-003", area:"Loading Corridor", plan:"Routine monitoring",                            pct:0.90, status:"On Track",    due:"2026-09-30", period:"M6", finding:"FND-006", priority:"3-Medium"   },
];

const reports = [
  { id:"M3",  status:"Complete", progress:100, date:"2026-06-07", owner:"Document Control", remarks:"Ready for management review"    },
  { id:"M6",  status:"Complete", progress:100, date:"2026-06-07", owner:"Document Control", remarks:"Ready for management review"    },
  { id:"M9",  status:"Draft",    progress:75,  date:"2026-06-07", owner:"Engineering",      remarks:"Draft report in progress"       },
  { id:"M12", status:"Pending",  progress:30,  date:"2026-06-07", owner:"Project Team",     remarks:"Awaiting final inspection data" },
];

const topMgmt = [
  { no:1, asset:"PL-003", risk:"Extreme", category:"Recoating Priority",  action:"Immediate Repair"  },
  { no:2, asset:"PR-001", risk:"High",    category:"Coating Fail",        action:"Corrective Maint." },
  { no:3, asset:"PL-002", risk:"Medium",  category:"Wall Thinning",       action:"Thickness Monitor" },
  { no:4, asset:"PR-002", risk:"Medium",  category:"Thinning",            action:"Monitor & Verify"  },
  { no:5, asset:"PR-003", risk:"Medium",  category:"Routine Check",       action:"Routine Monitoring"},
];

const topRiskAssets = [
  { asset:"Pipeline P-204",    score:22, risk:"Extreme" },
  { asset:"Tank T-101",        score:20, risk:"Extreme" },
  { asset:"Jetty Line J-03",   score:18, risk:"Extreme" },
  { asset:"Pipe Rack PR-002",  score:16, risk:"High"    },
  { asset:"Manifold M-01",     score:15, risk:"High"    },
  { asset:"Pipeline P-117",    score:14, risk:"High"    },
  { asset:"Valve Stn VS-04",   score:12, risk:"High"    },
  { asset:"Support SP-09",     score:11, risk:"Medium"  },
  { asset:"Line PL-003",       score:10, risk:"Medium"  },
];

const assetHealth = [
  { name:"Good",    value:2, color:"#00D4A4" },
  { name:"Fair",    value:3, color:"#3B82F6" },
  { name:"Monitor", value:1, color:"#F59E0B" },
  { name:"Critical",value:0, color:"#EF4444" },
];

const riskDist = [
  { name:"Low",     value:2, color:"#00D4A4" },
  { name:"Medium",  value:2, color:"#F59E0B" },
  { name:"High",    value:1, color:"#F97316" },
  { name:"Extreme", value:1, color:"#EF4444" },
];

const fieldCtrl = {
  daily: [
    { label:"Inspection completed", today:4,  week:18, status:"On Track",   sc:"#00D4A4" },
    { label:"New findings",         today:2,  week:7,  status:"Monitor",    sc:"#F59E0B" },
    { label:"Photo records",        today:6,  week:25, status:"Updated",    sc:"#00D4A4" },
    { label:"Action closed",        today:3,  week:10, status:"In Progress",sc:"#3B82F6" },
    { label:"Overdue actions",      today:1,  week:5,  status:"Attention",  sc:"#EF4444" },
    { label:"Photo review pending", today:2,  week:8,  status:"Monitor",    sc:"#F59E0B" },
  ],
};

const photoMonitoring = [
  { ref:"Photo-001", asset:"Pipeline P-204",  issue:"Damage / coating defect", pic:"Field Team"          },
  { ref:"Photo-002", asset:"Tank T-101",      issue:"Rust spot",               pic:"Inspection Engineer" },
  { ref:"Photo-003", asset:"Jetty Line J-03", issue:"Coating degradation",     pic:"Corrosion Engineer"  },
  { ref:"Photo-004", asset:"Pipe Rack PR-002",issue:"Support corrosion",       pic:"NDT Team"            },
  { ref:"Photo-005", asset:"Manifold M-01",   issue:"Monitoring",              pic:"Field Team"          },
];

const kpiThresholds = [
  { kpi:"Asset Integrity Index",      excellent:"≥90%", good:"85–89%", monitor:"70–84%", action:"<70%"  },
  { kpi:"Coating Health Index",       excellent:"≥90%", good:"85–89%", monitor:"75–84%", action:"<75%"  },
  { kpi:"Remaining Thickness Index",  excellent:"≥90%", good:"85–89%", monitor:"70–84%", action:"<70%"  },
  { kpi:"Action Completion %",        excellent:"≥90%", good:"85–89%", monitor:"70–84%", action:"<70%"  },
  { kpi:"Corrosion Risk Index",       excellent:"≤5",   good:"6–10",   monitor:"11–16",  action:">16"   },
];

const TABS = ["Executive","Tactical","Operational","Engineering","Risk & Action","Reporting"];
const riskColor = { Low:"#00D4A4", Medium:"#F59E0B", High:"#F97316", Extreme:"#EF4444" };
const statColor = { Complete:"#00D4A4", Draft:"#F59E0B", Pending:"#6B7280", "On Track":"#00D4A4", "In Progress":"#3B82F6", Overdue:"#EF4444" };
const hlthColor = { Good:"#00D4A4", Monitor:"#F59E0B", Action:"#EF4444" };
const critColor = { High:"#F97316", Medium:"#F59E0B", Low:"#00D4A4" };

// ── RESPONSIVE HOOK ────────────────────────────────────────────────────────────
function useBreakpoint() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const handle = () => setW(window.innerWidth);
    window.addEventListener("resize", handle);
    return () => window.removeEventListener("resize", handle);
  }, []);
  return { isMobile: w < 640, isTablet: w >= 640 && w < 1024, isDesktop: w >= 1024, w };
}

// ── HELPERS ────────────────────────────────────────────────────────────────────
function AnimNum({ to, suffix="", decimals=0, duration=1200 }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    const raf = (now) => {
      const p = Math.min((now - t0)/duration, 1);
      setV(+(to * (1 - Math.pow(1 - p, 3))).toFixed(decimals));
      if (p < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [to, decimals, duration]);
  return <>{v.toLocaleString("id-ID")}{suffix}</>;
}

function Gauge({ pct, color, size=90, thick=9 }) {
  const r = size/2 - thick;
  const c = 2 * Math.PI * r;
  const arc = (pct/100) * c * 0.75;
  const off = c * 0.125;
  return (
    <svg width={size} height={size} style={{ transform:"rotate(135deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1E2D3D" strokeWidth={thick}
        strokeDasharray={`${c*0.75} ${c}`} strokeDashoffset={-off} strokeLinecap="round"/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={thick}
        strokeDasharray={`${arc} ${c}`} strokeDashoffset={-off} strokeLinecap="round"
        style={{ transition:"stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)" }}/>
    </svg>
  );
}

function Bar2({ pct, color="#00D4A4", h=5 }) {
  return (
    <div style={{ height:h, background:"#1A2A3A", borderRadius:3, overflow:"hidden" }}>
      <div style={{ height:"100%", width:`${pct}%`, background:color, borderRadius:3,
        transition:"width 1.2s cubic-bezier(.4,0,.2,1)" }}/>
    </div>
  );
}

function Badge({ label, color }) {
  return (
    <span style={{ fontSize:10, fontWeight:700, color, background:color+"22",
      padding:"2px 8px", borderRadius:4, border:`1px solid ${color}44`, whiteSpace:"nowrap" }}>{label}</span>
  );
}

function Pulse({ color="#00D4A4" }) {
  return (
    <span style={{ position:"relative", display:"inline-flex", width:8, height:8 }}>
      <span style={{ position:"absolute", inset:0, borderRadius:"50%", background:color,
        opacity:0.5, animation:"ping 1.5s ease-in-out infinite" }}/>
      <span style={{ width:8, height:8, borderRadius:"50%", background:color }}/>
    </span>
  );
}

function Card({ children, style={}, glow=false }) {
  return (
    <div style={{ background:"linear-gradient(135deg,#0C1927 0%,#081422 100%)",
      border:`1px solid ${glow?"#00D4A433":"#1A2D40"}`, borderRadius:12, padding:"14px 16px",
      boxShadow:glow?"0 0 28px #00D4A412":"0 2px 14px #00000050",
      minWidth:0, ...style }}>
      {children}
    </div>
  );
}

function STitle({ children }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
      <div style={{ width:3, height:14, background:"#00D4A4", borderRadius:2 }}/>
      <span style={{ fontSize:10, fontWeight:700, letterSpacing:"0.13em",
        color:"#4A7A8A", textTransform:"uppercase" }}>{children}</span>
    </div>
  );
}

function TH({ c, children }) {
  return <th style={{ textAlign:"left", fontSize:10, fontWeight:700,
    letterSpacing:"0.08em", padding:"0 10px 8px 0", textTransform:"uppercase",
    color: c || "#3A6070" }}>{children}</th>;
}

function TD({ children, mono, style={} }) {
  return <td style={{ padding:"7px 10px 7px 0", fontSize:11, color:"#6A90A0",
    fontFamily:mono?"monospace":undefined, ...style }}>{children}</td>;
}

function ScrollTable({ children }) {
  return (
    <div style={{ overflowX:"auto", WebkitOverflowScrolling:"touch", width:"100%" }}>
      <table style={{ minWidth:"100%", borderCollapse:"collapse", whiteSpace:"nowrap" }}>
        {children}
      </table>
    </div>
  );
}

// ── RISK MATRIX ────────────────────────────────────────────────────────────────
function RiskMatrix() {
  const scoreColor = (l, c) => {
    const s = l * c;
    if (s >= 17) return "#EF444490";
    if (s >= 10) return "#F9731690";
    if (s >= 5)  return "#F59E0B80";
    return "#00D4A460";
  };

  const byCell = {};
  integrityCalc.forEach(a => {
    const k = `${a.L}-${a.C}`;
    if (!byCell[k]) byCell[k] = [];
    byCell[k].push(a.id);
  });

  return (
    <div>
      <div style={{ fontSize:9, color:"#4A7A8A", marginBottom:8, letterSpacing:"0.04em" }}>
        LIKELIHOOD ↑ &nbsp;•&nbsp; CONSEQUENCE →
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"22px repeat(5,1fr)", gap:3, fontSize:10 }}>
        {[5,4,3,2,1].map(l => [
          <div key={`l${l}`} style={{ display:"flex", alignItems:"center", justifyContent:"center",
            color:"#3A6070", fontWeight:700, fontFamily:"monospace", fontSize:9 }}>{l}</div>,
          ...[1,2,3,4,5].map(c => {
            const ids = byCell[`${l}-${c}`] || [];
            return (
              <div key={`${l}-${c}`} style={{ background:scoreColor(l,c), borderRadius:4,
                border:"1px solid #0A1A2A", padding:"3px 1px", minHeight:34,
                display:"flex", flexDirection:"column", alignItems:"center",
                justifyContent:"center", gap:2 }}>
                <span style={{ color:"#fff", fontFamily:"monospace", fontSize:9,
                  fontWeight:700, opacity:0.9 }}>{l*c}</span>
                {ids.map(id => (
                  <span key={id} style={{ fontSize:7, color:"#fff", background:"#00000060",
                    borderRadius:3, padding:"1px 3px", lineHeight:1.4 }}>{id}</span>
                ))}
              </div>
            );
          })
        ])}
        <div/>
        {[1,2,3,4,5].map(c => (
          <div key={c} style={{ textAlign:"center", color:"#3A6070", fontWeight:700,
            fontFamily:"monospace", fontSize:9, marginTop:2 }}>{c}</div>
        ))}
      </div>
      <div style={{ display:"flex", gap:10, marginTop:8, flexWrap:"wrap" }}>
        {[["Extreme","#EF4444"],["High","#F97316"],["Medium","#F59E0B"],["Low","#00D4A4"]].map(([k,v])=>(
          <div key={k} style={{ display:"flex", alignItems:"center", gap:4 }}>
            <span style={{ width:9, height:9, borderRadius:2, background:v+"90" }}/>
            <span style={{ fontSize:9, color:"#4A7080" }}>{k}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── EXECUTIVE TAB ─────────────────────────────────────────────────────────────
function ExecutiveView() {
  const kpiCards = [
    { label:"Integrity Index",     val:KPI.integrityIndex,     unit:"%",  color:"#00D4A4", icon:"🛡", sub:"Strategic composite health"   },
    { label:"High Risk Assets",    val:KPI.highRiskAssets,     unit:"",   color:"#EF4444", icon:"⚠️", sub:"Immediate attention required"  },
    { label:"Open Findings",       val:KPI.openFindings,       unit:"",   color:"#F59E0B", icon:"🔍", sub:"Active findings"               },
    { label:"Action Completion",   val:KPI.actionCompletion,   unit:"%",  color:"#3B82F6", icon:"✅", sub:"Corrective action closure"     },
    { label:"Inspection Progress", val:KPI.inspectionProgress, unit:"%",  color:"#00D4A4", icon:"📐", sub:"Inspection compliance"         },
    { label:"Risk Exposure Score", val:KPI.riskExposure,       unit:"",   color:"#F97316", icon:"📊", sub:"Weighted risk score"           },
  ];

  return (
    <div className="view-stack">
      {/* Executive Summary */}
      <Card style={{ borderLeft:"3px solid #00D4A4", background:"linear-gradient(90deg,#0A1F30,#081422)" }}>
        <div style={{ display:"flex", gap:10 }}>
          <span style={{ fontSize:20, flexShrink:0 }}>📋</span>
          <div>
            <div style={{ fontSize:11, fontWeight:700, color:"#00D4A4", letterSpacing:"0.1em", marginBottom:6 }}>
              EXECUTIVE SUMMARY — V17.7
            </div>
            <div className="summary-text">
              • Integrity Index saat ini <b style={{ color:"#00D4A4" }}>84%</b> dan inspection progress <b style={{ color:"#00D4A4" }}>91%</b>.<br/>
              • Terdapat <b style={{ color:"#EF4444" }}>3 high-risk assets</b> dan <b style={{ color:"#F59E0B" }}>12 open findings</b> yang perlu dimonitor.<br/>
              • Action completion berada pada <b style={{ color:"#F59E0B" }}>78%</b>; fokus pada aset dengan risk score tertinggi.<br/>
              • Risk exposure score = <b style={{ color:"#F97316" }}>68</b> — review mingguan direkomendasikan.
            </div>
          </div>
        </div>
      </Card>

      {/* KPI Strip */}
      <div className="g-kpi">
        {kpiCards.map((k,i) => (
          <Card key={i} glow={i===0}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <span style={{ fontSize:15 }}>{k.icon}</span>
              <Pulse color={k.color}/>
            </div>
            <div style={{ fontFamily:"monospace", fontSize:24, fontWeight:800, color:k.color, lineHeight:1 }}>
              <AnimNum to={k.val} suffix={k.unit}/>
            </div>
            <div style={{ fontSize:10, color:"#5A8090", marginTop:4 }}>{k.label}</div>
            <div style={{ fontSize:9, color:"#344A5A", marginTop:3 }}>{k.sub}</div>
          </Card>
        ))}
      </div>

      {/* Middle Row: Trend + Donuts */}
      <div className="g-3col">
        <Card>
          <STitle>Integrity Index Trend</STitle>
          <ResponsiveContainer width="100%" height={175}>
            <AreaChart data={integrityTrend}>
              <defs>
                <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00D4A4" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#00D4A4" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3B82F6" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#152030"/>
              <XAxis dataKey="period" tick={{ fill:"#3A6070", fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis domain={[60,100]} tick={{ fill:"#3A6070", fontSize:10 }} axisLine={false} tickLine={false} unit="%"/>
              <Tooltip contentStyle={{ background:"#0C1927", border:"1px solid #1E3050", borderRadius:8, fontSize:11 }}/>
              <Area type="monotone" dataKey="integrity" stroke="#00D4A4" fill="url(#ig)" strokeWidth={2.5}
                name="Integrity" dot={{ fill:"#00D4A4", r:3 }} activeDot={{ r:5 }}/>
              <Area type="monotone" dataKey="coating"   stroke="#3B82F6" fill="url(#cg)" strokeWidth={2}
                name="Coating" dot={{ fill:"#3B82F6", r:3 }}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <STitle>Asset Health</STitle>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <ResponsiveContainer width={100} height={100}>
              <PieChart>
                <Pie data={assetHealth} cx="50%" cy="50%" innerRadius={28} outerRadius={46}
                  dataKey="value" startAngle={90} endAngle={-270}>
                  {assetHealth.map((e,i)=><Cell key={i} fill={e.color}/>)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {assetHealth.map((e,i)=>(
                <div key={i} style={{ display:"flex", alignItems:"center", gap:7 }}>
                  <span style={{ width:8, height:8, borderRadius:2, background:e.color, flexShrink:0 }}/>
                  <span style={{ fontSize:11, color:"#6A90A0", flex:1 }}>{e.name}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:e.color, fontFamily:"monospace" }}>{e.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <STitle>Risk Distribution</STitle>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <ResponsiveContainer width={100} height={100}>
              <PieChart>
                <Pie data={riskDist} cx="50%" cy="50%" innerRadius={28} outerRadius={46}
                  dataKey="value" startAngle={90} endAngle={-270}>
                  {riskDist.map((e,i)=><Cell key={i} fill={e.color}/>)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {riskDist.map((e,i)=>(
                <div key={i} style={{ display:"flex", alignItems:"center", gap:7 }}>
                  <span style={{ width:8, height:8, borderRadius:2, background:e.color, flexShrink:0 }}/>
                  <span style={{ fontSize:11, color:"#6A90A0", flex:1 }}>{e.name}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:e.color, fontFamily:"monospace" }}>{e.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="g-2l">
        <Card>
          <STitle>Top Management Attention</STitle>
          <ScrollTable>
            <thead>
              <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
                {["No","Asset","Risk","Category","Action"].map(h=><TH key={h}>{h}</TH>)}
              </tr>
            </thead>
            <tbody>
              {topMgmt.map((r,i)=>(
                <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                  <TD mono style={{ color:"#344A5A" }}>{r.no}</TD>
                  <TD style={{ fontWeight:600, color:"#A0C4D8" }}>{r.asset}</TD>
                  <TD><Badge label={r.risk} color={riskColor[r.risk]}/></TD>
                  <TD>{r.category}</TD>
                  <TD style={{ color:"#8AAFC4" }}>{r.action}</TD>
                </tr>
              ))}
            </tbody>
          </ScrollTable>
        </Card>

        <Card>
          <STitle>Report Center Readiness</STitle>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {reports.map((r,i)=>(
              <div key={i} style={{ background:"#081220", borderRadius:8, padding:"11px 13px",
                border:`1px solid ${statColor[r.status]}33` }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                    <span style={{ fontFamily:"monospace", fontSize:12, fontWeight:700, color:"#A0C4D8" }}>
                      Report {r.id}
                    </span>
                    <Badge label={r.status} color={statColor[r.status]}/>
                  </div>
                  <span style={{ fontFamily:"monospace", fontSize:12, fontWeight:700, color:statColor[r.status] }}>
                    {r.progress}%
                  </span>
                </div>
                <Bar2 pct={r.progress} color={statColor[r.status]}/>
                <div style={{ fontSize:9, color:"#2A4050", marginTop:5 }}>{r.remarks} • {r.date}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── TACTICAL TAB ──────────────────────────────────────────────────────────────
function TacticalView() {
  return (
    <div className="view-stack">
      {/* Gauges */}
      <div className="g-gauge">
        {[
          { label:"Inspection Progress",  pct:91, color:"#00D4A4", comment:"Inspection compliance is on track"     },
          { label:"Action Completion",    pct:78, color:"#F59E0B", comment:"Corrective action closure needs focus" },
          { label:"Integrity Index",      pct:84, color:"#3B82F6", comment:"Strategic composite health"           },
        ].map((g,i)=>(
          <Card key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
            <STitle>{g.label}</STitle>
            <div style={{ position:"relative", width:90, height:90 }}>
              <Gauge pct={g.pct} color={g.color}/>
              <div style={{ position:"absolute", top:"50%", left:"50%",
                transform:"translate(-50%,-58%)", textAlign:"center" }}>
                <div style={{ fontFamily:"monospace", fontSize:18, fontWeight:800, color:g.color }}>{g.pct}%</div>
              </div>
            </div>
            <Bar2 pct={g.pct} color={g.color} h={4}/>
            <div style={{ fontSize:11, color:"#6A90A0", textAlign:"center", lineHeight:1.4 }}>{g.comment}</div>
          </Card>
        ))}
      </div>

      {/* Top Assets + Risk Matrix */}
      <div className="g-2a">
        <Card>
          <STitle>Top Critical Assets — Risk Score</STitle>
          <ResponsiveContainer width="100%" height={225}>
            <BarChart data={topRiskAssets} layout="vertical" barSize={13} margin={{ left:20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#152030" horizontal={false}/>
              <XAxis type="number" tick={{ fill:"#3A6070", fontSize:10 }} axisLine={false} tickLine={false} domain={[0,25]}/>
              <YAxis type="category" dataKey="asset" tick={{ fill:"#6A90A0", fontSize:9 }}
                axisLine={false} tickLine={false} width={110}/>
              <Tooltip contentStyle={{ background:"#0C1927", border:"1px solid #1E3050", borderRadius:8, fontSize:11 }}
                formatter={(v)=>[v,"Risk Score"]}/>
              <Bar dataKey="score" radius={[0,4,4,0]}>
                {topRiskAssets.map((e,i)=><Cell key={i} fill={riskColor[e.risk]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", gap:14, marginTop:6, flexWrap:"wrap" }}>
            {Object.entries(riskColor).map(([k,v])=>(
              <div key={k} style={{ display:"flex", alignItems:"center", gap:5 }}>
                <span style={{ width:10, height:10, borderRadius:2, background:v }}/>
                <span style={{ fontSize:10, color:"#4A7080" }}>{k}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <STitle>Risk Matrix (5×5)</STitle>
          <RiskMatrix/>
        </Card>
      </div>

      {/* Risk Summary + Workflow */}
      <div className="g-2b">
        <Card>
          <STitle>Risk Summary</STitle>
          <div className="g-rs2">
            {[
              { level:"Extreme", count:1, desc:"Immediate management review", color:"#EF4444" },
              { level:"High",    count:1, desc:"Engineering action plan",     color:"#F97316" },
              { level:"Medium",  count:2, desc:"Monitor and verify",          color:"#F59E0B" },
              { level:"Low",     count:2, desc:"Routine inspection",          color:"#00D4A4" },
            ].map((r,i)=>(
              <div key={i} style={{ background:"#081220", borderRadius:10, padding:"12px",
                border:`1px solid ${r.color}44`, textAlign:"center" }}>
                <div style={{ fontFamily:"monospace", fontSize:28, fontWeight:800, color:r.color, lineHeight:1 }}>{r.count}</div>
                <div style={{ marginTop:6 }}><Badge label={r.level} color={r.color}/></div>
                <div style={{ fontSize:9, color:"#4A6070", marginTop:6, lineHeight:1.4 }}>{r.desc}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <STitle>Integrity Workflow Status</STitle>
          <div className="g-wf2">
            {[
              { label:"Inspection → Engineer Calc", pct:91, color:"#00D4A4" },
              { label:"Findings Registered",        pct:84, color:"#3B82F6" },
              { label:"Risk Register Updated",      pct:78, color:"#A78BFA" },
              { label:"Action Plan Issued",         pct:72, color:"#F59E0B" },
              { label:"Action Closed",              pct:68, color:"#F97316" },
              { label:"KPI Dashboard Synced",       pct:84, color:"#00D4A4" },
            ].map((s,i)=>(
              <div key={i} style={{ background:"#081220", borderRadius:8, padding:"10px 12px",
                border:"1px solid #152030" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:10, color:"#6A90A0" }}>{s.label}</span>
                  <span style={{ fontSize:11, fontWeight:700, color:s.color, fontFamily:"monospace" }}>{s.pct}%</span>
                </div>
                <Bar2 pct={s.pct} color={s.color}/>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── OPERATIONAL TAB ───────────────────────────────────────────────────────────
function OperationalView() {
  return (
    <div className="view-stack">
      {/* Field Control */}
      <Card>
        <STitle>Daily Field Control</STitle>
        <div className="g-field">
          {fieldCtrl.daily.map((f,i)=>(
            <div key={i} style={{ background:"#081220", borderRadius:10, padding:"12px 10px",
              border:`1px solid ${f.sc}33`, textAlign:"center" }}>
              <div style={{ fontFamily:"monospace", fontSize:26, fontWeight:800, color:f.sc, lineHeight:1 }}>{f.today}</div>
              <div style={{ fontSize:9, color:"#4A6070", marginTop:4, lineHeight:1.4 }}>{f.label}</div>
              <div style={{ marginTop:7 }}><Badge label={f.status} color={f.sc}/></div>
              <div style={{ fontSize:9, color:"#2A4050", marginTop:6 }}>
                <span style={{ color:"#3A6070" }}>week: </span>
                <span style={{ color:f.sc, fontFamily:"monospace" }}>{f.week}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Findings + Action Plan */}
      <div className="g-2a">
        <Card>
          <STitle>Findings Register (12 open)</STitle>
          <ScrollTable>
            <thead>
              <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
                {["ID","Asset","Area","Risk","Status","Due"].map(h=><TH key={h}>{h}</TH>)}
              </tr>
            </thead>
            <tbody>
              {findings.map((f,i)=>(
                <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                  <TD mono style={{ color:"#344A5A" }}>{f.id}</TD>
                  <TD style={{ fontWeight:600, color:"#A0C4D8" }}>{f.asset}</TD>
                  <TD style={{ color:"#5A7A8A" }}>{f.area}</TD>
                  <TD><Badge label={f.risk} color={riskColor[f.risk]}/></TD>
                  <TD><Badge label={f.status} color={
                    f.status==="Open - Critical"?"#EF4444":f.status==="Open - Urgent"?"#F97316":"#F59E0B"
                  }/></TD>
                  <TD mono style={{ color:"#3A5060" }}>{f.due}</TD>
                </tr>
              ))}
            </tbody>
          </ScrollTable>
        </Card>

        <Card>
          <STitle>Action Plan Completion</STitle>
          <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
            {actionPlan.map((a,i)=>{
              const c = a.status==="On Track"?"#00D4A4":a.status==="In Progress"?"#3B82F6":"#EF4444";
              return (
                <div key={i} style={{ background:"#081220", borderRadius:8, padding:"10px 12px",
                  border:`1px solid ${c}33` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span style={{ fontFamily:"monospace", fontSize:11, fontWeight:700, color:"#A0C4D8" }}>{a.id}</span>
                      <span style={{ fontSize:10, color:"#5A7A8A" }}>{a.asset}</span>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                      <Badge label={a.status} color={c}/>
                      <span style={{ fontFamily:"monospace", fontSize:11, fontWeight:700, color:c }}>
                        {(a.pct*100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <Bar2 pct={a.pct*100} color={c}/>
                  <div style={{ fontSize:9, color:"#2A4050", marginTop:5 }}>{a.plan}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Photo Monitoring */}
      <Card>
        <STitle>Photo Monitoring Panel</STitle>
        <div className="g-photo">
          {photoMonitoring.map((p,i)=>(
            <div key={i} style={{ background:"#081220", borderRadius:10, padding:"12px",
              border:"1px solid #1A2D40" }}>
              <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:8 }}>
                <span style={{ fontSize:16 }}>📷</span>
                <span style={{ fontFamily:"monospace", fontSize:11, fontWeight:700, color:"#00D4A4" }}>{p.ref}</span>
              </div>
              <div style={{ fontSize:11, fontWeight:600, color:"#A0C4D8", marginBottom:4 }}>{p.asset}</div>
              <div style={{ fontSize:10, color:"#F59E0B", marginBottom:8, lineHeight:1.4 }}>{p.issue}</div>
              <div style={{ fontSize:9, color:"#3A5060" }}>{p.pic}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── ENGINEERING TAB ───────────────────────────────────────────────────────────
function EngineeringView() {
  const { isMobile } = useBreakpoint();
  const FORMULAS = [
    ["Coating Health","DFT Actual / DFT Target × 100%"],
    ["Thickness Health","UT Actual / UT Nominal × 100%"],
    ["Corrosion Rate","(UT Nominal − UT Actual) / Δt"],
    ["Remaining Life","(UT Actual − Tmin) / Corr. Rate"],
    ["Risk Score","L × C"],
  ];

  return (
    <div className="view-stack">

      {/* Formula Banner */}
      <Card style={{ borderLeft:"3px solid #3B82F6" }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
          <span style={{ fontSize:11, fontWeight:700, color:"#3B82F6",
            whiteSpace:"nowrap", marginRight:2 }}>INTEGRITY FORMULAS</span>
          {FORMULAS.map(([k,v])=>(
            <div key={k} className="formula-item">
              <span style={{ fontSize:10, color:"#3B82F6", fontWeight:700 }}>{k}</span>
              <span className="formula-val" style={{ fontSize:10, color:"#4A7090" }}>: {v}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* DFT + UT tables — stack on mobile */}
      <div className="g-2e">
        <Card>
          <STitle>DFT — Coating Health</STitle>
          <ScrollTable>
            <thead>
              <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
                {["Asset","Area","Actual µm","Target","Health","Status"].map(h=><TH key={h}>{h}</TH>)}
              </tr>
            </thead>
            <tbody>
              {dftData.map((d,i)=>(
                <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                  <td className="col-sticky"
                    style={{ padding:"7px 10px 7px 0", fontSize:11, fontWeight:700, color:"#A0C4D8" }}>
                    {d.id}
                  </td>
                  <TD style={{ color:"#5A7A8A" }}>{d.area}</TD>
                  <TD mono style={{ color:"#C8D8E8" }}>{d.actual}</TD>
                  <TD mono style={{ color:"#3A6070" }}>{d.target}</TD>
                  <td style={{ padding:"7px 10px 7px 0" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <div style={{ width:44, height:4, background:"#1A2A3A", borderRadius:2,
                        overflow:"hidden", flexShrink:0 }}>
                        <div style={{ width:`${d.health}%`, height:"100%",
                          background:hlthColor[d.status]||"#6B7280", borderRadius:2 }}/>
                      </div>
                      <span style={{ fontSize:11, fontFamily:"monospace",
                        color:hlthColor[d.status]||"#6B7280", fontWeight:600 }}>
                        {d.health.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <TD><Badge label={d.status} color={hlthColor[d.status]||"#6B7280"}/></TD>
                </tr>
              ))}
            </tbody>
          </ScrollTable>
        </Card>

        <Card>
          <STitle>UT — Thickness Health</STitle>
          <ScrollTable>
            <thead>
              <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
                {["Asset","Area","Actual mm","Nominal","Health","Status"].map(h=><TH key={h}>{h}</TH>)}
              </tr>
            </thead>
            <tbody>
              {utData.map((d,i)=>(
                <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                  <td className="col-sticky"
                    style={{ padding:"7px 10px 7px 0", fontSize:11, fontWeight:700, color:"#A0C4D8" }}>
                    {d.id}
                  </td>
                  <TD style={{ color:"#5A7A8A" }}>{d.area}</TD>
                  <TD mono style={{ color:"#C8D8E8" }}>{d.actual}</TD>
                  <TD mono style={{ color:"#3A6070" }}>{d.nominal}</TD>
                  <td style={{ padding:"7px 10px 7px 0" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <div style={{ width:44, height:4, background:"#1A2A3A", borderRadius:2,
                        overflow:"hidden", flexShrink:0 }}>
                        <div style={{ width:`${d.health}%`, height:"100%",
                          background:hlthColor[d.status]||"#6B7280", borderRadius:2 }}/>
                      </div>
                      <span style={{ fontSize:11, fontFamily:"monospace",
                        color:hlthColor[d.status]||"#6B7280", fontWeight:600 }}>
                        {d.health.toFixed(2)}%
                      </span>
                    </div>
                  </td>
                  <TD><Badge label={d.status} color={hlthColor[d.status]||"#6B7280"}/></TD>
                </tr>
              ))}
            </tbody>
          </ScrollTable>
        </Card>
      </div>

      {/* Integrity Calculation Engine — wide table, horizontal scroll */}
      <Card>
        <STitle>Integrity Calculation Engine</STitle>
        {isMobile && (
          <div style={{ fontSize:10, color:"#3A6070", marginBottom:8 }}>
            Geser ke kanan untuk melihat semua kolom →
          </div>
        )}
        <ScrollTable>
          <thead>
            <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
              {["Asset","Coat%","Thick%","Corr Rate","Rem Life","L","C","Score","Category","Action","Trigger"].map(h=>(
                <TH key={h}>{h}</TH>
              ))}
            </tr>
          </thead>
          <tbody>
            {integrityCalc.map((r,i)=>(
              <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                <td className="col-sticky"
                  style={{ padding:"7px 10px 7px 0", fontSize:11, fontWeight:700, color:"#A0C4D8" }}>
                  {r.id}
                </td>
                <td style={{ padding:"7px 10px 7px 0" }}>
                  <span style={{ fontFamily:"monospace", fontSize:11, fontWeight:600,
                    color:r.coatH>=90?"#00D4A4":r.coatH>=75?"#F59E0B":"#EF4444" }}>
                    {r.coatH.toFixed(1)}%
                  </span>
                </td>
                <td style={{ padding:"7px 10px 7px 0" }}>
                  <span style={{ fontFamily:"monospace", fontSize:11, fontWeight:600,
                    color:r.thickH>=90?"#00D4A4":r.thickH>=70?"#F59E0B":"#EF4444" }}>
                    {r.thickH.toFixed(1)}%
                  </span>
                </td>
                <TD mono style={{ color:"#8AAFC4" }}>{r.cr.toFixed(3)}</TD>
                <td style={{ padding:"7px 10px 7px 0" }}>
                  <span style={{ fontFamily:"monospace", fontSize:11, fontWeight:600,
                    color:r.rl<5?"#EF4444":r.rl<10?"#F97316":r.rl<20?"#F59E0B":"#00D4A4" }}>
                    {r.rl.toFixed(1)} yr
                  </span>
                </td>
                <TD mono style={{ color:"#8AAFC4", textAlign:"center" }}>{r.L}</TD>
                <TD mono style={{ color:"#8AAFC4", textAlign:"center" }}>{r.C}</TD>
                <TD mono style={{ fontWeight:700, color:riskColor[r.cat], fontSize:14 }}>{r.score}</TD>
                <TD><Badge label={r.cat} color={riskColor[r.cat]}/></TD>
                <td style={{ padding:"7px 10px 7px 0", whiteSpace:"normal",
                  maxWidth:150, fontSize:11, color:"#7A9EAE", lineHeight:1.4 }}>
                  {r.action}
                </td>
                <TD>
                  <span style={{ fontSize:11, fontWeight:700,
                    color:r.trigger==="YES"?"#EF4444":"#00D4A4" }}>{r.trigger}</span>
                </TD>
              </tr>
            ))}
          </tbody>
        </ScrollTable>
      </Card>

      {/* Asset Register */}
      <Card>
        <STitle>Asset Register</STitle>
        <ScrollTable>
          <thead>
            <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
              {["Asset ID","Name","Area","Type","Service","Length","Dia","Yr","Criticality","Status"].map(h=>(
                <TH key={h}>{h}</TH>
              ))}
            </tr>
          </thead>
          <tbody>
            {assets.map((a,i)=>(
              <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                <td className="col-sticky"
                  style={{ padding:"7px 10px 7px 0", fontSize:11, fontFamily:"monospace",
                    fontWeight:700, color:"#00D4A4" }}>
                  {a.id}
                </td>
                <TD style={{ color:"#A0C4D8", fontWeight:600 }}>{a.name}</TD>
                <TD style={{ color:"#5A7A8A" }}>{a.area}</TD>
                <TD>{a.type}</TD>
                <TD style={{ color:"#5A7A8A" }}>{a.service}</TD>
                <TD mono>{a.length} m</TD>
                <TD mono>{a.dia}</TD>
                <TD mono>{a.year}</TD>
                <TD><Badge label={a.crit} color={critColor[a.crit]}/></TD>
                <TD><span style={{ fontSize:11, color:"#00D4A4" }}>● {a.status}</span></TD>
              </tr>
            ))}
          </tbody>
        </ScrollTable>
      </Card>

    </div>
  );
}

// ── RISK & ACTION TAB ─────────────────────────────────────────────────────────
function RiskActionView() {
  const sorted = [...integrityCalc].sort((a,b)=>b.score-a.score);
  return (
    <div className="view-stack">
      <div className="g-2e">
        <Card>
          <STitle>Risk Matrix — Assets Plotted</STitle>
          <RiskMatrix/>
        </Card>

        <Card>
          <STitle>Risk Register Summary</STitle>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {sorted.map((r,i)=>(
              <div key={i} style={{ background:"#081220", borderRadius:8, padding:"10px 13px",
                border:`1px solid ${riskColor[r.cat]}33`,
                display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontFamily:"monospace", fontSize:20, fontWeight:800,
                    color:riskColor[r.cat], minWidth:30 }}>{r.score}</span>
                  <div>
                    <div style={{ fontSize:12, fontWeight:700, color:"#A0C4D8" }}>{r.id}</div>
                    <div style={{ fontSize:10, color:"#4A6070" }}>L{r.L} × C{r.C}</div>
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:7, flexWrap:"wrap" }}>
                  <Badge label={r.cat} color={riskColor[r.cat]}/>
                  <span style={{ fontSize:10, color:"#4A6070", maxWidth:160 }}>{r.action}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <STitle>Risk Register — Full View</STitle>
        <ScrollTable>
          <thead>
            <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
              {["Asset","Area","L","C","Score","Category","Rem. Life","Recommendation"].map(h=><TH key={h}>{h}</TH>)}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r,i)=>(
              <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                <TD style={{ fontWeight:700, color:"#A0C4D8" }}>{r.id}</TD>
                <TD style={{ color:"#5A7A8A" }}>{assets.find(a=>a.id===r.id)?.area}</TD>
                <TD mono style={{ textAlign:"center", color:"#8AAFC4" }}>{r.L}</TD>
                <TD mono style={{ textAlign:"center", color:"#8AAFC4" }}>{r.C}</TD>
                <TD><span style={{ fontFamily:"monospace", fontSize:14, fontWeight:800, color:riskColor[r.cat] }}>{r.score}</span></TD>
                <TD><Badge label={r.cat} color={riskColor[r.cat]}/></TD>
                <TD mono style={{ fontWeight:600,
                  color:r.rl<5?"#EF4444":r.rl<10?"#F97316":r.rl<20?"#F59E0B":"#00D4A4" }}>{r.rl.toFixed(1)}</TD>
                <TD style={{ color:"#7A9EAE" }}>{r.action}</TD>
              </tr>
            ))}
          </tbody>
        </ScrollTable>
      </Card>

      <Card>
        <STitle>Action Plan</STitle>
        <ScrollTable>
          <thead>
            <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
              {["ID","Asset","Area","Plan","Progress","Status","Due","Period","Finding","Priority"].map(h=><TH key={h}>{h}</TH>)}
            </tr>
          </thead>
          <tbody>
            {actionPlan.map((a,i)=>{
              const c = a.status==="On Track"?"#00D4A4":a.status==="In Progress"?"#3B82F6":"#EF4444";
              const pc = a.pct*100;
              return (
                <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                  <TD mono style={{ color:"#344A5A" }}>{a.id}</TD>
                  <TD style={{ fontWeight:600, color:"#A0C4D8" }}>{a.asset}</TD>
                  <TD style={{ color:"#5A7A8A" }}>{a.area}</TD>
                  <TD style={{ color:"#7A9EAE" }}>{a.plan}</TD>
                  <td style={{ padding:"7px 10px 7px 0", minWidth:90 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <div style={{ flex:1, height:4, background:"#1A2A3A", borderRadius:2, overflow:"hidden" }}>
                        <div style={{ width:`${pc}%`, height:"100%", background:c, borderRadius:2 }}/>
                      </div>
                      <span style={{ fontFamily:"monospace", fontSize:11, fontWeight:700, color:c, minWidth:28 }}>
                        {pc.toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <TD><Badge label={a.status} color={c}/></TD>
                  <TD mono style={{ color:"#3A5060" }}>{a.due}</TD>
                  <TD mono style={{ color:"#3A5060" }}>{a.period}</TD>
                  <TD mono style={{ color:"#344A5A" }}>{a.finding}</TD>
                  <TD><Badge label={a.priority} color={
                    a.priority==="1-Critical"?"#EF4444":a.priority==="2-High"?"#F97316":"#F59E0B"
                  }/></TD>
                </tr>
              );
            })}
          </tbody>
        </ScrollTable>
      </Card>

      <Card>
        <STitle>KPI Threshold Config</STitle>
        <ScrollTable>
          <thead>
            <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
              <TH>KPI</TH>
              <TH c="#00D4A4">Excellent</TH>
              <TH c="#3B82F6">Good</TH>
              <TH c="#F59E0B">Monitor</TH>
              <TH c="#EF4444">Action Required</TH>
            </tr>
          </thead>
          <tbody>
            {kpiThresholds.map((k,i)=>(
              <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                <TD style={{ fontWeight:600, color:"#A0C4D8" }}>{k.kpi}</TD>
                <TD style={{ color:"#00D4A4", fontFamily:"monospace", fontWeight:600 }}>{k.excellent}</TD>
                <TD style={{ color:"#3B82F6", fontFamily:"monospace", fontWeight:600 }}>{k.good}</TD>
                <TD style={{ color:"#F59E0B", fontFamily:"monospace", fontWeight:600 }}>{k.monitor}</TD>
                <TD style={{ color:"#EF4444", fontFamily:"monospace", fontWeight:600 }}>{k.action}</TD>
              </tr>
            ))}
          </tbody>
        </ScrollTable>
      </Card>
    </div>
  );
}

// ── REPORTING TAB ─────────────────────────────────────────────────────────────
function ReportingView() {
  return (
    <div className="view-stack">
      <div className="g-rpt">
        {reports.map((r,i)=>{
          const c = statColor[r.status] || "#6B7280";
          return (
            <Card key={i} glow={r.status==="Complete"} style={{ border:`1px solid ${c}40` }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                <div>
                  <div style={{ fontFamily:"monospace", fontSize:20, fontWeight:800, color:c }}>Report {r.id}</div>
                  <Badge label={r.status} color={c}/>
                </div>
                <div style={{ fontFamily:"monospace", fontSize:28, fontWeight:900, color:c, opacity:0.8 }}>
                  {r.progress}%
                </div>
              </div>
              <Bar2 pct={r.progress} color={c} h={6}/>
              <div style={{ marginTop:10, fontSize:11, color:"#6A90A0", lineHeight:1.6 }}>
                <div><span style={{ color:"#3A6070" }}>Owner: </span>{r.owner}</div>
                <div><span style={{ color:"#3A6070" }}>Updated: </span>{r.date}</div>
              </div>
              <div style={{ marginTop:8, fontSize:10, color:"#F59E0B", background:"#F59E0B15",
                borderRadius:6, padding:"6px 10px", border:"1px solid #F59E0B33" }}>
                {r.remarks}
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <STitle>Multi-Metric Trend — Baseline to M12</STitle>
        <div className="g-trend">
          <div>
            <div style={{ fontSize:10, color:"#4A7080", marginBottom:8 }}>Integrity Index & Coating Health (%)</div>
            <ResponsiveContainer width="100%" height={175}>
              <LineChart data={integrityTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#152030"/>
                <XAxis dataKey="period" tick={{ fill:"#3A6070", fontSize:10 }} axisLine={false} tickLine={false}/>
                <YAxis domain={[60,100]} tick={{ fill:"#3A6070", fontSize:10 }} axisLine={false} tickLine={false} unit="%"/>
                <Tooltip contentStyle={{ background:"#0C1927", border:"1px solid #1E3050", borderRadius:8, fontSize:11 }}/>
                <Legend wrapperStyle={{ fontSize:10 }}/>
                <Line type="monotone" dataKey="integrity" stroke="#00D4A4" strokeWidth={2.5}
                  dot={{ fill:"#00D4A4", r:4 }} name="Integrity"/>
                <Line type="monotone" dataKey="coating" stroke="#3B82F6" strokeWidth={2}
                  dot={{ fill:"#3B82F6", r:3 }} name="Coating"/>
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div>
            <div style={{ fontSize:10, color:"#4A7080", marginBottom:8 }}>Findings & Action Completion</div>
            <ResponsiveContainer width="100%" height={175}>
              <LineChart data={integrityTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#152030"/>
                <XAxis dataKey="period" tick={{ fill:"#3A6070", fontSize:10 }} axisLine={false} tickLine={false}/>
                <YAxis yAxisId="l" tick={{ fill:"#3A6070", fontSize:10 }} axisLine={false} tickLine={false}/>
                <YAxis yAxisId="r" orientation="right" tick={{ fill:"#3A6070", fontSize:10 }}
                  axisLine={false} tickLine={false} unit="%"/>
                <Tooltip contentStyle={{ background:"#0C1927", border:"1px solid #1E3050", borderRadius:8, fontSize:11 }}/>
                <Legend wrapperStyle={{ fontSize:10 }}/>
                <Line yAxisId="l" type="monotone" dataKey="findings" stroke="#EF4444" strokeWidth={2}
                  dot={{ fill:"#EF4444", r:4 }} name="Findings"/>
                <Line yAxisId="r" type="monotone" dataKey="action" stroke="#F59E0B" strokeWidth={2}
                  dot={{ fill:"#F59E0B", r:3 }} name="Action %"/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      <Card>
        <STitle>Trend Data Summary</STitle>
        <ScrollTable>
          <thead>
            <tr style={{ borderBottom:"1px solid #1A2D3D" }}>
              {["Period","Integrity","Coating","Findings","Action %","Critical"].map(h=><TH key={h}>{h}</TH>)}
            </tr>
          </thead>
          <tbody>
            {integrityTrend.map((r,i)=>(
              <tr key={i} style={{ borderBottom:"1px solid #0E1E2C" }}>
                <TD mono style={{ fontWeight:700, color:"#A0C4D8" }}>{r.period}</TD>
                <TD mono style={{ color:"#00D4A4", fontWeight:600 }}>{r.integrity}%</TD>
                <TD mono style={{ color:"#3B82F6", fontWeight:600 }}>{r.coating}%</TD>
                <TD mono style={{ color:r.findings>8?"#EF4444":r.findings>5?"#F59E0B":"#00D4A4",
                  fontWeight:600 }}>{r.findings}</TD>
                <TD mono style={{ color:r.action>=75?"#00D4A4":r.action>=50?"#F59E0B":"#3B82F6",
                  fontWeight:600 }}>{r.action}%</TD>
                <TD mono style={{ color:r.critical>1?"#EF4444":r.critical===1?"#F59E0B":"#00D4A4",
                  fontWeight:600 }}>{r.critical}</TD>
              </tr>
            ))}
          </tbody>
        </ScrollTable>
      </Card>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
const SIDEBAR_W = 220;

const TAB_ICONS = {
  "Executive":    "◈",
  "Tactical":     "⊞",
  "Operational":  "⚙",
  "Engineering":  "⌬",
  "Risk & Action":"△",
  "Reporting":    "≡",
};

export default function App() {
  const [tab, setTab] = useState("Executive");
  const [time, setTime] = useState(new Date());
  const { isMobile, isDesktop } = useBreakpoint();
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  // On desktop the sidebar is always visible regardless of toggle state
  const sidebarVisible = isDesktop ? true : sidebarOpen;

  useEffect(() => {
    const t = setInterval(()=>setTime(new Date()), 1000);
    return ()=>clearInterval(t);
  }, []);

  const views = {
    Executive: ExecutiveView, Tactical: TacticalView,
    Operational: OperationalView, Engineering: EngineeringView,
    "Risk & Action": RiskActionView, Reporting: ReportingView,
  };
  const View = views[tab];

  const css = `
    @keyframes ping { 75%,100%{transform:scale(2.2);opacity:0} }
    @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
    * { box-sizing:border-box; margin:0; padding:0; }
    html { scroll-behavior:smooth; }
    body { background:#060F1A; font-family:'Segoe UI',system-ui,sans-serif; }
    ::-webkit-scrollbar { width:4px; height:4px; }
    ::-webkit-scrollbar-track { background:#06101A; }
    ::-webkit-scrollbar-thumb { background:#1A2D40; border-radius:2px; }

    /* ── Sidebar nav buttons ── */
    .nav-btn { display:flex; align-items:center; gap:10px; width:100%;
      text-align:left; background:none; border:none; cursor:pointer;
      padding:10px 12px; font-size:12px; font-weight:600; letter-spacing:0.03em;
      color:#5A8A9E; border-radius:8px; transition:all .18s;
      border:1px solid transparent; margin-bottom:2px; }
    .nav-btn:hover { background:#0A1E2C; color:#8AAFC4; }
    .nav-active { background:#0A1E2C !important; color:#00D4A4 !important;
      border-color:#00D4A430 !important; }
    .nav-icon { font-size:15px; width:22px; text-align:center;
      flex-shrink:0; opacity:.7; }
    .nav-active .nav-icon { opacity:1; }

    /* ── Hamburger ── */
    .hamburger { background:none; border:none; cursor:pointer; padding:8px;
      display:flex; flex-direction:column; gap:4px; border-radius:6px;
      transition:background .15s; }
    .hamburger:hover { background:#0A1E2C; }
    .ham-line { width:20px; height:2px; background:#8AAFC4; border-radius:1px;
      transition:all .2s; }

    /* ── Layout ── */
    .view-stack { display:flex; flex-direction:column; gap:14px; }
    [class^="g-"] > * { min-width:0; }

    /* ── Sticky table first column ── */
    .col-sticky { position:sticky; left:0; z-index:1; background:#0C1927; }

    /* ── Formula banner ── */
    .formula-item { background:#081220; border-radius:6px; padding:4px 9px;
      border:1px solid #1A3050; }
    @media (max-width:639px) {
      .formula-item { flex:1 1 calc(50% - 5px); }
      .formula-val { display:none; }
    }

    /* ── Responsive grids ── */
    .g-kpi   { display:grid; grid-template-columns:repeat(6,1fr);  gap:10px; }
    .g-3col  { display:grid; grid-template-columns:1.5fr 1fr 1fr;  gap:12px; }
    .g-2l    { display:grid; grid-template-columns:1.3fr 1fr;       gap:12px; }
    .g-2e    { display:grid; grid-template-columns:1fr 1fr;         gap:12px; }
    .g-2a    { display:grid; grid-template-columns:1.5fr 1fr;       gap:12px; }
    .g-2b    { display:grid; grid-template-columns:1fr 1.5fr;       gap:12px; }
    .g-gauge { display:grid; grid-template-columns:repeat(3,1fr);   gap:12px; }
    .g-rs2   { display:grid; grid-template-columns:repeat(2,1fr);   gap:10px; }
    .g-wf2   { display:grid; grid-template-columns:repeat(2,1fr);   gap:10px; }
    .g-field { display:grid; grid-template-columns:repeat(6,1fr);   gap:10px; }
    .g-photo { display:grid; grid-template-columns:repeat(5,1fr);   gap:10px; }
    .g-rpt   { display:grid; grid-template-columns:repeat(4,1fr);   gap:12px; }
    .g-trend { display:grid; grid-template-columns:1fr 1fr;         gap:16px; }

    .summary-text { font-size:12px; color:#8AAFC4; line-height:1.8; }

    /* ── Tablet (640px–1023px) ── */
    @media (max-width:1023px) {
      .g-kpi   { grid-template-columns:repeat(3,1fr); }
      .g-3col  { grid-template-columns:1fr; }
      .g-2l    { grid-template-columns:1fr; }
      .g-2a    { grid-template-columns:1fr; }
      .g-2b    { grid-template-columns:1fr; }
      .g-gauge { grid-template-columns:repeat(3,1fr); }
      .g-field { grid-template-columns:repeat(3,1fr); }
      .g-photo { grid-template-columns:repeat(3,1fr); }
      .g-rpt   { grid-template-columns:repeat(2,1fr); }
      .g-trend { grid-template-columns:1fr; }
    }

    /* ── Mobile (<640px) ── */
    @media (max-width:639px) {
      .g-kpi   { grid-template-columns:repeat(2,1fr); gap:8px; }
      .g-2e    { grid-template-columns:1fr; }
      .g-2b    { grid-template-columns:1fr; }
      .g-gauge { grid-template-columns:1fr; }
      .g-rs2   { grid-template-columns:repeat(2,1fr); }
      .g-wf2   { grid-template-columns:1fr; }
      .g-field { grid-template-columns:repeat(2,1fr); gap:8px; }
      .g-photo { grid-template-columns:repeat(2,1fr); gap:8px; }
      .g-rpt   { grid-template-columns:repeat(2,1fr); gap:8px; }
      .summary-text { font-size:11px; line-height:1.7; }
      .view-stack { gap:10px; }
    }

    /* ── Very small (<400px) ── */
    @media (max-width:399px) {
      .g-kpi   { grid-template-columns:repeat(2,1fr); }
      .g-rpt   { grid-template-columns:1fr; }
      .g-photo { grid-template-columns:1fr; }
    }
  `;

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#060F1A", color:"#C8D8E8" }}>
      <style>{css}</style>

      {/* ── Overlay backdrop (non-desktop) ── */}
      {!isDesktop && sidebarVisible && (
        <div onClick={()=>setSidebarOpen(false)}
          style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.6)",
            zIndex:199, backdropFilter:"blur(2px)" }}/>
      )}

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: SIDEBAR_W,
        flexShrink: 0,
        position: "fixed",
        top: 0, left: 0,
        height: "100vh",
        background: "linear-gradient(180deg,#060E1C 0%,#081B2E 100%)",
        borderRight: "1px solid #1A2D40",
        display: "flex", flexDirection: "column",
        transform: sidebarVisible ? "translateX(0)" : `translateX(-${SIDEBAR_W}px)`,
        transition: "transform .26s cubic-bezier(.4,0,.2,1)",
        zIndex: 200,
        overflowY: "auto",
        overflowX: "hidden",
      }}>

        {/* Logo */}
        <div style={{ padding:"18px 20px 16px", borderBottom:"1px solid #1A2D40", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:36, height:36, borderRadius:9,
              background:"linear-gradient(135deg,#005A9E,#00D4A4)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:14, fontWeight:900, color:"#fff", flexShrink:0 }}>PI</div>
            <div>
              <div style={{ fontSize:13, fontWeight:800, color:"#E8F2FA", letterSpacing:"0.04em" }}>
                PTP INTEGRITY™
              </div>
              <div style={{ fontSize:9, color:"#2A5A7A", letterSpacing:"0.1em", marginTop:1 }}>
                PIPELINE & PIPE RACK
              </div>
            </div>
          </div>
        </div>

        {/* Nav label */}
        <div style={{ padding:"14px 20px 4px", flexShrink:0 }}>
          <span style={{ fontSize:9, color:"#1E3A50", fontWeight:700,
            letterSpacing:"0.14em", textTransform:"uppercase" }}>Views</span>
        </div>

        {/* Nav items */}
        <nav style={{ padding:"0 10px", flex:1 }}>
          {TABS.map(t=>(
            <button key={t} className={`nav-btn ${tab===t?"nav-active":""}`}
              onClick={()=>{ setTab(t); if(!isDesktop) setSidebarOpen(false); }}>
              <span className="nav-icon">{TAB_ICONS[t]}</span>
              <span style={{ flex:1 }}>{t}</span>
              {tab===t && (
                <span style={{ width:6, height:6, borderRadius:"50%",
                  background:"#00D4A4", flexShrink:0 }}/>
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div style={{ padding:"14px 18px 20px", borderTop:"1px solid #1A2D40", flexShrink:0 }}>
          <div style={{ display:"flex", flexWrap:"wrap", gap:4, marginBottom:10 }}>
            {["Pelindo Reg.2","Teluk Bayur","Pipeline","Pipe Rack"].map(t=>(
              <span key={t} style={{ fontSize:9, color:"#4A8090", background:"#0A1C2C",
                padding:"2px 6px", borderRadius:4 }}>{t}</span>
            ))}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:11, fontFamily:"monospace", color:"#6A9AAE" }}>
              {time.toLocaleTimeString("id-ID")}
            </span>
            <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:4,
              fontSize:10, color:"#00D4A4", background:"#00D4A412",
              padding:"3px 8px", borderRadius:6, border:"1px solid #00D4A430" }}>
              <Pulse/> Live
            </div>
          </div>
          <div style={{ marginTop:8, fontSize:9, color:"#1A3040" }}>
            V17.7 • PTP Integrity Dashboard
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main style={{
        flex: 1, minWidth: 0,
        marginLeft: isDesktop ? SIDEBAR_W : 0,
        display: "flex", flexDirection: "column",
        minHeight: "100vh",
      }}>

        {/* Top bar */}
        <div style={{
          background: "linear-gradient(90deg,#060E1C,#091525)",
          borderBottom: "1px solid #1A2D40",
          padding: isMobile ? "10px 14px" : "10px 20px",
          display: "flex", alignItems: "center", gap: 10,
          position: "sticky", top: 0, zIndex: 100, flexShrink: 0,
        }}>
          {/* Hamburger (non-desktop) */}
          {!isDesktop && (
            <button className="hamburger" onClick={()=>setSidebarOpen(p=>!p)}
              aria-label="Toggle sidebar">
              <span className="ham-line"/>
              <span className="ham-line"/>
              <span className="ham-line"/>
            </button>
          )}

          {/* Logo mark on mobile */}
          {isMobile && (
            <div style={{ width:28, height:28, borderRadius:7,
              background:"linear-gradient(135deg,#005A9E,#00D4A4)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:11, fontWeight:900, color:"#fff", flexShrink:0 }}>PI</div>
          )}

          {/* Breadcrumb */}
          <div style={{ flex:1, display:"flex", alignItems:"center", gap:6, minWidth:0 }}>
            {!isMobile && (
              <span style={{ fontSize:10, color:"#2A4A60", fontWeight:500, whiteSpace:"nowrap" }}>
                PTP INTEGRITY™ /
              </span>
            )}
            <span style={{ fontSize:isMobile?13:13, color:"#A0C8D8",
              fontWeight:700, letterSpacing:"0.03em", overflow:"hidden",
              textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {TAB_ICONS[tab]}{" "}{tab}
            </span>
          </div>

          {/* Clock + Live */}
          <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
            {!isMobile && (
              <span style={{ fontSize:10, fontFamily:"monospace", color:"#3A6070" }}>
                {time.toLocaleTimeString("id-ID")}
              </span>
            )}
            <div style={{ display:"flex", alignItems:"center", gap:4, fontSize:10,
              color:"#00D4A4", background:"#00D4A412",
              padding:"3px 8px", borderRadius:6, border:"1px solid #00D4A430" }}>
              <Pulse/>
              {!isMobile && <span>Live</span>}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex:1, padding: isMobile ? "12px 12px 40px" : "20px 24px 48px" }}>
          <div key={tab} style={{ animation:"fadeUp .35s ease" }}>
            <View/>
          </div>
        </div>

        {/* Footer */}
        <div style={{ borderTop:"1px solid #0E1E2C",
          padding: isMobile?"8px 12px":"10px 24px",
          textAlign:"center", flexShrink:0 }}>
          <span style={{ fontSize:9, color:"#1A3040" }}>
            PTP INTEGRITY™ V17.7 • Pelabuhan Teluk Bayur Regional 2 — Pelindo
          </span>
        </div>
      </main>
    </div>
  );
}
