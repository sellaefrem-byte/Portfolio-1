import { useState } from "react";

const INITIAL_ASSETS = [
  { id: 1,  name: "Nvidia",            ticker: "NVDA",  invested: 10,    gain: 3.92,   pac: 0,  target: 3,  newPac: 0  },
  { id: 2,  name: "Silver Miners",     ticker: "SILV",  invested: 25,    gain: -0.42,  pac: 5,  target: 3,  newPac: 5  },
  { id: 3,  name: "Uranium",           ticker: "URNM",  invested: 31.22, gain: -2.04,  pac: 5,  target: 4,  newPac: 5  },
  { id: 4,  name: "Quantum Computing", ticker: "QTUM",  invested: 50,    gain: 10.14,  pac: 20, target: 7,  newPac: 15 },
  { id: 5,  name: "Physical Gold",     ticker: "GOLD",  invested: 80,    gain: -2.28,  pac: 10, target: 8,  newPac: 10 },
  { id: 6,  name: "Russell 2000",      ticker: "IWM",   invested: 80,    gain: 10.60,  pac: 10, target: 8,  newPac: 10 },
  { id: 7,  name: "Core MSCI EMI IMI", ticker: "EIMI",  invested: 120,   gain: 20.42,  pac: 20, target: 17, newPac: 25 },
  { id: 8,  name: "FTSE All World",    ticker: "VWCE",  invested: 140,   gain: 16.48,  pac: 10, target: 25, newPac: 40 },
  { id: 9,  name: "Core S&P 500",      ticker: "CSP1",  invested: 207,   gain: 27.00,  pac: 20, target: 25, newPac: 40 },
];

const THRESHOLD = 5;
function fmt(n, dec = 0) { return (n||0).toLocaleString("it-IT",{style:"currency",currency:"EUR",maximumFractionDigits:dec,minimumFractionDigits:dec}); }
function pct(n, dec=1) { return (n||0).toFixed(dec)+"%"; }

