// Dados de exemplo (mock) do Portal de Gestão — Gêmeos Saúde
// Protótipo sem banco de dados na nuvem. Estrutura pensada para multi-tenant.

export type PerfilUsuario =
  | "Administrador Geral"
  | "Administrador Municipal"
  | "Secretário de Saúde"
  | "Diretor Hospitalar"
  | "Coordenador"
  | "Médico"
  | "Enfermeiro"
  | "Dentista"
  | "Psicólogo"
  | "Nutricionista"
  | "Fisioterapeuta"
  | "Assistente Social"
  | "Farmacêutico"
  | "Recepcionista"
  | "Paciente";

export const PERFIS: PerfilUsuario[] = [
  "Administrador Geral",
  "Administrador Municipal",
  "Secretário de Saúde",
  "Diretor Hospitalar",
  "Coordenador",
  "Médico",
  "Enfermeiro",
  "Dentista",
  "Psicólogo",
  "Nutricionista",
  "Fisioterapeuta",
  "Assistente Social",
  "Farmacêutico",
  "Recepcionista",
  "Paciente",
];

export type SituacaoUsuario = "Ativo" | "Bloqueado" | "Pendente";

export interface UsuarioGestao {
  id: string;
  nome: string;
  cpf: string;
  cns: string;
  telefone: string;
  email: string;
  municipio: string;
  unidade: string;
  cargo: string;
  perfil: PerfilUsuario;
  situacao: SituacaoUsuario;
  criadoEm: string;
  ultimoAcesso: string;
}

export interface ProfissionalGestao {
  id: string;
  nome: string;
  especialidade: string;
  subespecialidade: string;
  registro: string;
  cargaHoraria: string;
  dias: string;
  municipio: string;
  unidades: string;
  situacao: SituacaoUsuario;
}

export interface PacienteGestao {
  id: string;
  nome: string;
  cpf: string;
  cns: string;
  idade: number;
  sexo: "M" | "F";
  bairro: string;
  municipio: string;
  grupoSanguineo: string;
  cronicas: string;
  situacao: SituacaoUsuario;
}

export type TipoUnidade =
  | "Hospital Público"
  | "Hospital Particular"
  | "Clínica"
  | "UBS"
  | "UPA"
  | "Laboratório"
  | "CAPS"
  | "Policlínica";

export interface UnidadeSaude {
  id: string;
  nome: string;
  tipo: TipoUnidade;
  municipio: string;
  bairro: string;
  responsavel: string;
  telefone: string;
  capacidade: number;
  profissionais: number;
  ocupacao: number; // %
  filaEspera: number;
  lat: number;
  lng: number;
}

export type StatusAtendimento = "Agendada" | "Confirmada" | "Realizada" | "Cancelada" | "Falta";

export interface AtendimentoGestao {
  id: string;
  paciente: string;
  profissional: string;
  especialidade: string;
  unidade: string;
  municipio: string;
  data: string;
  hora: string;
  status: StatusAtendimento;
}

export interface RegistroAuditoria {
  id: string;
  usuario: string;
  perfil: string;
  acao: string;
  modulo: string;
  ip: string;
  data: string;
  hora: string;
}

// ————— Indicadores gerais —————
export const indicadores = {
  pacientes: 48213,
  profissionais: 1284,
  consultasRealizadas: 156430,
  examesRealizados: 89210,
  consultasHoje: 342,
  examesHoje: 178,
  tempoMedioEspera: "18 min",
  taxaFaltas: 12.4,
  taxaOcupacao: 78.6,
  usuariosAtivos: 4920,
  usuariosBloqueados: 137,
  municipiosAtivos: 14,
};

// ————— Gráficos —————
export const consultasPorMes = [
  { mes: "Jan", consultas: 11200, exames: 6100 },
  { mes: "Fev", consultas: 10850, exames: 5900 },
  { mes: "Mar", consultas: 12980, exames: 7200 },
  { mes: "Abr", consultas: 12100, exames: 6800 },
  { mes: "Mai", consultas: 13540, exames: 7600 },
  { mes: "Jun", consultas: 12760, exames: 7100 },
  { mes: "Jul", consultas: 14210, exames: 8000 },
  { mes: "Ago", consultas: 13890, exames: 7850 },
  { mes: "Set", consultas: 14520, exames: 8210 },
  { mes: "Out", consultas: 15010, exames: 8600 },
  { mes: "Nov", consultas: 15680, exames: 8900 },
  { mes: "Dez", consultas: 14330, exames: 8050 },
];

