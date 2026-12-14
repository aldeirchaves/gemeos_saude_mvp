export type Situacao = "CONFIRMADA" | "PENDENTE" | "REALIZADA";

export interface Paciente {
  nome: string;
  cpf: string;
  dataNascimento: string;
  genero: string;
  cor: string;
  telefone: string;
  email: string;
  logradouro: string;
  bairro: string;
  cidade: string;
  uf: string;
  fotoUrl?: string;
}

export interface Consulta {
  id: string;
  especialidade: string;
  medico: string;
  data: string;
  hora: string;
  situacao: Situacao;
  rede?: string;
  hospital?: string;
}

export interface Exame {
  id: string;
  nome: string;
  data: string;
  resultado: string;
  rede?: string;
  hospital?: string;
  especialidade?: string;
  medicoSolicitante?: string;
  hora?: string;
}

export interface RegistroSaude {
  id: string;
  dataReferencia: string;
  pressao: string;
  batimento: string;
}

export interface Lembrete {
  id: string;
  texto: string;
  data: string;
}

export interface Profissional {
  nome: string;
  cpf: string;
  especialidade: string;
  crm: string;
  telefone: string;
  email: string;
  hospital: string;
  cidade: string;
  uf: string;
  fotoUrl?: string;
}

export interface ConsultaProfissional {
  id: string;
  pacienteId: string;
  paciente: string;
  especialidade: string;
  data: string;
  hora: string;
  situacao: Situacao;
}

export const REDES = ["Pública", "Particular", "Plano de Saúde"];

export const ESPECIALIDADES = [
  "Cardiologia",
  "Ortopedia e Traumatologia",
  "Cirurgia Geral / Clínica Médica",
  "Dermatologia",
  "Pediatria",
  "Ginecologia",
];

export const HOSPITAIS = [
  "Hospital Geral de Fortaleza",
  "Hospital São Lucas",
  "Hospital Santa Casa",
  "Clínica Bem Estar",
];

export const NOMES_EXAME = ["Exame de Sangue", "Exame de Urina", "Exame de Fezes"];

export const HORARIOS = [
  "7:00", "7:30", "8:00", "8:30", "9:00", "9:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00",
];

export const pacienteInicial: Paciente = {
  nome: "Paulo de Tarso",
  cpf: "999.888.777-66",
  dataNascimento: "29/01/2000",
  genero: "Masculino",
  cor: "Parda",
  telefone: "(85) 98888-7766",
  email: "paulodetarso@gmail.com",
  logradouro: "Rua Manoel de Castro, 1335",
  bairro: "Jardim das Oliveiras",
  cidade: "Rio de Janeiro",
  uf: "RJ",
};

export const consultasIniciais: Consulta[] = [
  { id: "c1", especialidade: "Ortopedia e Traumatologia", medico: "Vinícius Lemos Prado", data: "25/11/2025", hora: "9:00", situacao: "CONFIRMADA" },
  { id: "c2", especialidade: "Cardiologia", medico: "André Luiz Diniz", data: "18/11/2025", hora: "15:00", situacao: "PENDENTE" },
  { id: "c3", especialidade: "Cardiologia", medico: "André Luiz Diniz", data: "17/11/2025", hora: "15:00", situacao: "CONFIRMADA" },
  { id: "c4", especialidade: "Cardiologia", medico: "André Luiz Diniz", data: "13/11/2025", hora: "14:00", situacao: "PENDENTE" },
  { id: "c5", especialidade: "Ortopedia e Traumatologia", medico: "Vinícius Lemos Prado", data: "10/11/2025", hora: "10:00", situacao: "PENDENTE" },
  { id: "c6", especialidade: "Cardiologia", medico: "André Luiz Diniz", data: "06/11/2025", hora: "8:30", situacao: "REALIZADA" },
  { id: "c7", especialidade: "Cirurgia Geral / Clínica Médica", medico: "Ricardo Alves Pinto", data: "05/11/2025", hora: "10:00", situacao: "REALIZADA" },
];

export const examesIniciais: Exame[] = [
  { id: "e1", nome: "Exame de Fezes", data: "16/10/2025", resultado: "Normal" },
  { id: "e2", nome: "Exame de Sangue", data: "15/10/2025", resultado: "Normal" },
  { id: "e3", nome: "Exame de Urina", data: "15/10/2025", resultado: "Normal" },
];

export const saudeInicial: RegistroSaude[] = [
  { id: "s1", dataReferencia: "10/11/2025", pressao: "120/80", batimento: "72" },
];

export const lembretesIniciais: Lembrete[] = [
  { id: "l1", texto: "Atenção! Marcar a sua consulta ao Cardiologista para avaliar remédios de controle de pressão.", data: "10/11/2025" },
];

export const profissionalInicial: Profissional = {
  nome: "Dra. Helena Vasconcelos",
  cpf: "111.111.111-11",
  especialidade: "Cardiologia",
  crm: "CRM-RJ 54321",
  telefone: "(21) 99777-1111",
  email: "helena.vasconcelos@gemeossaude.com",
  hospital: "Hospital Geral de Fortaleza",
  cidade: "Rio de Janeiro",
  uf: "RJ",
};

