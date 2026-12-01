export const DEFAULT_HAIR = {
  cut: "repicado",
  length: 2,
  color: "#4a2c20",
  texture: "ondulado",
  style: "natural",
  face: "oval",
}
export const CUTS = [
  {
    photo: new URL("../images/simulator/curto.webp", import.meta.url).href,
    alt: "Corte curto com topo texturizado e laterais baixas",
    id: "curto",
    name: "Curto",
    desc: "Prático e leve",
    length: 0,
  },
  {
    photo: new URL("../images/simulator/longo.webp", import.meta.url).href,
    alt: "Cabelo longo e solto até os ombros",
    id: "longo",
    name: "Longo",
    desc: "Até os ombros",
    length: 2,
  },
  {
    photo: new URL("../images/simulator/degrade.webp", import.meta.url).href,
    alt: "Degradê nas laterais com topo texturizado",
    id: "degrade",
    name: "Degradê",
    desc: "Laterais suaves",
    length: 0,
  },
  {
    photo: new URL("../images/simulator/repicado.webp", import.meta.url).href,
    alt: "Corte shag repicado com franja e camadas",
    id: "repicado",
    name: "Repicado",
    desc: "Camadas em movimento",
    length: 2,
  },
  {
    photo: new URL("../images/simulator/classico.webp", import.meta.url).href,
    alt: "Corte clássico penteado com risca lateral",
    id: "classico",
    name: "Clássico",
    desc: "Atemporal e limpo",
    length: 0,
  },
]
export const LENGTHS = ["Curto", "Médio", "Longo"]
export const LENGTH_PHOTOS = [
  CUTS.find((c) => c.id === "curto"),
  {
    photo: new URL("../images/simulator/medio.webp", import.meta.url).href,
    alt: "Corte médio, com ondas na altura do queixo",
  },
  CUTS.find((c) => c.id === "longo"),
]
export const COLORS = [
  {
    photo: new URL("../../../imagem/tom-preto.webp", import.meta.url).href,
    alt: "Cabelo preto em camadas",
    name: "Preto",
    hex: "#1a1416",
    group: "Naturais",
  },
  {
    photo: new URL("../images/simulator/tom-castanho.webp", import.meta.url)
      .href,
    alt: "Cabelo castanho escuro em camadas",
    name: "Castanho",
    hex: "#4a2c20",
    group: "Naturais",
  },
  {
    photo: new URL("../images/simulator/tom-iluminado.webp", import.meta.url)
      .href,
    alt: "Castanho com mechas claras em volta do rosto",
    name: "Castanho claro",
    hex: "#8a5a3a",
    group: "Naturais",
  },
  {
    photo: new URL("../images/simulator/tom-loiro.webp", import.meta.url).href,
    alt: "Cabelo loiro com raiz mais escura",
    name: "Loiro",
    hex: "#d9b36c",
    group: "Naturais",
  },
  {
    photo: new URL("../../../imagem/tom-platinado.webp", import.meta.url).href,
    alt: "Cabelo loiro platinado em camadas",
    name: "Platinado",
    hex: "#e7e0d2",
    group: "Naturais",
  },
  {
    photo: new URL("../../../imagem/tom-ruivo.webp", import.meta.url).href,
    alt: "Cabelo ruivo acobreado em camadas",
    name: "Ruivo",
    hex: "#a8431f",
    group: "Naturais",
  },
]
export const TEXTURES = [
  {
    id: "liso",
    name: "Liso",
    desc: "Tipo 1",
    photo: new URL("../images/textures/liso.png", import.meta.url).href,
    alt: "Cabelo liso longo",
  },
  {
    id: "ondulado",
    name: "Ondulado",
    desc: "Tipo 2",
    photo: new URL("../images/textures/ondulado.jpg", import.meta.url).href,
    alt: "Cabelo ondulado",
  },
  {
    id: "cacheado",
    name: "Cacheado",
    desc: "Tipo 3",
    photo: new URL("../images/textures/cacheado.jpg", import.meta.url).href,
    alt: "Cabelo cacheado",
  },
  {
    id: "crespo",
    name: "Crespo",
    desc: "Tipo 4",
    photo: new URL("../images/textures/crespo.png", import.meta.url).href,
    alt: "Cabelo crespo",
  },
]
export const STYLES = [
  {
    id: "natural",
    name: "Solto",
    desc: "Natural",
    photo: new URL("../../../imagem/solto.png", import.meta.url).href,
    alt: "Cabelo longo solto",
  },
  {
    id: "franja",
    name: "Franja",
    desc: "Com franja",
    photo: new URL("../../../imagem/franja.png", import.meta.url).href,
    alt: "Cabelo com franja",
  },
  {
    id: "coque",
    name: "Coque",
    desc: "Preso no alto",
    photo: new URL("../../../imagem/coque.png", import.meta.url).href,
    alt: "Cabelo preso em coque",
  },
  {
    id: "rabo",
    name: "Rabo",
    desc: "Rabo de cavalo",
    photo: new URL("../../../imagem/rabo%20de%20cavalo.png", import.meta.url).href,
    alt: "Cabelo preso em rabo de cavalo",
  },
]
export const FACES = [
  {
    id: "oval",
    name: "Oval",
    desc: "Proporções equilibradas entre testa e queixo.",
    ratio: "1 : 1.32",
  },
  {
    id: "redondo",
    name: "Redondo",
    desc: "Largura e altura próximas, contornos suaves.",
    ratio: "1 : 1.05",
  },
  {
    id: "quadrado",
    name: "Quadrado",
    desc: "Mandíbula marcada e testa larga.",
    ratio: "1 : 1.15",
  },
  {
    id: "coracao",
    name: "Coração",
    desc: "Testa mais larga com queixo estreito.",
    ratio: "1 : 1.25",
  },
  {
    id: "alongado",
    name: "Alongado",
    desc: "Rosto mais comprido do que largo.",
    ratio: "1 : 1.5",
  },
]
export const colorName = (hex) =>
  COLORS.find((c) => c.hex === hex)?.name ?? "Personalizada"
