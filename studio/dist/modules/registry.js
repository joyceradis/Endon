export const mods = [
  [
    "overview",
    "Início",
    "Biblioteca de endocrinologia"
  ],
  [
    "diabetes",
    "Diabetes",
    "Glicemias e referências sobre diabetes"
  ],
  [
    "obesidade",
    "Obesidade",
    "Farmacoterapia em adultos"
  ],
  [
    "tireoide",
    "Tireoide",
    "Diretrizes e posicionamentos da ATA"
  ],
  [
    "adrenal",
    "Adrenal",
    "Insuficiência adrenal primária"
  ],
  [
    "hipofise",
    "Hipófise",
    "Hipopituitarismo em adultos"
  ],
  [
    "osseo",
    "Metabolismo ósseo",
    "Osteoporose pós-menopausa"
  ],
  [
    "lipidios",
    "Dislipidemias",
    "Lipídios e doenças endócrinas"
  ],
  [
    "reprodutiva",
    "Endocrinologia reprodutiva",
    "Amenorreia hipotalâmica funcional"
  ],
  [
    "evidence",
    "Biblioteca científica",
    "Diretrizes e documentos do SUS"
  ],
  [
    "inbox",
    "Central de revisão",
    "Conferência e exportação do exemplo"
  ]
]
export const domains = mods.slice(1,9)
export const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export const matches = (s,q) => norm(q).trim().split(/\s+/).every(word => norm(s).includes(word))
export const lookup = (s, q) => matches([...Object.values(s),...mods.find(m=>m[0]===s.domain)].join(' '),q)