export const consultasProfissionalIniciais: ConsultaProfissional[] = [
  { id: "cp1", pacienteId: "p1", paciente: "Paulo de Tarso", especialidade: "Cardiologia", data: "25/11/2025", hora: "9:00", situacao: "CONFIRMADA" },
  { id: "cp2", pacienteId: "p2", paciente: "Mariana Costa", especialidade: "Cardiologia", data: "24/11/2025", hora: "10:30", situacao: "CONFIRMADA" },
  { id: "cp3", pacienteId: "p3", paciente: "Roberto Almeida", especialidade: "Cardiologia", data: "18/11/2025", hora: "15:00", situacao: "PENDENTE" },
  { id: "cp4", pacienteId: "p1", paciente: "Paulo de Tarso", especialidade: "Cardiologia", data: "13/11/2025", hora: "14:00", situacao: "PENDENTE" },
  { id: "cp5", pacienteId: "p4", paciente: "Sandra Lima", especialidade: "Cardiologia", data: "06/11/2025", hora: "8:30", situacao: "REALIZADA" },
  { id: "cp6", pacienteId: "p5", paciente: "Carlos Eduardo", especialidade: "Cardiologia", data: "05/11/2025", hora: "11:00", situacao: "REALIZADA" },
  { id: "cp7", pacienteId: "p6", paciente: "Ana Beatriz", especialidade: "Cardiologia", data: "03/11/2025", hora: "9:30", situacao: "REALIZADA" },
];

export interface Anamnese {
  alergias: string;
  medicamentos: string;
  doencas: string;
  cirurgias: string;
  habitos: string;
  observacoes: string;
  fumante: boolean;
  diabetes: boolean;
  hipertensao: boolean;
  gestante: boolean;
}

export interface Evolucao {
  id: string;
  data: string;
  descricao: string;
  profissional: string;
}

export interface DocumentoProntuario {
  id: string;
  nome: string;
  tipo: string;
  data: string;
}

export interface AtendimentoHistorico {
  id: string;
  data: string;
  especialidade: string;
  profissional: string;
  descricao: string;
}

export interface Prontuario {
  pacienteId: string;
  nome: string;
  cpf: string;
  dataNascimento: string;
  telefone: string;
  email: string;
  convenio: string;
  cartaoSus: string;
  tipoSanguineo: string;
  anamnese: Anamnese;
  evolucoes: Evolucao[];
  documentos: DocumentoProntuario[];
  historico: AtendimentoHistorico[];
}

const anamneseVazia: Anamnese = {
  alergias: "",
  medicamentos: "",
  doencas: "",
  cirurgias: "",
  habitos: "",
  observacoes: "",
  fumante: false,
  diabetes: false,
  hipertensao: false,
  gestante: false,
};

