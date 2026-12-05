/* Original vector illustrations for the portfolio cards (no photos). Each has a title for accessibility (alt text). */
const ALT = {
  realestate: 'Illustration of a house with a for-sale sign, city buildings and an AI chat message confirming a viewing',
  dental: 'Illustration of a tooth with a calendar showing a confirmed dental appointment and an AI chat bubble',
  leadgen: 'Illustration of a lead generation funnel connected to Apollo, Instantly, Make and GoHighLevel with a booked call',
  lifestyle: 'Illustration of mountains, a rising sun and a plane flight path representing a freedom lifestyle experience',
  homeservices: 'Illustration of a house with a wrench and a phone showing a service quote and booked job',
  gyms: 'Illustration of a dumbbell, a heartbeat line and a booked free trial session for a gym',
};
export const ART_BY_VISUAL = { 'chat-real-estate': 'realestate', 'chat-dental': 'dental', flow: 'leadgen', orbit: 'lifestyle', 'chat-home-services': 'homeservices', 'chat-gyms': 'gyms' };

function Bg({ id }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#74b94f" /><stop offset="1" stopColor="#05558a" /></linearGradient>
        <linearGradient id={`${id}-sh`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#dcebf6" /></linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id}-bg)`} />
      <circle cx="540" cy="60" r="150" fill="#fff" opacity=".08" />
      <circle cx="70" cy="330" r="130" fill="#fff" opacity=".07" />
    </>
  );
}
const Chip = ({ x, y, w = 190, label, sub, cls = 'art-float' }) => (
  <g transform={`translate(${x} ${y})`}><g className={cls}>
    <rect width={w} height="54" rx="14" fill="#fff" filter="drop-shadow(0 10px 14px rgba(7,24,44,.25))" />
    <circle cx="28" cy="27" r="14" fill="#eaf5e4" /><path d="M21 27l5 5 9-10" fill="none" stroke="#4a9a2c" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    <text x="52" y="24" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700" fill="#07182c">{label}</text>
    <text x="52" y="42" fontFamily="Arial, sans-serif" fontSize="11" fill="#4a5b70">{sub}</text>
  </g></g>
);
const Windows = ({ x, y, cols, rows, gap = 22, s = 12 }) => Array.from({ length: cols * rows }, (_, i) => <rect key={i} x={x + (i % cols) * gap} y={y + Math.floor(i / cols) * gap} width={s} height={s} rx="2" fill="#bcd7ea" />);

