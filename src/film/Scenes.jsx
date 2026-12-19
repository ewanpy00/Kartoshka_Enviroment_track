import { useEffect, useRef, useSyncExternalStore } from 'react'
import DEMO_VIDEO_SRC from './prototype.mp4'
import { seeded } from '../visualization/farmLayout'

const mint = '#91f1cd',
  copper = '#ffac78',
  ink = '#062c31',
  ivory = '#fff9e9'
const repeat = (n, draw) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>)
const portrait = window.matchMedia('(max-aspect-ratio: 4/5)')
function subscribe(callback) {
  portrait.addEventListener('change', callback)
  return () => portrait.removeEventListener('change', callback)
}
function Art({ children, label }) {
  const tall = useSyncExternalStore(subscribe, () => portrait.matches)
  return (
    <svg
      viewBox={tall ? '0 0 850 1110' : '0 0 1400 560'}
      role="img"
      aria-label={label}
      className="lf-svg"
      fill={ivory}
    >
      <defs>
        {[
          ['ocean', '#08333e', '#17777b'],
          ['sand', '#f9e4b6', '#c79360'],
          ['glass', '#abecd9', '#267277'],
          ['clay', '#ffd598', '#ce7454'],
        ].map(([id, a, b]) => (
          <linearGradient id={id} key={id} x2="0.25" y2="1">
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <pattern id="grid" width="72" height="72" patternUnits="userSpaceOnUse">
          <path d="M72 0H0V72" fill="none" stroke="#cdfaf1" opacity=".21" />
        </pattern>
        <filter id="grain">
          <feTurbulence
            baseFrequency=".55"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      {children}
    </svg>
  )
}
function Title({ tag, lines, x = 38, y = 100, size = 80 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path stroke={mint} strokeWidth="2" d="M0 0h40" />
      <text x="55" y="6" className="lf-tag" fill={mint}>
        {tag}
      </text>
      {lines.map((line, i) => (
        <text
          key={line}
          y={size * (i + 1.13)}
          fontSize={size}
          className="lf-serif"
          fontStyle={i ? 'italic' : 'normal'}
          fill={i ? mint : ivory}
        >
          {line}
        </text>
      ))}
    </g>
  )
}
const shore =
  'M-30 317 Q51 284 90 308 T182 302 L200 279 226 280 244 298 263 280 290 289 Q354 357 409 313 T495 285 L515 249 542 254 555 227 600 218 624 235 Q677 232 689 183 L733 160 746 175 791 147 815 140 832 108 905 85'
const plants = [
  ['Shuweihat S1', '455K', 210, 280, 128, 157],
  ['Shuweihat 4', '318K', 283, 287, 315, 410],
  ['Mirfa 1', '239K', 548, 241, 469, 112],
  ['Mirfa 2', '550K', 625, 234, 696, 338],
]
export function Coast({ progress }) {
  return (
    <Art label="Desalination plants on the Al Dhafra coast">
      <g className="lf-intro">
        <Title
          tag="AL DHAFRA  ·  UAE"
          lines={['The price of', 'fresh water.']}
          y={107}
          size={86}
        />
        <text x="40" y="376" fontSize="24">
          Four desalination plants
        </text>
        <text x="40" y="450" fontSize="52" fontWeight="550">
          1.6M <tspan fontSize="25">m³/day</tspan>
        </text>
        <text x="40" y="485" fontSize="19" fill="#b5d3cd">
          Combined capacity, approximately
        </text>
      </g>
      <g className="lf-right">
        <g transform="translate(531 14)">
          <clipPath id="map">
            <rect width="850" height="532" rx="26" />
          </clipPath>
          <g clipPath="url(#map)">
            <rect width="850" height="532" fill="url(#ocean)" />
            <g
              transform={`translate(${-18 * progress} ${-6 * progress}) scale(${
                1 + 0.035 * progress
              })`}
            >
              {repeat(25, (i) => (
                <path
                  d={shore}
                  transform={`translate(${-i * 2} ${-i * 13})`}
                  stroke="#87e4d0"
                  fill="none"
                  strokeWidth={i < 4 ? 13 : 1}
                  opacity={i < 4 ? 0.22 : 0.25}
                />
              ))}
              <rect width="900" height="540" fill="url(#grid)" />
              <path
                d={shore + 'V600H-30Z'}
                fill="url(#sand)"
                stroke="#ffefc9"
                strokeWidth="4"
              />
              {repeat(22, (i) => (
                <path
                  d={shore}
                  transform={`translate(0 ${12 + i * 17})`}
                  stroke="#ad7449"
                  opacity=".33"
                  fill="none"
                />
              ))}
              <path
                d="M-10 381Q170 327 280 359T540 303T876 236"
                stroke="#fff0cd"
                strokeWidth="4"
                fill="none"
              />
              <path
                fill="#edd6a5"
                d="M302 215l16 -20 23 -4 26 14 -21 12 -23 -6ZM382 201l9 -14 15 4 -1 8ZM639 142l24 -14 10 5 -15 11Z"
              />
              <rect
                width="880"
                height="550"
                filter="url(#grain)"
                opacity=".22"
              />
              {plants.map(([name, cap, x, y, a, b], i) => (
                <g key={name}>
                  <path
                    d={`M${x} ${y}L${a} ${b}`}
                    stroke={ink}
                    strokeWidth="4"
                  />
                  <path
                    d={`M${x} ${y}L${a} ${b}`}
                    stroke={ivory}
                    strokeWidth="1.6"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={i === 3 ? 24 + 5 * Math.sin(progress * 13) : 16}
                    fill={i === 3 ? copper : mint}
                    opacity=".42"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="10"
                    fill={i === 3 ? copper : mint}
                    stroke={ink}
                    strokeWidth="5"
                  />
                  <rect
                    x={a - 102}
                    y={b - 42}
                    width="204"
                    height="84"
                    rx="14"
                    fill={i === 3 ? '#ffc091' : ink}
                    stroke={i === 3 ? ink : '#8bb9ad'}
                  />
                  <g textAnchor="middle" fill={i === 3 ? ink : ivory}>
                    <text x={a} y={b - 8} fontSize="23" fontWeight="650">
                      {name}
                    </text>
                    <text x={a} y={b + 23} fontSize="20">
                      {cap} m³/day
                    </text>
                  </g>
                </g>
              ))}
            </g>
            <text
              x="36"
              y="58"
              fontStyle="italic"
              className="lf-serif"
              fontSize="27"
              fill="#bde1df"
            >
              Arabian Gulf
            </text>
            <text className="lf-tag" x="545" y="484" fill="#684329">
              AL DHAFRA
            </text>
            <path d="M792 43l-10 36 10 -8 10 8Z" />
            <text x="785" y="34" fontSize="17">
              N
            </text>
          </g>
          <rect
            width="850"
            height="532"
            rx="26"
            stroke="#ffffff50"
            fill="none"
          />
        </g>
      </g>
    </Art>
  )
}
function Pipe({ path, color, t }) {
  return (
    <g fill="none" stroke={color} strokeLinejoin="round">
      <path d={path} strokeWidth="21" opacity=".17" />
      <path
        d={path}
        strokeWidth="3"
        strokeDasharray="10 12"
        strokeDashoffset={-t * 34}
      />
    </g>
  )
}
function Arrow({ x, y, color }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M0 -16L24 0 0 16Z"
      fill={color}
    />
  )
}
export function Membrane({ t, cue }) {
  return (
    <Art label="Mirfa 2 reverse osmosis membrane and example water balance">
      <g className="lf-filter">
        <Title tag="MIRFA 2" lines={['Reverse osmosis']} size={57} y={38} />
        <Pipe path="M45 295H424" color="#86d8ff" t={t} />
        <Pipe
          path="M675 244H768Q798 244 798 214V194Q798 164 828 164H1005"
          color={mint}
          t={t}
        />
        <Pipe
          path="M675 345H768Q798 345 798 375V395Q798 425 828 425H1005"
          color={copper}
          t={t}
        />
        <Arrow x={340} y={295} color="#86d8ff" />
        <Arrow x={1005} y={164} color={mint} />
        <Arrow x={1005} y={425} color={copper} />
        <text x="45" y="255" fontSize="34">
          Seawater
        </text>
        <text x="45" y="349" fontSize="23">
          275,000 m³/day
        </text>
        <text x="45" y="383" className="lf-tag" fill="#acd2d2">
          EXAMPLE INTAKE
        </text>
        <rect
          x="400"
          y="166"
          width="305"
          height="258"
          rx="32"
          fill="url(#ocean)"
          stroke="#9cced1"
          strokeWidth="4"
        />
        {repeat(5, (i) => (
          <g transform={`translate(${505 + i * 26} 151)`}>
            <rect
              width="17"
              height="288"
              rx="8"
              fill="url(#glass)"
              stroke={mint}
            />
            {repeat(14, (j) => (
              <circle cx="8" cy={14 + j * 20} r="3" fill={ink} />
            ))}
          </g>
        ))}
        {repeat(12, (i) => (
          <circle
            cx={420 + ((i * 31 + t * 23) % 75)}
            cy={196 + i * 18}
            r={i % 2 ? 5 : 7}
            fill={i % 2 ? copper : '#97dcff'}
          />
        ))}
        {repeat(10, (i) => (
          <circle
            cx={643 + ((i * 17 + t * 26) % 44)}
            cy={196 + i * 21}
            r="5"
            fill={i < 5 ? mint : copper}
          />
        ))}
        <text x="553" y="486" textAnchor="middle" fontSize="23">
          Membrane layers
        </text>
      </g>
      <g className="lf-mobile-flow">
        <Pipe
          path="M705 278H745Q769 278 769 302V540Q769 560 749 560H198Q178 560 178 580V670"
          color={mint}
          t={t}
        />
        <Pipe
          path="M705 389H791Q807 389 807 405V578Q807 598 787 598H645Q625 598 625 618V670"
          color={copper}
          t={t}
        />
        <path d="M165 667H191L178 687Z" fill={mint} />
        <path d="M612 667H638L625 687Z" fill={copper} />
      </g>
      <g className="lf-out">
        {['Clean water', 'Brine'].map((label, i) => (
          <g
            key={label}
            transform={`translate(1060 ${i ? 425 : 164})`}
            fill={i ? copper : mint}
          >
            <text fontSize="34" y="-50">
              {label}
            </text>
            <text fontSize="70" y="24" fontWeight="550">
              {i ? 60 : 40}%
            </text>
            <rect x="173" y="-17" width="115" height="40" rx="20" />
            <text
              x="230"
              y="10"
              fill={ink}
              textAnchor="middle"
              fontSize="20"
              fontWeight="650"
            >
              {i ? 'Wasted' : 'Used'}
            </text>
            <text
              fontSize="25"
              y="71"
              fill={ivory}
              opacity={cue === 1 ? 0.72 : 1}
            >
              {i ? '165,000' : '110,000'} m³/day
            </text>
          </g>
        ))}
      </g>
    </Art>
  )
}

function Coral({ depth = 4 }) {
  return (
    <g strokeLinecap="round">
      <path strokeWidth="13" d="M0 0Q-7 -21 0 -38" fill="none" />
      {depth > 0 &&
        [-1, 1].map((k) => (
          <g
            key={k}
            transform={`translate(0 -36) rotate(${k * 32}) scale(.74)`}
          >
            <Coral depth={depth - 1} />
          </g>
        ))}
    </g>
  )
}
export function Impacts({ cue, t }) {
  return (
    <Art label="Three pathways for brine disposal">
      <g className="lf-routes">
        <text
          x="700"
          y="68"
          fontSize="58"
          textAnchor="middle"
          className="lf-serif"
        >
          Brine <tspan fill={copper}>· 60% of intake</tspan>
        </text>
        <g
          className="lf-mobile-flow"
          stroke={copper}
          fill="none"
          strokeWidth="4"
        >
          <path d="M425 133H28V916H56M28 614H56M28 312H56" />
        </g>
        <path
          d="M700 91V182M230 182V151Q230 128 253 128H1147Q1170 128 1170 151V182"
          stroke={copper}
          strokeWidth="3"
          fill="none"
        />
        {['Sea', 'Ponds', 'Soil'].map((name, i) => (
          <g
            key={name}
            className="lf-destination"
            transform={`translate(${230 + 470 * i} 328)`}
          >
            <path d="M-10 -150H10L0 -135Z" fill={copper} />
            <clipPath id={'disc' + i}>
              <circle r="122" />
            </clipPath>
            <g clipPath={`url(#disc${i})`}>
              <circle r="122" fill={i ? 'url(#glass)' : 'url(#ocean)'} />
              {i === 0 ? (
                <g>
                  {repeat(5, (j) => (
                    <path
                      d={`M-124 ${-80 + 16 * j}q28 -14 58 0t58 0t58 0t58 0`}
                      stroke="#94ddd8"
                      opacity=".52"
                      fill="none"
                    />
                  ))}
                  {repeat(9, (j) => (
                    <circle
                      cy={74 - ((j * 21 + t * 12) % 176)}
                      cx={-90 + j * 19}
                      r={(j % 4) + 2}
                      fill="none"
                      stroke={mint}
                    />
                  ))}
                  <g transform="translate(-36 89)" stroke="#ff926d">
                    <Coral />
                  </g>
                  <g transform="translate(49 93) scale(.68)" stroke="#ffce94">
                    <Coral />
                  </g>
                  <path
                    d="M-140 93Q-50 49 120 90V130H-140Z"
                    fill="url(#sand)"
                  />
                </g>
              ) : (
                <g>
                  <circle cx="58" cy="-62" r="28" fill="#ffe6a4" />
                  <path
                    d="M-130 -25Q-65 -86 15 -34T136 -38V125H-130Z"
                    fill="url(#sand)"
                  />
                  {i === 1 ? (
                    <g transform="translate(0 -31) scale(1 .53) rotate(45)">
                      {repeat(12, (j) => (
                        <rect
                          x={(j % 4) * 88 - 85}
                          y={Math.floor(j / 4) * 89 - 85}
                          width="82"
                          height="83"
                          rx="6"
                          fill={
                            [
                              '#ffb08b',
                              '#d37666',
                              '#f2a68a',
                              '#af6157',
                              '#f2d6bd',
                            ][j % 5]
                          }
                          stroke="#fff0ca"
                          strokeWidth="4"
                        />
                      ))}
                    </g>
                  ) : (
                    <g>
                      <path
                        d="M-130 13Q0 -15 130 13V144H-130Z"
                        fill="url(#clay)"
                      />
                      {repeat(4, (j) => (
                        <path
                          d={`M-120 ${32 + j * 21}q65 -18 114 0t126 0`}
                          stroke="#88492b"
                          opacity=".48"
                          fill="none"
                        />
                      ))}
                      <path
                        d="M0 0Q-12 36 -55 68M0 0Q8 39 43 55M0 0L-4 89M-4 49L21 73"
                        fill="none"
                        stroke="#fff1c9"
                        strokeWidth="4"
                      />
                      <path d="M0 0V-53" stroke="#185b44" strokeWidth="7" />
                      <path
                        d="M0 -23Q-56 -12 -65 -69Q-8 -73 0 -23M0 -43Q2 -89 51 -94Q56 -47 0 -43"
                        fill="#195f44"
                      />
                      {repeat(18, (j) => (
                        <rect
                          x={j * 12 - 107}
                          y={7 + ((j * 17) % 23)}
                          width="7"
                          height="7"
                          fill={ivory}
                        />
                      ))}
                    </g>
                  )}
                </g>
              )}
            </g>
            <circle r="122" fill="none" stroke="#f5ebcd" strokeWidth="2" />
            <text
              y="173"
              textAnchor="middle"
              className="lf-serif"
              fontSize="41"
            >
              {name}
            </text>
            <text
              y="211"
              textAnchor="middle"
              fontSize="22"
              fill={cue === 4 ? copper : ivory}
            >
              {['Marine habitat stress', 'Salt accumulation', 'Root damage'][i]}
            </text>
          </g>
        ))}
      </g>
    </Art>
  )
}
const random = seeded(73)
const dots = Array.from({ length: 800 }, (_, i) => {
  const col = i % 40,
    row = Math.floor(i / 40)
  return {
    x: 630 + col * 17 + row * 3,
    y: 148 + row * 16 + 32 * Math.sin(col / 8) - col * 1.4,
    rank: random(),
  }
}).sort((a, b) => a.rank - b.rank)
export function Farms({ cue, at }) {
  const count =
    cue < 2 ? 0 : cue === 2 ? Math.min(792, Math.floor(at * 480)) : 792
  return (
    <Art label="Eight hundred dots, each representing ten farms">
      <g className="lf-intro">
        <Title
          tag="REGIONAL ESTIMATE"
          lines={['8,000 farms', 'in Al Dhafra']}
          size={79}
          y={70}
        />
        {cue < 2 ? (
          <g>
            <text x="40" y="350" fontSize="32">
              Water from local wells
            </text>
            <text x="40" y="405" fontSize="26" fill={mint}>
              10 farms per dot
            </text>
          </g>
        ) : (
          <g>
            <text x="40" y="346" fontSize="65" fill={copper}>
              99%
            </text>
            <text x="40" y="390" fontSize="29">
              limited by salinity
            </text>
            <circle cx="51" cy="457" r="8" fill={copper} />
            <text x="75" y="464" fontSize="21">
              7,920 limited
            </text>
            <circle cx="289" cy="457" r="8" fill={mint} />
            <text x="313" y="464" fontSize="21">
              80 remaining
            </text>
          </g>
        )}
      </g>
      <g className="lf-right">
        {repeat(10, (i) => (
          <path
            d={`M575 ${150 + i * 37}q165 80 346 -14t460 -32`}
            fill="none"
            stroke={mint}
            opacity=".16"
          />
        ))}
        {dots.map(({ x, y }, i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="5.7"
            fill={i < count ? copper : mint}
          />
        ))}
        <text x="996" y="515" textAnchor="middle" fontSize="22">
          Each dot represents ten farms
        </text>
      </g>
    </Art>
  )
}
export function Returns({ cue, progress }) {
  return (
    <Art label="Illustrative gross sales by farm count">
      <g className="lf-intro">
        <Title
          tag="ANNUAL SALES  /  USD"
          lines={['Potential', 'revenue']}
          y={95}
        />
        <text x="40" y="375" fontSize="25">
          Assumes the same yield and prices
        </text>
        <text x="40" y="410" fontSize="25">
          at every farm, before costs.
        </text>
      </g>
      <g className="lf-right">
        {['One farm', '50 farms', '8,000 farms'].map((s, i) => (
          <g
            key={s}
            transform={`translate(588 ${52 + i * 158})`}
            fill={i === cue ? ink : ivory}
          >
            <rect
              width="775"
              height="138"
              rx="20"
              fill={i === cue ? mint : '#124147'}
              stroke="#ffffff42"
            />
            <text x="35" y="78" fontSize="28">
              {s}
            </text>
            <text x="740" y="86" fontSize="54" textAnchor="end">
              {['$25,000', '$1.25M', '$200M'][i]}
            </text>
            {cue === i && (
              <path
                d={`M35 116h${704 * progress}`}
                stroke="#107867"
                strokeWidth="4"
              />
            )}
          </g>
        ))}
      </g>
    </Art>
  )
}
export function Proof({ t, playing, cue }) {
  const video = useRef()
  useEffect(() => {
    const v = video.current
    if ((!playing || !v.seeking) && Math.abs(v.currentTime - t) > (playing ? 0.075 : 0.001))
      v.currentTime = t
    if (playing && v.paused) v.play().catch(() => {})
    if (!playing && !v.paused) v.pause()
  }, [t, playing])
  return (
    <div className="lf-proof">
      <div>
        <small>BENCH PROTOTYPE</small>
        <h2>
          {
            [
              'The intake',
              'Adding salt',
              'The target',
              'The relay',
              'Evaporation',
            ][cue]
          }
        </h2>
        {cue < 2 ? (
          ['Salicornia', 'Brine shrimp', 'Salt pan'].map((label, i) => (
            <div key={label}>
              <span>0{i + 1}</span> <b>{label}</b>
            </div>
          ))
        ) : (
          <figure className="lf-target">
            <img
              src={`/targets/${['salicornia', 'shrimp', 'salt'][cue - 2]}.jpg`}
              alt={['Salicornia, 250 ppm target', 'Brine shrimp, 600 ppm target', 'Salt pan, 1,100 ppm target'][cue - 2]}
            />
            <figcaption>
              Hardware demo targets only
              {cue === 4 && <b>Watch the bubbles in the upper tube.</b>}
            </figcaption>
          </figure>
        )}
      </div>
      <video
        preload="auto"
        muted
        playsInline
        ref={video}
        src={DEMO_VIDEO_SRC}
      />
    </div>
  )
}
export function Finale({ onExit, replay }) {
  return (
    <div className="lf-end">
      <small>HALOCYCLE / AL DHAFRA</small>
      <h2>
        Brine is a crop
        <br />
        <i>we haven’t harvested yet.</i>
      </h2>
      <button onClick={onExit}>Explore platform ↗</button>
      <button onClick={replay}>Watch again</button>
    </div>
  )
}
