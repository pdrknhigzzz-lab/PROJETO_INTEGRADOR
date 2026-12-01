import { html, attr } from "../lib/dom.js"
import {
  CUTS,
  cutName,
  colorName,
  textureName,
  LENGTHS,
  STYLES,
} from "../lib/data.js"

export function CutPhoto({ cut, className = "", eager = false }) {
  const reference = CUTS.find((item) => item.id === cut) ?? CUTS[0]
  return html`<img${attr("src", reference.photo)}${attr("alt", reference.alt)}${attr("class", className)} width="960" height="960" decoding="async"${attr("loading", eager ? "eager" : "lazy")}>`
}

// Each outline describes the front hairline in the same portrait coordinate system.
const hairlines = {
  curto:
    "M44 75 Q36 31 76 29 Q114 24 119 64 L114 77 L109 59 L102 56 L104 50 L92 56 L89 51 L79 56 L76 51 L64 58 L62 54 L52 60 Z",
  medio:
    "M39 100 Q30 34 65 30 Q91 17 111 37 Q131 57 118 101 Q113 76 103 68 Q87 58 82 45 Q76 59 57 70 Q49 77 39 100Z",
  longo:
    "M32 135 Q29 72 42 43 Q55 20 80 28 Q107 21 120 49 Q132 77 129 139 L116 115 Q112 83 97 65 Q85 51 80 38 Q73 54 58 71 Q45 89 43 117Z",
  degrade:
    "M43 72 L40 49 Q37 33 54 31 Q60 20 78 24 Q93 18 108 30 Q123 37 116 58 L115 71 L108 53 Q80 44 50 55 Z",
  repicado:
    "M35 100 Q43 76 35 82 L41 62 L34 66 L46 45 L41 45 Q60 22 79 27 Q105 18 119 42 L113 41 L125 62 L118 59 L127 84 L119 79 L123 102 L110 82 L104 62 L99 71 L88 51 L83 65 L78 51 L66 70 L65 58 L52 82 L52 73Z",
  classico:
    "M44 78 Q33 50 49 35 Q69 15 98 26 Q125 34 117 71 L110 59 Q104 45 96 42 Q79 53 56 55 Q47 62 44 78Z",
}
const jaws = {
  oval: "Q110 105 95 120 Q80 133 65 120 Q49 106 47 84",
  redondo: "Q117 112 99 121 Q80 131 61 121 Q43 111 47 84",
  quadrado: "L110 111 Q108 120 99 122 L63 122 Q52 121 50 112 L47 84",
  coracao: "Q111 102 88 122 Q80 130 72 122 Q49 103 47 84",
  alongado: "Q109 114 94 127 Q80 138 66 127 Q51 113 47 84",
}
const strand = {
  liso: "M1 10 9 0",
  ondulado: "M-2 9 Q2 9 4 5 T11 1",
  cacheado: "M1 9 Q9 11 8 5 Q7 1 4 3 Q1 5 4 6",
  crespo: "M1 4 q1 -4 4 -2 q2 3 -1 4 M6 9 q-2 -3 1 -4 q3 -1 3 2",
}

export function HairSketch({ hair, id = "preview", className = "" }) {
  const bottom = [89, 121, 158][hair.length]
  const tied = hair.style === "rabo" || hair.style === "coque"
  const side = tied ? 48 : 34
  const tips = tied ? 87 : bottom
  const back = `M47 50 Q79 13 114 48 Q${164 - side} 73 ${162 - side} ${tips} Q105 ${tips + 10} 81 ${tips - 5} Q55 ${tips + 10} ${side - 2} ${tips} Q${side} 71 47 50Z`
  const front = hairlines[hair.cut] ?? hairlines.curto
  const texture = `url(#${id}-texture)`
  const pigment = `url(#${id}-hair)`
  const painted = (path) =>
    html`<path${attr("d", path)}${attr("fill", pigment)}></path><path${attr("d", path)}${attr("fill", texture)}></path>`
  const description = [
    cutName(hair.cut),
    LENGTHS[hair.length],
    colorName(hair.color),
    textureName(hair.texture),
    STYLES.find((s) => s.id === hair.style)?.name,
  ].join(", ")
  return html`<svg viewBox="0 0 160 184" role="img"${attr("aria-label", "Esboço do visual: " + description)}${attr("class", className)}>
    <defs>
      <linearGradient${attr("id", id + "-hair")} x2=".85" y2=".5" gradientUnits="objectBoundingBox">
        <stop stop-color="#1b1521"></stop><stop offset=".30"${attr("stop-color", hair.color)}></stop><stop offset=".73"${attr("stop-color", hair.color)}></stop><stop offset="1" stop-color="#302633"></stop>
      </linearGradient>
      <pattern${attr("id", id + "-texture")} width="10" height="10" patternUnits="userSpaceOnUse">
        <path${attr("d", strand[hair.texture])} fill="none" stroke="white" stroke-opacity=".32" stroke-width="1" stroke-linecap="round"></path>
      </pattern>
    </defs>
    ${hair.style === "coque" && painted("M59 37 C43 2 99 -3 104 22 Q106 36 93 42Z")}
    ${hair.style === "rabo" && painted(`M108 79 Q146 82 143 ${bottom + 18} Q118 ${bottom + 9} 112 102Z`)}
    ${painted(back)}
    <path d="M65 110 L64 133 Q59 141 42 146 L52 171 L110 171 L118 146 Q100 139 96 133 L95 110Z" fill="#c48f78"></path>
    <path d="M12 184 Q13 155 41 146 L58 139 Q80 157 102 139 L119 146 Q147 154 149 184Z" fill="#34303e"></path>
    <path d="M55 141 Q80 163 105 141" fill="none" stroke="#686070" stroke-width="2"></path>
    <g fill="#deb29b"><ellipse cx="47" cy="83" rx="6" ry="10"></ellipse><ellipse cx="113" cy="83" rx="6" ry="10"></ellipse>
      <path${attr("d", "M47 84 Q43 41 80 39 Q116 40 113 84 " + (jaws[hair.face] ?? jaws.oval) + "Z")}></path>
    </g>
    <g fill="none" stroke-linecap="round"><path d="M56 76 Q64 72 71 76 M89 76 Q96 72 104 76" stroke="#624c45" stroke-width="2.4"></path>
      <path d="M57 82 Q64 85 70 81 M90 81 Q96 85 103 82" stroke="#624c45" stroke-width="1.4"></path>
      <path d="M79 85 L76 97 Q80 100 83 97 M72 107 Q80 110 88 106" stroke="#a47868" stroke-width="1.3"></path></g>
    ${painted(front)}
    ${hair.style === "franja" && painted("M46 57 Q64 30 102 43 Q112 46 115 66 Q102 71 98 77 L95 68 L90 77 L85 69 L81 77 L73 70 L69 77 L63 71 L55 77 L53 68 L47 71Z")}
  </svg>`
}