function GainChip({ gain }) {
  const pos = gain >= 0;
  return <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${pos?"bg-green-100 text-green-700":"bg-red-100 text-red-600"}`}>{pos?"+":""}{fmt(gain,2)}</span>;
}
function StatusBadge({ action }) {
  const s = { COMPRA:"bg-green-100 text-green-700 border border-green-300", VENDI:"bg-red-100 text-red-700 border border-red-300", OK:"bg-gray-100 text-gray-500 border border-gray-200" };
  return <span className={`text-xs font-bold px-2 py-1 rounded-full ${s[action]}`}>{action}</span>;
}
function Bar({ current, target }) {
  const max = Math.max(current, target, 1)*1.3;
  return (
    <div className="relative h-2 bg-gray-100 rounded-full w-full mt-1">
      <div className="absolute h-2 bg-blue-400 rounded-full transition-all" style={{width:`${Math.min((current/max)*100,100)}%`}}/>
      {target>0 && <div className="absolute h-4 w-0.5 bg-orange-400 top-[-4px]" style={{left:`${Math.min((target/max)*100,100)}%`}}/>}
    </div>
  );
}
function category(name) {
  if (name.includes("S&P")||name.includes("All World")||name.includes("MSCI")||name.includes("Russell")) return "🌍 Indici";
  if (name.includes("Nvidia")||name.includes("Quantum")) return "💻 Tech";
  if (name.includes("Gold")||name.includes("Silver")||name.includes("Uranium")) return "⚒️ Materie prime";
  return "📦 Altro";
}

// Proiezione crescita semplice (contributi + rendimento medio annuo)
function project(currentValue, monthlyPac, years, rate) {
  let v = currentValue;
  const monthly = rate / 12;
  for (let i = 0; i < years * 12; i++) v = v * (1 + monthly) + monthlyPac;
  return v;
}

export default function App() {
  const [assets] = useState(INITIAL_ASSETS.map(a => ({ ...a, value: a.invested + a.gain })));
  const [tab, setTab] = useState("overview");

  const total = assets.reduce((s,a) => s+a.value, 0);
  const totalInvested = assets.reduce((s,a) => s+a.invested, 0);
  const totalGain = assets.reduce((s,a) => s+a.gain, 0);
  const totalGainPct = totalInvested > 0 ? (totalGain/totalInvested)*100 : 0;
  const totalPacOld = assets.reduce((s,a) => s+a.pac, 0);
  const totalPacNew = assets.reduce((s,a) => s+a.newPac, 0);
  const totalTarget = assets.reduce((s,a) => s+a.target, 0);

  const computed = assets.map(a => {
    const current = total > 0 ? (a.value/total)*100 : 0;
    const targetValue = (a.target/100)*total;
    const diff = current - a.target;
    const action = Math.abs(diff) >= THRESHOLD ? (diff>0?"VENDI":"COMPRA") : "OK";
    const amount = Math.abs((diff/100)*total);
    const perfPct = a.invested > 0 ? (a.gain/a.invested)*100 : 0;
    return { ...a, current, targetValue, diff, action, amount, perfPct };
  });

  const needsRebal = computed.some(a => a.action !== "OK");
  const categories = [...new Set(computed.map(a => category(a.name)))];

  const proj5  = project(total, 150, 5,  0.09);
  const proj10 = project(total, 150, 10, 0.09);
  const proj20 = project(total, 150, 20, 0.09);

  return (
    <div className="min-h-screen bg-gray-50 p-4 font-sans max-w-2xl mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800">📊 Portafoglio ottimizzato</h1>
        <p className="text-gray-400 text-xs">Profilo: aggressivo · orizzonte lungo · PAC €150/mese</p>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-xl p-4 shadow-sm border mb-3">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs text-gray-400">Valore attuale</p>
            <p className="text-2xl font-bold text-gray-800">{fmt(total,2)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Investito</p>
            <p className="text-lg font-semibold text-gray-600">{fmt(totalInvested,2)}</p>
          </div>
        </div>
        <div className={`mt-2 flex items-center gap-2 ${totalGain>=0?"text-green-600":"text-red-600"}`}>
          <span className="text-sm font-bold">{totalGain>=0?"▲":"▼"} {fmt(Math.abs(totalGain),2)}</span>
          <span className="text-xs bg-green-50 px-2 py-0.5 rounded-full font-medium">+{pct(totalGainPct)} sul capitale</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3">
          <div className="bg-gray-50 rounded-lg p-2 text-center">
            <p className="text-xs text-gray-400">PAC attuale</p>
            <p className="font-bold text-gray-500">{fmt(totalPacOld)}/mese</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-2 text-center">
            <p className="text-xs text-gray-400">Nuovo PAC</p>
            <p className="font-bold text-blue-700">{fmt(totalPacNew)}/mese</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {["overview","pac","ribilancia","proiezione"].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${tab===t?"bg-blue-600 text-white":"bg-white text-gray-600 border"}`}>
            {t==="overview"?"📋 Pesi":t==="pac"?"🔄 PAC":t==="ribilancia"?"⚡ Azioni":"📈 Proiezione"}
          </button>
        ))}
      </div>

      {/* PESI */}
      {tab==="overview" && (
        <div className="space-y-3">
          {categories.map(cat => {
            const group = computed.filter(a => category(a.name)===cat);
            const groupVal = group.reduce((s,a)=>s+a.value,0);
            const groupTarget = group.reduce((s,a)=>s+a.target,0);
            return (
              <div key={cat} className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="flex justify-between items-center px-4 py-2 bg-gray-50 border-b">
                  <span className="font-semibold text-gray-700 text-sm">{cat}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">attuale {pct((groupVal/total)*100)}</span>
                    <span className="text-xs font-bold text-orange-500">→ target {pct(groupTarget)}</span>
                  </div>
                </div>
                {group.map(a => (
                  <div key={a.id} className="px-4 py-3 border-b last:border-0">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-800 text-sm">{a.name}</span>
                        <GainChip gain={a.gain}/>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-800">{fmt(a.value,2)}</p>
                        <p className="text-xs text-orange-500">target {fmt(a.targetValue,2)}</p>
                      </div>
                    </div>
                    <Bar current={a.current} target={a.target}/>
                    <div className="flex justify-between mt-1">
                      <span className="text-xs text-gray-400">Attuale: {pct(a.current)}</span>
                      <span className="text-xs font-medium text-orange-500">Target: {pct(a.target)}</span>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm text-indigo-800">
            🎯 <strong>Strategia aggressiva:</strong> 50% indici globali per la base solida, 24% emergenti + small cap per extra rendimento, 15% materie prime come protezione, 10% tech speculativo per upside elevato.
          </div>
        </div>
      )}

      {/* PAC */}
      {tab==="pac" && (
        <div className="space-y-3">
          <div className="bg-blue-600 rounded-xl p-4 text-white">
            <p className="text-sm opacity-80">Nuovo PAC mensile totale</p>
            <p className="text-3xl font-bold">€150 / mese</p>
            <p className="text-sm opacity-70 mt-1">€1.800 investiti ogni anno</p>
          </div>
          {computed.sort((a,b)=>b.newPac-a.newPac).map(a => (
            <div key={a.id} className="bg-white rounded-xl p-4 shadow-sm border">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">{a.name}</p>
                  <p className="text-xs text-gray-400">{a.ticker} · target {pct(a.target)}</p>
                </div>
                <div className="text-right">
                  {a.newPac > 0 ? (
                    <>
                      <p className="font-bold text-blue-600 text-lg">{fmt(a.newPac)}/m</p>
                      {a.pac !== a.newPac && (
                        <p className={`text-xs font-medium ${a.newPac > a.pac ? "text-green-600":"text-red-500"}`}>
                          {a.newPac > a.pac ? "▲" : "▼"} era {fmt(a.pac)}/m
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-gray-300 text-sm">nessun PAC</p>
                  )}
                </div>
              </div>
              {a.newPac > 0 && (
                <div className="mt-2 h-1.5 bg-gray-100 rounded-full">
                  <div className="h-1.5 bg-blue-400 rounded-full" style={{width:`${(a.newPac/150)*100}%`}}/>
                </div>
              )}
            </div>
          ))}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
            💡 <strong>Suggerimento:</strong> Concentra il PAC su FTSE All World e S&P 500 (€40/m ciascuno) — sono il cuore del portafoglio. Gli asset speculativi crescono già bene con importi ridotti.
          </div>
        </div>
      )}

      {/* AZIONI */}
      {tab==="ribilancia" && (
        <div className="space-y-3">
          <div className={`rounded-xl p-4 border ${needsRebal?"bg-orange-50 border-orange-200":"bg-green-50 border-green-200"}`}>
            <p className={`font-bold ${needsRebal?"text-orange-700":"text-green-700"}`}>
              {needsRebal ? "⚠️ Azioni consigliate per avvicinarti ai target" : "✅ Portafoglio già bilanciato"}
            </p>
          </div>
          {computed.filter(a=>a.action==="VENDI").length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow-sm border">
              <p className="font-bold text-red-600 mb-2">🔴 Da ridurre</p>
              {computed.filter(a=>a.action==="VENDI").map(a => (
                <div key={a.id} className="flex justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{a.name}</p>
                    <p className="text-xs text-gray-400">{pct(a.current)} → {pct(a.target)}</p>
                  </div>
                  <span className="font-bold text-red-600">−{fmt(a.amount,2)}</span>
                </div>
              ))}
            </div>
          )}
          {computed.filter(a=>a.action==="COMPRA").length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow-sm border">
              <p className="font-bold text-green-600 mb-2">🟢 Da aumentare</p>
              {computed.filter(a=>a.action==="COMPRA").map(a => (
                <div key={a.id} className="flex justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{a.name}</p>
                    <p className="text-xs text-gray-400">{pct(a.current)} → {pct(a.target)}</p>
                    {a.newPac > 0 && <p className="text-xs text-blue-500">💡 PAC nuovo: {fmt(a.newPac)}/m</p>}
                  </div>
                  <span className="font-bold text-green-600">+{fmt(a.amount,2)}</span>
                </div>
              ))}
            </div>
          )}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
            💡 Con un PAC mensile di €150, il ribilanciamento avviene <strong>naturalmente nel tempo</strong> — non serve vendere subito. Indirizza i nuovi versamenti verso gli asset sottopesati.
          </div>
        </div>
      )}

      {/* PROIEZIONE */}
      {tab==="proiezione" && (
        <div className="space-y-3">
          <div className="bg-white rounded-xl p-4 shadow-sm border">
            <p className="font-semibold text-gray-700 mb-1">📈 Proiezione crescita stimata</p>
            <p className="text-xs text-gray-400 mb-4">Ipotesi: rendimento medio annuo 9% · PAC €150/mese</p>
            {[
              { years: 5,  value: proj5,  label: "5 anni" },
              { years: 10, value: proj10, label: "10 anni" },
              { years: 20, value: proj20, label: "20 anni" },
            ].map(p => (
              <div key={p.years} className="mb-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">{p.label}</span>
                  <span className="font-bold text-gray-800">{fmt(p.value,0)}</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full">
                  <div className="h-3 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all"
                    style={{width:`${Math.min((p.value/proj20)*100,100)}%`}}/>
                </div>
                <p className="text-xs text-green-600 mt-0.5">+{fmt(p.value - total - (150*12*p.years),0)} di rendimento stimato</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-400">Versato in 20 anni</p>
              <p className="font-bold text-blue-700">{fmt(total + 150*12*20,0)}</p>
            </div>
            <div className="bg-green-50 border border-green-100 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-400">Stima valore finale</p>
              <p className="font-bold text-green-700">{fmt(proj20,0)}</p>
            </div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
            ⚠️ La proiezione è puramente indicativa. Il rendimento effettivo dipende dall'andamento dei mercati. Il 9% annuo è la media storica approssimativa dei mercati azionari globali.
          </div>
        </div>
      )}

      <p className="text-xs text-gray-300 text-center mt-6">Solo a scopo informativo. Non è consulenza finanziaria.</p>
    </div>
  );
}
