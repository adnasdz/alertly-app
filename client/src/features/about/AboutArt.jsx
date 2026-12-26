const icons = {
  map: <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15" />,
  bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />,
  route: <><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M6 8.5v5A3.5 3.5 0 0 0 9.5 17h2.2M18 15.5V10A3 3 0 0 0 15 7h-3m2.5-2.5L12 7l2.5 2.5" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2m-7 3 2 2 4-4" /></>,
  pin: <><path d="M20 10c0 5.5-8 11-8 11S4 15.5 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.6" /></>,
  resource: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 8h6m-3-3v6m-4 4h8m-8 3h5" /></>,
  book: <path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15M6 8l3 1m6 0 3-1" />,
  message: <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2.5-3.2A8.5 8.5 0 1 1 21 11.5ZM8 11h.01M12 11h.01M16 11h.01" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
}

export function AboutIcon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{icons[name]}</svg>
}

export function RouteArt() {
  return (
    <div className="map-art" aria-hidden="true">
      <svg viewBox="0 0 520 330" preserveAspectRatio="xMidYMid slice">
        <rect width="520" height="330" fill="var(--map)" />
        <g className="map-grid">
          <path d="M-20 24 540 152M-15 68 530 192M-20 115 540 238M-10 155 535 278M-15 197 530 320M34-20 5 350M90-20 47 350M149-20 110 350M207-20 166 350M263-20 220 350M320-20 275 350M378-20 330 350M434-20 388 350M494-20 446 350" />
        </g>
        <g className="map-road">
          <path d="M-20 91Q83 56 171 80T338 93T530 50M-20 273Q81 288 178 222T363 199T550 170M20 330Q43 249 105 195T168 0M456 330Q428 235 375 180T324 0M270 330Q304 262 352 236" />
        </g>
        <path className="map-river" d="M-30 157C43 108 100 137 165 171S265 230 327 190 402 97 550 131" />
        <path className="map-road-major" d="M-15 225 120 201 191 116 342 115 430 69 540 92" />
        <text className="map-label" x="320" y="44">SARAJEVO</text>
        <text className="map-label" x="26" y="110" style={{ fontSize: 9 }}>GRBAVICA</text>
        <text className="map-label" x="255" y="273" style={{ fontSize: 9 }}>SKENDERIJA</text>
        <circle cx="302" cy="117" r="55" fill="var(--accent)" opacity=".13" />
        <circle cx="302" cy="117" r="55" fill="none" stroke="var(--accent-light)" strokeWidth="1.6" strokeDasharray="4 4" />
        <circle cx="302" cy="117" r="7" fill="var(--accent)" stroke="#fff" strokeWidth="2" />
        <path className="map-alt" d="M90 238H154L208 269 291 247 363 188 399 100" />
        <path className="map-route" d="M90 238 153 218 197 144 253 143 287 159 345 145 399 100" />
        <circle cx="90" cy="238" r="8" fill="var(--blue)" stroke="#fff" strokeWidth="2.5" />
        <circle cx="399" cy="100" r="13" fill="var(--surface)" stroke="var(--mint)" strokeWidth="2.4" />
        <path d="m393 100 4 4 8-8" fill="none" stroke="var(--mint)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="174" cy="93" r="5" fill="var(--accent)" stroke="#fff" strokeWidth="1.5" />
        <g transform="translate(322 219)">
          <rect width="105" height="29" rx="8" fill="var(--surface)" stroke="var(--border)" />
          <circle cx="13" cy="14" r="4" fill="var(--mint)" />
          <text x="24" y="18" fill="var(--text)" fontSize="10" fontWeight="600">Alternative route</text>
        </g>
      </svg>
      <span className="map-caption"><span className="dot" />Illustrative demo map</span>
    </div>
  )
}

const illustrations = [
  <>
    <path className="vmuted" d="M0 20 180 65M0 56 180 93M33 0 15 110M78 0 59 110M122 0 97 110M170 0 147 110" />
    <path className="vline" d="M37 70h40l23-35h42" />
    <path className="vmint" strokeDasharray="4 6" d="M37 70 76 89l42-10 24-44" />
    <circle cx="37" cy="70" r="5" fill="var(--blue)" stroke="var(--text)" strokeWidth="1.5" />
    <circle cx="142" cy="35" r="6" fill="var(--mint)" stroke="var(--text)" strokeWidth="1.5" />
  </>,
  <>
    <circle cx="86" cy="55" r="40" fill="var(--accent)" opacity=".11" />
    <circle cx="86" cy="55" r="40" fill="none" stroke="var(--accent-light)" strokeDasharray="4 4" />
    <circle cx="86" cy="55" r="7" fill="var(--blue)" stroke="var(--text)" strokeWidth="2" />
    <circle cx="111" cy="41" r="5.5" fill="var(--accent)" stroke="var(--text)" strokeWidth="1.5" />
    <rect x="104" y="67" width="65" height="25" rx="7" className="vfill" />
    <text x="113" y="83" className="vtext">Demo alert</text>
  </>,
  <>
    <rect x="32" y="20" width="96" height="29" rx="9" className="vfill" />
    <path className="vline" d="M46 32h46m-46 6h31" />
    <rect x="63" y="55" width="93" height="32" rx="9" fill="var(--surface2)" stroke="var(--mint)" strokeWidth="1.4" />
    <path className="vmint" d="M75 68h65m-65 6h36" />
    <circle cx="36" cy="83" r="7" fill="var(--blue)" />
    <path d="m33 83 2 2 4-4" stroke="var(--surface)" strokeWidth="1.6" fill="none" />
  </>,
]

export function StageArt({ index }) {
  return (
    <div className="step-visual" aria-hidden="true">
      <svg viewBox="0 0 180 105">{illustrations[index]}</svg>
    </div>
  )
}