export const prontuariosIniciais: Prontuario[] = [
  {
    pacienteId: "p1",
    nome: "Paulo de Tarso",
    cpf: "999.888.777-66",
    dataNascimento: "29/01/2000",
    telefone: "(85) 98888-7766",
    email: "paulodetarso@gmail.com",
    convenio: "SUS",
    cartaoSus: "708 0042 1188 3321",
    tipoSanguineo: "O+",
    anamnese: {
      ...anamneseVazia,
      alergias: "Dipirona",
      medicamentos: "Losartana 50mg — 1x ao dia",
      doencas: "Hipertensão arterial leve",
      habitos: "Sedentarismo; consumo eventual de álcool",
      observacoes: "Paciente relata dores torácicas esporádicas ao esforço.",
      hipertensao: true,
    },
    evolucoes: [
      { id: "ev1", data: "06/11/2025", descricao: "Consulta de acompanhamento. PA 130/85 mmHg, FC 78 bpm. Mantida medicação atual.", profissional: "Dra. Helena Vasconcelos" },
      { id: "ev2", data: "05/10/2025", descricao: "Queixa de cansaço aos esforços. Solicitado eletrocardiograma e exames laboratoriais.", profissional: "Dra. Helena Vasconcelos" },
    ],
    documentos: [
      { id: "d1", nome: "Eletrocardiograma", tipo: "Exame", data: "10/10/2025" },
      { id: "d2", nome: "Hemograma completo", tipo: "Laboratório", data: "15/10/2025" },
      { id: "d3", nome: "Receita — Losartana", tipo: "Receituário", data: "06/11/2025" },
    ],
    historico: [
      { id: "h1", data: "06/11/2025", especialidade: "Cardiologia", profissional: "Dra. Helena Vasconcelos", descricao: "Retorno — controle pressórico" },
      { id: "h2", data: "05/10/2025", especialidade: "Cardiologia", profissional: "Dra. Helena Vasconcelos", descricao: "Primeira consulta" },
    ],
  },
  {
    pacienteId: "p2",
    nome: "Mariana Costa",
    cpf: "123.456.789-00",
    dataNascimento: "12/05/1988",
    telefone: "(21) 99123-4567",
    email: "mariana.costa@email.com",
    convenio: "Plano de Saúde",
    cartaoSus: "704 1120 5533 0091",
    tipoSanguineo: "A+",
    anamnese: {
      ...anamneseVazia,
      alergias: "Nenhuma conhecida",
      medicamentos: "Ácido fólico",
      habitos: "Atividade física 3x por semana",
      gestante: true,
      observacoes: "Gestação de 22 semanas. Acompanhamento cardiológico preventivo.",
    },
    evolucoes: [
      { id: "ev3", data: "24/11/2025", descricao: "Avaliação cardiológica pré-natal. Ausculta normal, sem sopros.", profissional: "Dra. Helena Vasconcelos" },
    ],
    documentos: [{ id: "d4", nome: "Ecocardiograma", tipo: "Exame", data: "20/11/2025" }],
    historico: [
      { id: "h3", data: "24/11/2025", especialidade: "Cardiologia", profissional: "Dra. Helena Vasconcelos", descricao: "Avaliação pré-natal" },
    ],
  },
  {
    pacienteId: "p3",
    nome: "Roberto Almeida",
    cpf: "321.654.987-11",
    dataNascimento: "03/09/1965",
    telefone: "(21) 98777-2211",
    email: "roberto.almeida@email.com",
    convenio: "SUS",
    cartaoSus: "700 3391 8842 0017",
    tipoSanguineo: "B-",
    anamnese: {
      ...anamneseVazia,
      alergias: "Penicilina",
      medicamentos: "Metformina 850mg; AAS 100mg",
      doencas: "Diabetes tipo 2; hipertensão",
      cirurgias: "Colecistectomia (2011)",
      habitos: "Ex-fumante há 5 anos",
      diabetes: true,
      hipertensao: true,
    },
    evolucoes: [
      { id: "ev4", data: "18/11/2025", descricao: "Paciente com PA 150/95 mmHg. Ajustada dose de anti-hipertensivo.", profissional: "Dra. Helena Vasconcelos" },
    ],
    documentos: [{ id: "d5", nome: "Perfil lipídico", tipo: "Laboratório", data: "12/11/2025" }],
    historico: [
      { id: "h4", data: "18/11/2025", especialidade: "Cardiologia", profissional: "Dra. Helena Vasconcelos", descricao: "Consulta de rotina" },
    ],
  },
  {
    pacienteId: "p4",
    nome: "Sandra Lima",
    cpf: "456.789.123-22",
    dataNascimento: "27/02/1979",
    telefone: "(21) 98555-3322",
    email: "sandra.lima@email.com",
    convenio: "Particular",
    cartaoSus: "705 8812 4471 0088",
    tipoSanguineo: "AB+",
    anamnese: { ...anamneseVazia, alergias: "Nenhuma", observacoes: "Check-up anual sem alterações." },
    evolucoes: [
      { id: "ev5", data: "06/11/2025", descricao: "Check-up cardiológico. Exames dentro da normalidade.", profissional: "Dra. Helena Vasconcelos" },
    ],
    documentos: [],
    historico: [
      { id: "h5", data: "06/11/2025", especialidade: "Cardiologia", profissional: "Dra. Helena Vasconcelos", descricao: "Check-up" },
    ],
  },
  {
    pacienteId: "p5",
    nome: "Carlos Eduardo",
    cpf: "789.123.456-33",
    dataNascimento: "15/07/1992",
    telefone: "(21) 98444-1199",
    email: "carlos.eduardo@email.com",
    convenio: "Plano de Saúde",
    cartaoSus: "702 5567 3390 0044",
    tipoSanguineo: "O-",
    anamnese: { ...anamneseVazia, habitos: "Tabagismo (10 cigarros/dia)", fumante: true, observacoes: "Orientado sobre cessação do tabagismo." },
    evolucoes: [
      { id: "ev6", data: "05/11/2025", descricao: "Palpitações ocasionais. Solicitado Holter 24h.", profissional: "Dra. Helena Vasconcelos" },
    ],
    documentos: [{ id: "d6", nome: "Holter 24h", tipo: "Exame", data: "08/11/2025" }],
    historico: [
      { id: "h6", data: "05/11/2025", especialidade: "Cardiologia", profissional: "Dra. Helena Vasconcelos", descricao: "Consulta — palpitações" },
    ],
  },
  {
    pacienteId: "p6",
    nome: "Ana Beatriz",
    cpf: "654.321.987-44",
    dataNascimento: "08/12/1996",
    telefone: "(21) 98333-7766",
    email: "ana.beatriz@email.com",
    convenio: "SUS",
    cartaoSus: "703 1198 6620 0055",
    tipoSanguineo: "A-",
    anamnese: { ...anamneseVazia, alergias: "Frutos do mar", observacoes: "Sem queixas cardiológicas." },
    evolucoes: [
      { id: "ev7", data: "03/11/2025", descricao: "Consulta de rotina. Sem alterações ao exame físico.", profissional: "Dra. Helena Vasconcelos" },
    ],
    documentos: [],
    historico: [
      { id: "h7", data: "03/11/2025", especialidade: "Cardiologia", profissional: "Dra. Helena Vasconcelos", descricao: "Consulta de rotina" },
    ],
  },
];