export const especialidadesMaisProcuradas = [
  { nome: "Cardiologia", total: 18420 },
  { nome: "Ortopedia", total: 15230 },
  { nome: "Clínica Médica", total: 14110 },
  { nome: "Pediatria", total: 12890 },
  { nome: "Ginecologia", total: 11540 },
  { nome: "Dermatologia", total: 9870 },
];

export const faixaEtaria = [
  { faixa: "0-11", total: 6200 },
  { faixa: "12-17", total: 4100 },
  { faixa: "18-29", total: 9800 },
  { faixa: "30-44", total: 11200 },
  { faixa: "45-59", total: 8900 },
  { faixa: "60+", total: 8013 },
];

export const distribuicaoSexo = [
  { nome: "Feminino", valor: 26800 },
  { nome: "Masculino", valor: 21413 },
];

export const atendimentosPorMunicipio = [
  { municipio: "Rio de Janeiro", total: 68210 },
  { municipio: "Niterói", total: 21430 },
  { municipio: "Duque de Caxias", total: 18920 },
  { municipio: "Nova Iguaçu", total: 15600 },
  { municipio: "São Gonçalo", total: 13270 },
];

// ————— Tabelas —————
export const usuariosIniciais: UsuarioGestao[] = [
  { id: "u1", nome: "Helena Vasconcelos", cpf: "111.111.111-11", cns: "700 1234 5678 9012", telefone: "(21) 99777-1111", email: "helena@gemeossaude.com", municipio: "Rio de Janeiro", unidade: "Hospital Geral", cargo: "Cardiologista", perfil: "Médico", situacao: "Ativo", criadoEm: "10/01/2024", ultimoAcesso: "12/07/2026 08:14" },
  { id: "u2", nome: "Carlos Mendes", cpf: "222.222.222-22", cns: "700 2345 6789 0123", telefone: "(21) 98888-2222", email: "carlos@saude.rj.gov.br", municipio: "Rio de Janeiro", unidade: "Secretaria Municipal", cargo: "Gestor", perfil: "Administrador Municipal", situacao: "Ativo", criadoEm: "05/02/2024", ultimoAcesso: "12/07/2026 07:50" },
  { id: "u3", nome: "Paulo de Tarso", cpf: "999.888.777-66", cns: "700 3456 7890 1234", telefone: "(85) 98888-7766", email: "paulo@gmail.com", municipio: "Rio de Janeiro", unidade: "—", cargo: "—", perfil: "Paciente", situacao: "Ativo", criadoEm: "20/03/2024", ultimoAcesso: "11/07/2026 19:20" },
  { id: "u4", nome: "Roberta Lima", cpf: "333.333.333-33", cns: "700 4567 8901 2345", telefone: "(21) 97777-3333", email: "roberta@saude.rj.gov.br", municipio: "Niterói", unidade: "UBS Centro", cargo: "Enfermeira", perfil: "Enfermeiro", situacao: "Ativo", criadoEm: "15/04/2024", ultimoAcesso: "10/07/2026 14:05" },
  { id: "u5", nome: "Marcos Antônio", cpf: "444.444.444-44", cns: "700 5678 9012 3456", telefone: "(21) 96666-4444", email: "marcos@saude.rj.gov.br", municipio: "Duque de Caxias", unidade: "UPA Norte", cargo: "Recepcionista", perfil: "Recepcionista", situacao: "Bloqueado", criadoEm: "22/05/2024", ultimoAcesso: "01/06/2026 09:33" },
  { id: "u6", nome: "Fernanda Rocha", cpf: "555.555.555-55", cns: "700 6789 0123 4567", telefone: "(21) 95555-5555", email: "fernanda@saude.rj.gov.br", municipio: "Rio de Janeiro", unidade: "Policlínica Sul", cargo: "Coordenadora", perfil: "Coordenador", situacao: "Ativo", criadoEm: "30/06/2024", ultimoAcesso: "12/07/2026 06:40" },
  { id: "u7", nome: "André Diniz", cpf: "666.666.666-66", cns: "700 7890 1234 5678", telefone: "(21) 94444-6666", email: "andre@gemeossaude.com", municipio: "São Gonçalo", unidade: "Hospital São Lucas", cargo: "Cardiologista", perfil: "Médico", situacao: "Pendente", criadoEm: "02/07/2024", ultimoAcesso: "—" },
];