export const cutName = (id) => CUTS.find((c) => c.id === id)?.name ?? id
export const faceName = (id) => FACES.find((c) => c.id === id)?.name ?? id
export const textureName = (id) => TEXTURES.find((c) => c.id === id)?.name ?? id
export const SEED_LOOKS = [
  {
    id: "a",
    name: "Camadas de verão",
    date: "Hoje, 09:40",
    hair: { ...DEFAULT_HAIR },
  },
  {
    id: "b",
    name: "Loiro mel curto",
    date: "Ontem",
    hair: {
      cut: "curto",
      length: 0,
      color: "#d9b36c",
      texture: "liso",
      style: "franja",
      face: "oval",
    },
  },
  {
    id: "c",
    name: "Cachos castanhos",
    date: "Há 3 dias",
    hair: {
      cut: "longo",
      length: 2,
      color: "#4a2c20",
      texture: "cacheado",
      style: "natural",
      face: "oval",
    },
  },
  {
    id: "d",
    name: "Degradê clássico",
    date: "Há 1 semana",
    hair: {
      cut: "degrade",
      length: 0,
      color: "#1a1416",
      texture: "liso",
      style: "natural",
      face: "oval",
    },
  },
  {
    id: "e",
    name: "Coque crespo",
    date: "Há 2 semanas",
    hair: {
      cut: "repicado",
      length: 2,
      color: "#4a2c20",
      texture: "crespo",
      style: "coque",
      face: "oval",
    },
  },
  {
    id: "f",
    name: "Ruivo longo",
    date: "Há 1 mês",
    hair: {
      cut: "longo",
      length: 2,
      color: "#a8431f",
      texture: "ondulado",
      style: "natural",
      face: "oval",
    },
  },
]
export const PRODUCTS = [
  {
    id: 1,
    image: new URL("../images/shampoo.webp", import.meta.url).href,
    name: "Shampoo Equilíbrio",
    cat: "Limpeza",
    desc: "Limpeza suave que respeita a oleosidade natural.",
    use: "Use 2x por semana",
    hue: "#6c3bff",
    shape: "bottle",
  },
  {
    id: 2,
    name: "Máscara Hidratação Profunda",
    image: new URL(
      "../images/mascara-hidratacao-profunda.webp",
      import.meta.url,
    ).href,
    imageAlt: "Pote da Máscara Hidratação Profunda Hairstyle de 250 g",
    cat: "Tratamento",
    desc: "Reposição de água e maciez para fios ondulados.",
    use: "1x por semana, 10 min",
    hue: "#b78cff",
    shape: "jar",
  },
  {
    id: 3,
    image: new URL("../images/leave-in.webp", import.meta.url).href,
    name: "Leave-in Definição",
    cat: "Finalização",
    desc: "Define ondas e reduz o frizz sem pesar.",
    use: "Diariamente, fios úmidos",
    hue: "#111111",
    shape: "tube",
  },
  {
    id: 4,
    image: new URL("../images/oleo-brilho-seda.webp", import.meta.url).href,
    name: "Óleo Brilho Seda",
    cat: "Finalização",
    desc: "Toque final com brilho e proteção térmica.",
    use: "Poucas gotas nas pontas",
    hue: "#d9b36c",
    shape: "dropper",
  },
  {
    id: 5,
    image: new URL("../images/condicionador.webp", import.meta.url).href,
    name: "Condicionador Nutri",
    cat: "Limpeza",
    desc: "Desembaraça e sela as cutículas após o shampoo.",
    use: "Após cada lavagem",
    hue: "#8a4dff",
    shape: "bottle",
  },
  {
    id: 6,
    image: new URL("../images/protetor-termico.webp", import.meta.url).href,
    name: "Protetor Térmico",
    cat: "Proteção",
    desc: "Barreira contra calor de até 230°C.",
    use: "Antes de secador e chapinha",
    hue: "#3b3a44",
    shape: "spray",
  },
]
