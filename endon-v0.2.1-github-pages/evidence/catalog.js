// Fila de curadoria bibliográfica e regulatória (mantém status 'candidate' exigido por tests/architecture.test.js).
export const candidates = [
  {
    id: "sbd",
    domain: "diabetes",
    publisher: "Sociedade Brasileira de Diabetes (Diretriz Oficial)",
    url: "https://diretriz.diabetes.org.br/",
    status: "candidate"
  },
  {
    id: "ada",
    domain: "diabetes",
    publisher: "American Diabetes Association (Standards of Care)",
    url: "https://professional.diabetes.org/standards-of-care",
    status: "candidate"
  },
  {
    id: "ms-pmae-oci",
    domain: "pmae-oci",
    publisher: "Ministério da Saúde · PMAE / OCIs (Portarias SAES 1.640 e 2.331/2024; NT 1/2025)",
    url: "https://www.gov.br/saude/",
    status: "candidate"
  },
  {
    id: "sesa-es",
    domain: "ceaf-es",
    publisher: "SESA-ES · Farmácia Cidadã Estadual, Portaria 056-R e ARFT",
    url: "https://farmaciacidada.es.gov.br/",
    status: "candidate"
  },
  {
    id: "sbem",
    domain: "endocrinologia",
    publisher: "Sociedade Brasileira de Endocrinologia e Metabologia",
    url: "https://www.endocrino.org.br/",
    status: "candidate"
  },
  {
    id: "acr-tirads",
    domain: "nodulos",
    publisher: "American College of Radiology · ACR TI-RADS (2017)",
    url: "https://www.acr.org/Clinical-Resources/Reporting-and-Data-Systems/TI-RADS",
    status: "candidate"
  },
  {
    id: "kdigo",
    domain: "nefro-metabolismo",
    publisher: "KDIGO · Doença Renal Crônica e Diabetes",
    url: "https://kdigo.org/guidelines/",
    status: "candidate"
  },
  {
    id: "abeso",
    domain: "obesidade",
    publisher: "ABESO · Diretrizes Brasileiras de Obesidade",
    url: "https://abeso.org.br/",
    status: "candidate"
  }
];

// Ofertas de Cuidados Integrados (OCIs - 1ª etapa PMAE / NT nº 1/2025-DAET/SAES/MS)
// transversais ao ambulatório de Endocrinologia.
export const pmaeTransversalOcis = Object.freeze({
  consultationCodes: {
    inPerson: "03.01.01.007-2 (Consulta médica em atenção especializada)",
    telehealth: "03.01.01.030-7 (Teleconsulta médica em atenção especializada)"
  },
  diabeticRetinopathy: {
    code: "09.05.01.004-3",
    name: "OCI Avaliação de Retinopatia Diabética",
    mandatory: [
      "03.01.01.007-2 Consulta médica em atenção especializada",
      "02.11.06.012-7 Mapeamento de retina",
      "02.11.06.017-8 Retinografia colorida binocular",
      "02.11.06.002-0 Biomicroscopia de fundo de olho",
      "02.11.06.025-9 Tonometria"
    ],
    optional: []
  },
  neuroOphthalmology: {
    code: "09.05.01.006-0",
    name: "OCI Avaliação Diagnóstica em Neuro-Oftalmologia",
    mandatory: [
      "03.01.01.007-2 Consulta médica em atenção especializada",
      "02.11.06.003-8 Campimetria computadorizada ou manual com gráfico",
      "02.11.06.025-9 Tonometria",
      "02.11.06.022-4 Teste de visão de cores",
      "02.11.06.012-7 Mapeamento de retina",
      "02.11.06.017-8 Retinografia colorida binocular",
      "02.11.06.002-0 Biomicroscopia de fundo de olho"
    ],
    optional: []
  },
  chronicCoronaryInitial: {
    code: "09.02.01.003-4",
    name: "OCI Avaliação Diagnóstica Inicial - Síndrome Coronariana Crônica",
    mandatory: [
      "03.01.01.007-2 Consulta ou 03.01.01.030-7 Teleconsulta especializada",
      "02.11.02.003-6 Eletrocardiograma",
      "02.11.02.006-0 Teste de esforço / ergométrico"
    ],
    optional: [
      "02.05.01.003-2 Ecocardiografia transtorácica",
      "Exames laboratoriais"
    ]
  },
  heartFailure: {
    code: "09.02.01.006-9",
    name: "OCI Avaliação Diagnóstica - Insuficiência Cardíaca",
    mandatory: [
      "03.01.01.007-2 Consulta ou 03.01.01.030-7 Teleconsulta especializada",
      "02.11.02.003-6 Eletrocardiograma",
      "02.11.02.006-0 Teste ergométrico",
      "02.11.02.004-4 Holter 24h (3 canais)",
      "02.02.01.079-1 Dosagem de BNP / NT-proBNP"
    ],
    optional: [
      "02.05.01.003-2 Ecocardiografia transtorácica",
      "Exames laboratoriais"
    ]
  },
  surgicalRisk: {
    code: "09.02.01.001-8",
    name: "OCI Avaliação de Risco Cirúrgico",
    mandatory: [
      "03.01.01.007-2 Consulta ou 03.01.01.030-7 Teleconsulta especializada",
      "02.11.02.003-6 Eletrocardiograma"
    ],
    optional: [
      "02.04.03.015-3 Radiografia de tórax (PA e Perfil)",
      "Exames laboratoriais"
    ]
  },
  orthopedicsRadiology: {
    code: "09.03.01.001-1",
    name: "OCI Avaliação Diagnóstica em Ortopedia com Recursos de Radiologia",
    mandatory: [
      "03.01.01.007-2 Consulta ou 03.01.01.030-7 Teleconsulta especializada",
      "Radiografia conforme CID compatível"
    ],
    optional: []
  },
  orthopedicsUltrasound: {
    code: "09.03.01.002-0",
    name: "OCI Avaliação Diagnóstica em Ortopedia com Radiologia e Ultrassonografia",
    mandatory: [
      "03.01.01.007-2 Consulta ou 03.01.01.030-7 Teleconsulta especializada",
      "02.05.02.006-2 Ultrassonografia de articulação"
    ],
    optional: []
  }
});