export const profissionaisIniciais: ProfissionalGestao[] = [
  { id: "p1", nome: "Helena Vasconcelos", especialidade: "Cardiologia", subespecialidade: "Arritmia", registro: "CRM-RJ 54321", cargaHoraria: "40h", dias: "Seg–Sex", municipio: "Rio de Janeiro", unidades: "Hospital Geral, Policlínica Sul", situacao: "Ativo" },
  { id: "p2", nome: "André Diniz", especialidade: "Cardiologia", subespecialidade: "Hemodinâmica", registro: "CRM-RJ 61234", cargaHoraria: "30h", dias: "Seg, Qua, Sex", municipio: "São Gonçalo", unidades: "Hospital São Lucas", situacao: "Pendente" },
  { id: "p3", nome: "Vinícius Lemos Prado", especialidade: "Ortopedia", subespecialidade: "Coluna", registro: "CRM-RJ 47890", cargaHoraria: "40h", dias: "Ter, Qui", municipio: "Niterói", unidades: "Hospital Santa Casa", situacao: "Ativo" },
  { id: "p4", nome: "Roberta Lima", especialidade: "Enfermagem", subespecialidade: "Atenção Básica", registro: "COREN-RJ 22110", cargaHoraria: "44h", dias: "Seg–Sex", municipio: "Niterói", unidades: "UBS Centro", situacao: "Ativo" },
  { id: "p5", nome: "Camila Souza", especialidade: "Odontologia", subespecialidade: "Endodontia", registro: "CRO-RJ 9981", cargaHoraria: "30h", dias: "Seg, Ter, Qua", municipio: "Rio de Janeiro", unidades: "Clínica Bem Estar", situacao: "Ativo" },
];

export const pacientesIniciais: PacienteGestao[] = [
  { id: "pa1", nome: "Paulo de Tarso", cpf: "999.888.777-66", cns: "700 3456 7890 1234", idade: 26, sexo: "M", bairro: "Jardim das Oliveiras", municipio: "Rio de Janeiro", grupoSanguineo: "O+", cronicas: "Hipertensão", situacao: "Ativo" },
  { id: "pa2", nome: "Mariana Costa", cpf: "123.456.789-00", cns: "700 8901 2345 6789", idade: 34, sexo: "F", bairro: "Centro", municipio: "Niterói", grupoSanguineo: "A+", cronicas: "—", situacao: "Ativo" },
  { id: "pa3", nome: "Roberto Almeida", cpf: "987.654.321-00", cns: "700 9012 3456 7890", idade: 58, sexo: "M", bairro: "Icaraí", municipio: "Niterói", grupoSanguineo: "B+", cronicas: "Diabetes, Hipertensão", situacao: "Ativo" },
  { id: "pa4", nome: "Sandra Lima", cpf: "456.789.123-00", cns: "700 0123 4567 8901", idade: 47, sexo: "F", bairro: "Meier", municipio: "Rio de Janeiro", grupoSanguineo: "AB+", cronicas: "Asma", situacao: "Bloqueado" },
  { id: "pa5", nome: "Ana Beatriz", cpf: "321.654.987-00", cns: "700 1122 3344 5566", idade: 19, sexo: "F", bairro: "Alcântara", municipio: "São Gonçalo", grupoSanguineo: "O-", cronicas: "—", situacao: "Ativo" },
];