export default function Art({ kind }) {
  const id = `art-${kind}`;
  const common = { viewBox: '0 0 640 360', role: 'img', 'aria-label': ALT[kind], preserveAspectRatio: 'xMidYMid slice', className: 'art' };
  let body = null;
  if (kind === 'realestate') body = (
    <>
      <rect y="292" width="640" height="68" fill="#07182c" opacity=".3" />
      <rect x="392" y="118" width="70" height="174" rx="4" fill="url(#art-realestate-sh)" /><Windows x={404} y={134} cols={3} rows={6} gap={20} s={11} />
      <rect x="468" y="70" width="84" height="222" rx="4" fill="#fff" /><Windows x={482} y={88} cols={3} rows={8} gap={24} s={13} />
      <rect x="558" y="150" width="56" height="142" rx="4" fill="url(#art-realestate-sh)" /><Windows x={569} y={166} cols={2} rows={5} gap={22} s={12} />
      <rect x="112" y="196" width="170" height="96" rx="6" fill="#fff" />
      <polygon points="96,200 197,122 298,200" fill="#07182c" /><polygon points="197,138 268,196 126,196" fill="#0c2038" opacity=".5" />
      <rect x="180" y="232" width="34" height="60" rx="4" fill="#0679b2" /><circle cx="206" cy="264" r="2.6" fill="#fff" />
      <rect x="130" y="214" width="32" height="30" rx="3" fill="#bcd7ea" /><rect x="232" y="214" width="32" height="30" rx="3" fill="#bcd7ea" />
      <rect x="312" y="238" width="6" height="54" fill="#fff" /><rect x="300" y="214" width="58" height="34" rx="6" fill="#fff" /><rect x="308" y="224" width="42" height="5" rx="2" fill="#74b94f" /><rect x="308" y="234" width="30" height="5" rx="2" fill="#bcd7ea" />
      <Chip x={206} y={50} label="Viewing booked" sub="Saturday 11:00" />
    </>
  );
  if (kind === 'dental') body = (
    <>
      <rect y="300" width="640" height="60" fill="#07182c" opacity=".25" />
      <path d="M200 96C170 76 118 90 120 140C122 176 140 196 144 236C147 264 150 296 169 296C188 296 186 254 200 254C214 254 212 296 231 296C250 296 253 264 256 236C260 196 278 176 280 140C282 90 230 76 200 96Z" fill="#fff" filter="drop-shadow(0 18px 20px rgba(7,24,44,.3))" />
      <path d="M150 118c6-14 22-20 36-14" fill="none" stroke="#bcd7ea" strokeWidth="9" strokeLinecap="round" />
      <g className="art-pulse" fill="#fff"><path d="M300 86l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" /><path d="M96 190l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" /></g>
      <g className="art-float2"><rect x="338" y="82" width="210" height="150" rx="18" fill="#fff" filter="drop-shadow(0 14px 18px rgba(7,24,44,.28))" /><path d="M338 100a18 18 0 0 1 18-18h174a18 18 0 0 1 18 18v22H338z" fill="#0679b2" />
        <circle cx="372" cy="102" r="5" fill="#fff" /><circle cx="394" cy="102" r="5" fill="#fff" opacity=".6" />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={358 + (i % 5) * 36} y={138 + Math.floor(i / 5) * 28} width="22" height="16" rx="4" fill={i === 8 ? '#74b94f' : '#e4f1f8'} />)}</g>
      <Chip x={352} y={252} w={200} label="Appointment booked" sub="Thursday 10:30" />
    </>
  );
  if (kind === 'leadgen') body = (
    <>
      <polygon points="96,70 336,70 262,176 262,262 178,298 178,176" fill="#fff" filter="drop-shadow(0 18px 20px rgba(7,24,44,.3))" />
      <polygon points="120,84 312,84 292,112 140,112" fill="#e4f1f8" /><polygon points="150,126 282,126 262,156 170,156" fill="#cfe4f1" />
      {[130, 170, 214, 258, 298].map((x, i) => <circle key={x} className="art-drop" cx={x} cy="40" r="9" fill="#fff" style={{ animationDelay: `${i * .35}s` }} />)}
      <path className="art-dash" d="M360 110 C420 80 440 190 500 150 S560 200 580 250" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="10 10" strokeLinecap="round" />
      {[['A', 360, 110], ['I', 440, 150], ['M', 500, 150], ['G', 580, 250]].map(([t, x, y]) => <g key={t}><circle cx={x} cy={y} r="24" fill="#fff" filter="drop-shadow(0 8px 10px rgba(7,24,44,.25))" /><text x={x} y={y + 6} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="18" fontWeight="800" fill="#0679b2">{t}</text></g>)}
      <Chip x={370} y={278} w={200} label="Call booked" sub="Strategy session" />
    </>
  );
  if (kind === 'lifestyle') body = (
    <>
      <circle className="art-float2" cx="470" cy="104" r="46" fill="#ffe9a8" />
      <polygon points="-10,320 150,140 290,320" fill="#07182c" opacity=".5" /><polygon points="170,320 340,110 520,320" fill="#07182c" opacity=".7" /><polygon points="380,320 520,190 660,320" fill="#07182c" opacity=".45" />
      <polygon points="340,110 372,152 340,142 316,158" fill="#fff" opacity=".9" /><polygon points="150,140 176,176 150,168 128,180" fill="#fff" opacity=".8" />
      <rect y="300" width="640" height="60" fill="#05558a" opacity=".55" />
      <path className="art-dash" d="M40 130 C130 20 250 20 340 70" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="4 12" strokeLinecap="round" />
      <g transform="translate(338 62) rotate(24)"><g className="art-float"><path d="M0 0l34 -8l-12 18l-6 16l-6 -14l-14 -4z" fill="#fff" /></g></g>
      <g fill="#fff" opacity=".9"><path d="M96 70q8-10 16 0q8-10 16 0" fill="none" stroke="#fff" strokeWidth="3" /><path d="M210 40q6-8 12 0q6-8 12 0" fill="none" stroke="#fff" strokeWidth="3" /></g>
    </>
  );
  if (kind === 'homeservices') body = (
    <>
      <rect y="296" width="640" height="64" fill="#07182c" opacity=".3" />
      <rect x="90" y="190" width="190" height="106" rx="6" fill="#fff" /><polygon points="72,194 185,108 298,194" fill="#07182c" />
      <rect x="168" y="232" width="36" height="64" rx="4" fill="#0679b2" /><rect x="110" y="212" width="36" height="34" rx="3" fill="#bcd7ea" /><rect x="228" y="212" width="36" height="34" rx="3" fill="#bcd7ea" />
      <g transform="translate(236 168) rotate(-40)"><g className="art-float2"><rect x="-8" y="0" width="16" height="116" rx="8" fill="#07182c" /><path d="M-26 -16a30 30 0 1 1 52 0l-10 14h-32z" fill="#07182c" /><circle cx="0" cy="-30" r="9" fill="#e4f1f8" /></g></g>
      <g className="art-float"><rect x="396" y="50" width="164" height="236" rx="26" fill="#fff" filter="drop-shadow(0 18px 22px rgba(7,24,44,.3))" /><rect x="408" y="70" width="140" height="30" rx="8" fill="#0679b2" />
        <rect x="410" y="116" width="136" height="44" rx="10" fill="#e4f1f8" /><rect x="420" y="128" width="72" height="8" rx="4" fill="#0679b2" /><rect x="420" y="143" width="46" height="6" rx="3" fill="#9db3c6" />
        <rect x="410" y="170" width="136" height="44" rx="10" fill="#eaf5e4" /><rect x="420" y="182" width="86" height="8" rx="4" fill="#4a9a2c" /><rect x="420" y="197" width="52" height="6" rx="3" fill="#9db3c6" />
        <rect x="410" y="226" width="136" height="38" rx="12" fill="url(#art-homeservices-bg)" /><text x="478" y="250" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="13" fontWeight="800" fill="#fff">Job booked</text></g>
    </>
  );
  if (kind === 'gyms') body = (
    <>
      <rect y="300" width="640" height="60" fill="#07182c" opacity=".3" />
      <g className="art-float2"><rect x="196" y="166" width="248" height="22" rx="8" fill="#07182c" />
        <rect x="150" y="122" width="34" height="110" rx="10" fill="#fff" /><rect x="184" y="138" width="22" height="78" rx="8" fill="#e4f1f8" />
        <rect x="456" y="138" width="22" height="78" rx="8" fill="#e4f1f8" /><rect x="478" y="122" width="34" height="110" rx="10" fill="#fff" />
        <rect x="116" y="146" width="26" height="62" rx="8" fill="#bcd7ea" /><rect x="520" y="146" width="26" height="62" rx="8" fill="#bcd7ea" /></g>
      <path className="art-dash" d="M30 292 L170 292 L200 252 L232 330 L262 270 L290 292 L610 292" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="14 8" />
      <Chip x={392} y={34} w={200} label="Free trial booked" sub="Tomorrow 6:00 PM" />
      <g className="art-pulse" fill="#fff"><path d="M110 70l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" /></g>
    </>
  );
  return <svg {...common}><title>{ALT[kind]}</title><Bg id={id} />{body}</svg>;
}
