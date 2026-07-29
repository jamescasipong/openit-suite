const HeroSVG = () => (
  <svg 
    viewBox="0 0 800 600" 
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-auto"
  >
    {/* Background Elements */}
    <circle cx="400" cy="300" r="250" fill="#f1f5f9" opacity="0.5" />
    <circle cx="400" cy="300" r="200" fill="#e2e8f0" opacity="0.5" />
    <circle cx="400" cy="300" r="150" fill="#cbd5e1" opacity="0.3" />
    
    {/* Server Rack */}
    <rect x="320" y="150" width="160" height="300" rx="5" fill="#475569" />
    <rect x="330" y="160" width="140" height="280" rx="3" fill="#334155" />
    
    {/* Server Units */}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <g key={`server-${i}`}>
        <rect x="340" y={180 + i * 40} width="120" height="30" rx="2" fill="#1e293b" />
        <rect x="350" y={185 + i * 40} width="60" height="20" rx="1" fill="#0f172a" />
        <circle cx="440" cy={195 + i * 40} r="3" fill="#4ade80" />
        <circle cx="450" cy={195 + i * 40} r="3" fill="#facc15" />
      </g>
    ))}
    
    {/* Connection Lines */}
    <path d="M480 200 C 600 200, 600 300, 650 300" stroke="#94a3b8" strokeWidth="2" fill="none" />
    <path d="M480 280 C 580 280, 580 350, 650 350" stroke="#94a3b8" strokeWidth="2" fill="none" />
    <path d="M480 360 C 560 360, 560 400, 650 400" stroke="#94a3b8" strokeWidth="2" fill="none" />
    
    {/* Devices */}
    {/* Laptop 1 */}
    <g transform="translate(650, 300)">
      <rect width="80" height="60" rx="3" fill="#64748b" />
      <rect x="5" y="5" width="70" height="40" rx="2" fill="#0ea5e9" />
      <rect x="20" y="60" width="40" height="5" rx="2" fill="#64748b" />
    </g>
    
    {/* Mobile Device */}
    <g transform="translate(650, 350)">
      <rect width="30" height="50" rx="3" fill="#64748b" />
      <rect x="3" y="5" width="24" height="35" rx="1" fill="#0ea5e9" />
      <circle cx="15" cy="45" r="2" fill="#e2e8f0" />
    </g>
    
    {/* Tablet */}
    <g transform="translate(650, 400)">
      <rect width="45" height="60" rx="3" fill="#64748b" />
      <rect x="3" y="5" width="39" height="50" rx="1" fill="#0ea5e9" />
      <circle cx="22.5" cy="58" r="2" fill="#e2e8f0" />
    </g>
    
    {/* Left Side Connections */}
    <path d="M320 200 C 200 200, 200 250, 150 250" stroke="#94a3b8" strokeWidth="2" fill="none" />
    <path d="M320 280 C 220 280, 220 300, 150 300" stroke="#94a3b8" strokeWidth="2" fill="none" />
    <path d="M320 360 C 240 360, 240 350, 150 350" stroke="#94a3b8" strokeWidth="2" fill="none" />
    
    {/* Network Infrastructure */}
    <g transform="translate(90, 250)">
      <rect width="60" height="20" rx="2" fill="#475569" />
      <rect x="10" y="0" width="40" height="5" rx="1" fill="#0ea5e9" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={`port-${i}`} cx={15 + i * 10} cy="15" r="2" fill="#4ade80" />
      ))}
    </g>
    
    <g transform="translate(90, 300)">
      <rect width="60" height="40" rx="2" fill="#475569" />
      <rect x="5" y="5" width="50" height="30" rx="1" fill="#1e293b" />
      <circle cx="30" cy="20" r="8" fill="#0ea5e9" />
      <circle cx="30" cy="20" r="4" fill="#0284c7" />
    </g>
    
    <g transform="translate(90, 350)">
      <rect width="60" height="30" rx="2" fill="#475569" />
      <rect x="10" y="10" width="40" height="10" rx="1" fill="#0ea5e9" />
      {[0, 1].map((i) => (
        <circle key={`indicator-${i}`} cx={20 + i * 20} cy="5" r="2" fill={i === 0 ? "#4ade80" : "#facc15"} />
      ))}
    </g>
    
    {/* "Open Source" Text */}
    {/* <text x="400" y="100" fontFamily="Arial" fontSize="24" fontWeight="bold" textAnchor="middle" fill="#0f172a">
      OpenIT Manager
    </text> */}
    {/* <text x="400" y="130" fontFamily="Arial" fontSize="16" textAnchor="middle" fill="#475569">
      Free • Open Source • Community-Driven
    </text> */}
    
    {/* GitHub Icon */}
    <g transform="translate(390, 470)">
      <circle cx="0" cy="0" r="20" fill="#0f172a" />
      <path d="M0 -10 C -12 -10, -12 5, -5 10 M0 -10 C 12 -10, 12 5, 5 10 M0 -10 L0 0 M-5 5 L0 10 L5 5" stroke="#f8fafc" strokeWidth="2" fill="none" />
    </g>
  </svg>
);

export { HeroSVG };