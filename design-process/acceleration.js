const diagram = body => `<svg viewBox="0 0 250 110" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
const acceleration = [
 {title:'2x faster', copy:'Product and competitor research', art:'<div>4 weeks</div><div>2 weeks</div>'},
 {title:'+140%',copy:'Hypotheses tested in the same time', art:diagram('<path d="M1 105L248 60" stroke="#9690ab" stroke-dasharray="5 5"/><path d="M1 105Q176 103 242 8" stroke="#7046ed" stroke-width="4"/><circle cx="242" cy="8" r="6" fill="#7046ed"/>')},
 {title:'3',copy:'UI states drafted per screen',art:diagram(`
  <path d="M14 55H236M62 55C119 55 96 14 156 14H236M62 55C119 55 96 96 156 96H236" stroke="#7046ed" stroke-width="3"/>
  <circle cx="14" cy="55" r="7" fill="white" stroke="#7046ed" stroke-width="3"/>
  ${[14,55,96].map(y=>`<circle cx="236" cy="${y}" r="10" fill="#7046ed" stroke="white" stroke-width="3"/>`).join('')}`)},
 {title:'1',copy:'Code draft per component',art:diagram(`
  <g fill="#7046ed">
   <rect x="2" y="12" width="96" height="86" rx="14" opacity=".14"/>
   <rect x="14" y="24" width="72" height="62" rx="9" opacity=".28"/>
   <rect x="26" y="36" width="48" height="38" rx="6"/>
   <path d="M98 55H152" stroke="#7046ed" stroke-width="2" stroke-dasharray="4 6"/>
   <rect x="152" y="12" width="96" height="86" rx="14"/>
  </g>`)},
 {title:'2',copy:'Spacing and alignment checks',art:diagram(`
  ${[31,79].map(y=>`<rect x="2" y="${y-12}" width="246" height="24" rx="12" fill="white"/>
  <path d="M15 ${y}H235" stroke="#7046ed" stroke-width="3"/>
  <circle cx="235" cy="${y}" r="7" fill="#7046ed"/>`).join('')}`)}
]
