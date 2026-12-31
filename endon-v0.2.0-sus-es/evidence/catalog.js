// Fila de curadoria bibliográfica e regulatória (status 'candidate' até revisão editorial formal).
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
    publisher: "SESA-ES · Farmácia Cidadã Estadual e ARFT",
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
// transversais ao ambulatório de Endocrinologia (não há grupo 09.xx exclusivo de Endocrinologia na 1ª etapa).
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
  }
});

// Parâmetros operacionais de apoio à decisão ambulatorial SUS / SESA-ES (uso próprio, Zero-PHI).
export const clinicalParameters = Object.freeze({
  version: "0.2.0-sus-es-pmae",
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
  }
});