// Regras operacionais de acesso RENAME Municipal vs. Farmácia Cidadã Estadual (SESA-ES / PCDT MS).
// Conferir vigência de portarias estaduais e pactuação de estoque na farmácia municipal.
export const sesaEsProtocols = Object.freeze({
  glarginaU100: {
    directUbsCriteria: [
      "Idosos >= 70 anos (DM1 ou DM2) — prescrição direta na farmácia municipal conforme pactuação local, sem abertura de LME estadual",
      "Crianças e adolescentes de 2 a < 18 anos com DM1 — acesso direto conforme fluxo local"
    ],
    ceafLmeCriteria18to69: [
      "DM1 ou DM2 (18 a 69 anos) enquadrado nos critérios do PCDT MS / Portaria SESA-ES nº 056-R vigente",
      "Hipoglicemias recorrentes documentadas em mapa glicêmico de 30 dias (>= 2 episódios/semana < 54 mg/dL ou sintomáticas < 70 mg/dL, OU >= 1 hipoglicemia noturna/semana)",
      "Persistência de labilidade ou hipoglicemia mesmo após otimização comprovada de NPH"
    ],
    requiredDocumentsLme: [
      "LME preenchida com CID-10 compatível (E10.x ou E11.x)",
      "Mapa glicêmico de 30 dias legível e assinado/descrito em laudo",
      "HbA1c recente dentro do prazo de validade do protocolo",
      "Receita médica em duas vias e Termo de Esclarecimento e Responsabilidade (TER) quando exigido"
    ],
    preSwitchChecklist: [
      "Examinar locais de aplicação e afastar lipo-hipertrofia (orientar rodízio)",
      "Suspender glibenclamida em paciente insulinizado com hipoglicemia e revisar TFGe (creatinina)",
      "Confirmar técnica de homogeneização da NPH (rolar suavemente entre as palmas 10-20x, sem sacudir)",
      "Confirmar ajuste prévio da NPH noturna do jantar para 22h (ao deitar)"
    ],
    conversionRule: {
      fromOnceDailyNphFactor: 1.0,
      fromHighRiskHypoOrFrailFactor: 0.85,
      fromTwiceOrMoreNphFactor: 0.8,
      titrationStepUi: 2,
      titrationIntervalDays: "3 a 7 dias",
      hypoDeescalationTriggerMgDl: 70,
      conservativeFastingGuardMgDl: 80,
      safetyNote: "Solução límpida: não agitar e não misturar na mesma seringa com Insulina Regular."
    }
  },
  dapagliflozina10mg: {
    eligibleCids: ["E11.2", "E11.4", "E11.6", "E11.8", "E11.9"],
    criteria: [
      "DM2 com uso prévio otimizado de Metformina (salvo intolerância documentada ou contraindicação renal)",
      "Idade >= 65 anos, OU doença cardiovascular estabelecida (IAM, AVC, revascularização, DAP), OU DRC contemplada na versão vigente do PCDT MS",
      "TFGe CKD-EPI >= 25 mL/min para indicação cardiorrenal (ou >= 45 mL/min se objetivo exclusivamente glicêmico, conforme formulário CEAF vigente)"
    ],
    requiredDocumentsLme: ["LME", "HbA1c recente", "Creatinina sérica com TFGe", "RAC / exame comprobatório de DCV ou DRC"]
  },
  osteoporoseSegundaLinha: {
    eligibleCids: ["M80.0", "M80.8", "M81.0", "M81.8"],
    criteria: [
      "T-score <= -2,5 em fêmur total, colo femoral ou coluna lombar (DXA) OU fratura prévia por fragilidade",
      "Falha terapêutica ao Alendronato da UBS (nova fratura após >= 12 meses de uso regular) OU impedimento formal (TFGe < 35 mL/min, distúrbio esofágico/intolerância digestiva documentada)",
      "Estoque de 25-OH-Vitamina D corrigido e aporte adequado de cálcio antes do início"
    ]
  },
  cabergolina05mg: {
    eligibleCids: ["E22.1", "D35.2"],
    criteria: [
      "Hiperprolactinemia confirmada após exclusão de gestação (beta-hCG), hipotireoidismo primário franco (TSH/T4L) e fármacos indutores da rede básica",
      "Pesquisa de Macroprolactina (PEG) realizada quando quadro clínico for assintomático/atípico",
      "Ressonância magnética de sela túrcica anexada; se macroadenoma >= 10 mm ou proximidade quiasmática, acoplar OCI 09.05.01.006-0 (Neuro-Oftalmologia com campimetria)"
    ]
  },
  calcitriol025mcg: {
    eligibleCids: ["E20.0", "E20.8", "E20.9", "E89.2"],
    criteria: [
      "Hipocalcemia crônica documentada (cálcio corrigido pela albumina ou cálcio iônico baixo) associada a PTH baixo ou inapropriadamente normal",
      "Dosagens basais de fósforo, magnésio e creatinina registradas, com plano de vigilância de calciúria"
    ]
  }
});