export const unidadesIniciais: UnidadeSaude[] = [
  { id: "un1", nome: "Hospital Geral de Fortaleza", tipo: "Hospital Público", municipio: "Rio de Janeiro", bairro: "Centro", responsavel: "Dr. Ricardo Alves", telefone: "(21) 3333-1000", capacidade: 480, profissionais: 210, ocupacao: 86, filaEspera: 124, lat: -22.9068, lng: -43.1729 },
  { id: "un2", nome: "UPA Norte", tipo: "UPA", municipio: "Duque de Caxias", bairro: "Norte", responsavel: "Enf. Marcos Antônio", telefone: "(21) 3333-2000", capacidade: 120, profissionais: 48, ocupacao: 92, filaEspera: 67, lat: -22.7856, lng: -43.3117 },
  { id: "un3", nome: "UBS Centro", tipo: "UBS", municipio: "Niterói", bairro: "Centro", responsavel: "Enf. Roberta Lima", telefone: "(21) 3333-3000", capacidade: 60, profissionais: 18, ocupacao: 64, filaEspera: 12, lat: -22.8833, lng: -43.1036 },
  { id: "un4", nome: "Policlínica Sul", tipo: "Policlínica", municipio: "Rio de Janeiro", bairro: "Zona Sul", responsavel: "Dra. Fernanda Rocha", telefone: "(21) 3333-4000", capacidade: 200, profissionais: 74, ocupacao: 71, filaEspera: 33, lat: -22.9711, lng: -43.1822 },
  { id: "un5", nome: "Laboratório Central", tipo: "Laboratório", municipio: "Rio de Janeiro", bairro: "Tijuca", responsavel: "Dr. Paulo Nunes", telefone: "(21) 3333-5000", capacidade: 300, profissionais: 40, ocupacao: 58, filaEspera: 21, lat: -22.9249, lng: -43.2277 },
  { id: "un6", nome: "CAPS Esperança", tipo: "CAPS", municipio: "São Gonçalo", bairro: "Alcântara", responsavel: "Psic. Lúcia Santos", telefone: "(21) 3333-6000", capacidade: 80, profissionais: 22, ocupacao: 69, filaEspera: 15, lat: -22.8267, lng: -43.0537 },
];

export const consultasIniciais: AtendimentoGestao[] = [
  { id: "co1", paciente: "Paulo de Tarso", profissional: "Helena Vasconcelos", especialidade: "Cardiologia", unidade: "Hospital Geral", municipio: "Rio de Janeiro", data: "25/11/2025", hora: "09:00", status: "Confirmada" },
  { id: "co2", paciente: "Mariana Costa", profissional: "André Diniz", especialidade: "Cardiologia", unidade: "Hospital São Lucas", municipio: "São Gonçalo", data: "24/11/2025", hora: "10:30", status: "Agendada" },
  { id: "co3", paciente: "Roberto Almeida", profissional: "Vinícius Lemos Prado", especialidade: "Ortopedia", unidade: "Hospital Santa Casa", municipio: "Niterói", data: "18/11/2025", hora: "15:00", status: "Realizada" },
  { id: "co4", paciente: "Sandra Lima", profissional: "Helena Vasconcelos", especialidade: "Cardiologia", unidade: "Policlínica Sul", municipio: "Rio de Janeiro", data: "13/11/2025", hora: "14:00", status: "Falta" },
  { id: "co5", paciente: "Ana Beatriz", profissional: "Camila Souza", especialidade: "Odontologia", unidade: "Clínica Bem Estar", municipio: "Rio de Janeiro", data: "06/11/2025", hora: "08:30", status: "Cancelada" },
];

export const examesIniciais: AtendimentoGestao[] = [
  { id: "ex1", paciente: "Paulo de Tarso", profissional: "Lab. Central", especialidade: "Hemograma", unidade: "Laboratório Central", municipio: "Rio de Janeiro", data: "16/10/2025", hora: "07:30", status: "Realizada" },
  { id: "ex2", paciente: "Mariana Costa", profissional: "Lab. Central", especialidade: "Urina", unidade: "Laboratório Central", municipio: "Rio de Janeiro", data: "15/10/2025", hora: "08:00", status: "Realizada" },
  { id: "ex3", paciente: "Roberto Almeida", profissional: "Lab. Central", especialidade: "Glicemia", unidade: "Laboratório Central", municipio: "Rio de Janeiro", data: "20/10/2025", hora: "09:15", status: "Agendada" },
];

