// Mantido para compatibilidade com testes de curadoria v1
export const candidates = [
  { id: "sbd", domain: "diabetes", publisher: "Sociedade Brasileira de Diabetes", url: "https://diretriz.diabetes.org.br/", status: "candidate" },
  { id: "ada", domain: "diabetes", publisher: "American Diabetes Association", url: "https://professional.diabetes.org/standards-of-care", status: "candidate" },
  { id: "ms", domain: "diabetes", publisher: "Ministério da Saúde", url: "https://www.gov.br/saude/", status: "candidate" }
];

// Parâmetros operacionais para apoio à decisão ambulatorial SUS / SESA-ES (revisar conforme portaria vigente)
export const clinicalParameters = {
  glycemicTargets: {
    standardAdult: { fastingMin: 80, fastingMax: 130, postPrandialMax: 180, a1cTarget: "< 7,0%" },
    frailElderly: { fastingMin: 90, fastingMax: 150, postPrandialMax: 190, a1cTarget: "< 7,5% a 8,0% (evitar hipoglicemia)" }
  },
  hypoglycemiaAlerts: {
    level1: 70,
    level2Critical: 54
  },
  renalSafetyThresholds: {
    metforminReduceMax1000: 45,
    metforminStop: 30,
    sulfonylureaCautionEgfr: 60
  },
  insulinChecks: {
    overbasalizationUiPerKg: 0.5
  },
  susLmeChecklists: {
    dapagliflozina: [
      "DM2 confirmado com otimização prévia de antidiabéticos da RENAME básica (Metformina, salvo contraindicação/intolerância)",
      "Critério de alto risco / doença cardiovascular estabelecida ou faixa etária/DRC contemplada no PCDT MS vigente",
      "TFGe acima do limite mínimo exigido em protocolo para início do iSGLT2"
    ],
    analogosInsulina: [
      "Uso prévio documentado de esquema com insulina humana (NPH / Regular) em doses e horários otimizados (ex.: NPH às 22h)",
      "Hipoglicemias graves ou noturnas recorrentes registradas, ou labilidade glicêmica importante após exclusão de lipodistrofia/erro técnico",
      "Adesão comprovada à automonitorização glicêmica (mapa glicêmico anexado/descrito)"
    ]
  }
};