// Parâmetros numéricos lidos diretamente por core/clinical.js e app/main.js
export const clinicalParameters = Object.freeze({
  version: "0.2.1-sus-es-pmae",
  glycemicTargets: {
    standardAdult: {
      fastingMin: 80,
      fastingMax: 130,
      postPrandialMax: 180,
      a1cLabel: "< 7,0%"
    },
    frailElderly: {
      fastingMin: 90,
      fastingMax: 150,
      postPrandialMax: 190,
      a1cLabel: "< 7,5% a 8,0% (priorizar prevenção de hipoglicemia e quedas)"
    }
  },
  hypoglycemia: {
    level1: 70,
    level2Critical: 54
  },
  renalThresholds: {
    metforminReduceMax1000: 45,
    metforminStop: 30,
    sulfonylureaStopOrAvoid: 60,
    bisphosphonateStop: 35,
    dapagliflozinCardioRenalMin: 25
  },
  insulin: {
    overbasalizationUiPerKg: 0.5
  },
  tiRadsCutoffsCm: {
    TR3: { fna: 2.5, followUp: 1.5, schedule: "1, 3 e 5 anos" },
    TR4: { fna: 1.5, followUp: 1.0, schedule: "1, 2, 3 e 5 anos" },
    TR5: { fna: 1.0, followUp: 0.5, schedule: "anual por até 5 anos" }
  },
  lipidTargets: {
    muito_alto: { ldl: 50, nonHdl: 80, label: "Muito alto risco (DCV aterosclerótica / DM com lesão de órgão-alvo)" },
    alto: { ldl: 70, nonHdl: 100, label: "Alto risco (DM com fatores de risco / DRC / hipercolesterolemia grave)" },
    intermediario: { ldl: 100, nonHdl: 130, label: "Risco intermediário" },
    baixo: { ldl: 130, nonHdl: 160, label: "Baixo risco" }
  },
  sesaEsProtocols
});