export const auditoriaIniciais: RegistroAuditoria[] = [
  { id: "a1", usuario: "Carlos Mendes", perfil: "Administrador Municipal", acao: "Login no sistema", modulo: "Autenticação", ip: "191.32.14.7", data: "12/07/2026", hora: "07:50" },
  { id: "a2", usuario: "Carlos Mendes", perfil: "Administrador Municipal", acao: "Bloqueou usuário Marcos Antônio", modulo: "Usuários", ip: "191.32.14.7", data: "12/07/2026", hora: "07:58" },
  { id: "a3", usuario: "Fernanda Rocha", perfil: "Coordenador", acao: "Exportou relatório de consultas", modulo: "Relatórios", ip: "201.44.9.120", data: "12/07/2026", hora: "06:44" },
  { id: "a4", usuario: "Helena Vasconcelos", perfil: "Médico", acao: "Visualizou prontuário de Paulo de Tarso", modulo: "Prontuário", ip: "177.9.201.55", data: "11/07/2026", hora: "19:22" },
  { id: "a5", usuario: "Roberta Lima", perfil: "Enfermeiro", acao: "Remarcou consulta", modulo: "Agendas", ip: "189.5.44.10", data: "10/07/2026", hora: "14:10" },
];

// ————— Estatísticas de Prontuários —————
export const prontuarioIndicadores = {
  totalProntuarios: 48213,
  prontuariosAtivos: 41870,
  registrosClinicos: 312540,
  atualizadosMes: 8940,
  digitalizados: 96.4, // %
  assinadosDigital: 88.2, // %
  compartilhados: 12340,
  pendentesRevisao: 512,
};

// Top CIDs (diagnósticos) mais registrados nos prontuários
export const cidMaisRegistrados = [
  { cid: "I10", descricao: "Hipertensão essencial", total: 14210 },
  { cid: "E11", descricao: "Diabetes mellitus tipo 2", total: 9870 },
  { cid: "J45", descricao: "Asma", total: 6120 },
  { cid: "F41", descricao: "Transtorno de ansiedade", total: 5430 },
  { cid: "M54", descricao: "Dorsalgia", total: 4980 },
  { cid: "E66", descricao: "Obesidade", total: 4210 },
];

// Distribuição de prontuários por tipo de registro clínico
export const registrosPorTipo = [
  { tipo: "Evolução clínica", total: 128400 },
  { tipo: "Prescrição", total: 74200 },
  { tipo: "Laudo de exame", total: 61300 },
  { tipo: "Encaminhamento", total: 28900 },
  { tipo: "Atestado", total: 19740 },
];

// Evolução mensal de registros de prontuário
export const registrosPorMes = [
  { mes: "Jan", registros: 22400, novos: 3100 },
  { mes: "Fev", registros: 21850, novos: 2980 },
  { mes: "Mar", registros: 25980, novos: 3620 },
  { mes: "Abr", registros: 24100, novos: 3410 },
  { mes: "Mai", registros: 26540, novos: 3880 },
  { mes: "Jun", registros: 25760, novos: 3550 },
  { mes: "Jul", registros: 28210, novos: 4020 },
  { mes: "Ago", registros: 27890, novos: 3910 },
  { mes: "Set", registros: 29520, novos: 4230 },
  { mes: "Out", registros: 30010, novos: 4410 },
  { mes: "Nov", registros: 31680, novos: 4620 },
  { mes: "Dez", registros: 28330, novos: 3990 },
];

// Doenças crônicas monitoradas (linha de cuidado)
export const doencasCronicas = [
  { nome: "Hipertensos", valor: 14210 },
  { nome: "Diabéticos", valor: 9870 },
  { nome: "Asmáticos", valor: 6120 },
  { nome: "Obesos", valor: 4210 },
  { nome: "Cardiopatas", valor: 3980 },
];

// Prontuários por município (cobertura)
export const prontuariosPorMunicipio = [
  { municipio: "Rio de Janeiro", total: 22140, digitalizados: 21800 },
  { municipio: "Niterói", total: 8920, digitalizados: 8710 },
  { municipio: "Duque de Caxias", total: 7430, digitalizados: 7010 },
  { municipio: "Nova Iguaçu", total: 5600, digitalizados: 5210 },
  { municipio: "São Gonçalo", total: 4123, digitalizados: 3980 },
];


export const situacaoCor: Record<SituacaoUsuario, string> = {
  Ativo: "bg-success/15 text-success",
  Bloqueado: "bg-destructive/15 text-destructive",
  Pendente: "bg-warning/20 text-warning-foreground",
};

export const statusCor: Record<StatusAtendimento, string> = {
  Agendada: "bg-info/15 text-info-foreground",
  Confirmada: "bg-success/15 text-success",
  Realizada: "bg-primary/15 text-primary",
  Cancelada: "bg-muted text-muted-foreground",
  Falta: "bg-destructive/15 text-destructive",
};
