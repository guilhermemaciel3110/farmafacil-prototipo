import React, { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Users,
  Package,
  Barcode,
  LayoutDashboard,
  Smartphone,
  Store,
  Type,
  Bell,
  ChevronRight,
} from "lucide-react";

type TelaId = "busca" | "fila" | "balcao" | "gestao";
type StatusEstoque = "VERDE" | "AMARELO" | "VERMELHO";

interface ItemEstoque {
  id: string;
  unidade: string;
  bairroPovoado: string;
  medicamento: string;
  principioAtivo: string;
  categoria: string;
  quantidade: number;
  minimoSeguranca: number;
  previsaoReposicao?: string;
}

interface ReservaItem {
  codigo: string;
  cidadao: string;
  medicamento: string;
  unidade: string;
  validade: string;
  prazoTexto: string;
  status: "Pendente" | "Separado p/ Retirada" | "Retirada Concluída";
}

interface SenhaRegistro {
  numero: string;
  tipo: "Preferencial" | "Convencional";
  horario: string;
  cidadao?: string;
}

interface LoteVencimento {
  id: string;
  medicamento: string;
  lote: string;
  validade: string;
  quantidade: number;
  diasRestantes: number;
  priorizado: boolean;
  statusCompra: string;
}

const ESTOQUE_INICIAL: ItemEstoque[] = [
  {
    id: "1",
    unidade: "Farmácia Centro",
    bairroPovoado: "Centro",
    medicamento: "Paracetamol 500mg",
    principioAtivo: "Paracetamol",
    categoria: "Analgésicos e Antitérmicos",
    quantidade: 75,
    minimoSeguranca: 20,
  },
  {
    id: "2",
    unidade: "UBS Pov. Brasília",
    bairroPovoado: "Pov. Brasília",
    medicamento: "Amoxicilina 500mg",
    principioAtivo: "Amoxicilina",
    categoria: "Antibióticos",
    quantidade: 12,
    minimoSeguranca: 15,
  },
  {
    id: "3",
    unidade: "UBS Pov. Jenipapo",
    bairroPovoado: "Pov. Jenipapo",
    medicamento: "Losartana 50mg",
    principioAtivo: "Losartana Potássica",
    categoria: "Anti-hipertensivos",
    quantidade: 0,
    minimoSeguranca: 25,
    previsaoReposicao: "15/11/2026",
  },
  {
    id: "4",
    unidade: "Farmácia Básica Centro",
    bairroPovoado: "Centro",
    medicamento: "Losartana Potássica 50mg",
    principioAtivo: "Losartana Potássica",
    categoria: "Anti-hipertensivos",
    quantidade: 64,
    minimoSeguranca: 20,
  },
];

const RESERVAS_INICIAIS: ReservaItem[] = [
  {
    codigo: "R001",
    cidadao: "Maria Silva",
    medicamento: "Paracetamol 500mg",
    unidade: "Farmácia Básica Centro",
    validade: "15/10/2026",
    prazoTexto: "Até 25 de Outubro de 2026, 17:00",
    status: "Separado p/ Retirada",
  },
  {
    codigo: "R002",
    cidadao: "Maria Silva",
    medicamento: "Paracetamol 500mg",
    unidade: "Farmácia Básica Centro",
    validade: "15/10/2026",
    prazoTexto: "Até 25 de Outubro de 2026, 17:00",
    status: "Pendente",
  },
];

const LOTES_INICIAIS: LoteVencimento[] = [
  {
    id: "L1",
    medicamento: "Amoxicilina 500mg",
    lote: "00001133",
    validade: "05/08/2026",
    quantidade: 200,
    diasRestantes: 15,
    priorizado: false,
    statusCompra: "Em análise",
  },
  {
    id: "L2",
    medicamento: "Losartana Potássica 50mg",
    lote: "00002139",
    validade: "18/09/2026",
    quantidade: 150,
    diasRestantes: 15,
    priorizado: false,
    statusCompra: "Aprovada",
  },
  {
    id: "L3",
    medicamento: "Paracetamol 500mg",
    lote: "00002133",
    validade: "09/09/2026",
    quantidade: 150,
    diasRestantes: 15,
    priorizado: false,
    statusCompra: "Em compra",
  },
  {
    id: "L4",
    medicamento: "Dipirona Monoidratada",
    lote: "00002188",
    validade: "04/09/2026",
    quantidade: 25,
    diasRestantes: 15,
    priorizado: true,
    statusCompra: "Recebida",
  },
];

const DADOS_MENSAL: Record<
  string,
  {
    dispensados: number;
    variacao: string;
    demandaReprimida: number;
    alertasCriticos: number;
    serie: { mes: string; consumo: number; demanda: number }[];
  }
> = {
  "Últimos 30 dias": {
    dispensados: 12450,
    variacao: "+8% vs. mês anterior",
    demandaReprimida: 1320,
    alertasCriticos: 25,
    serie: [
      { mes: "Junho", consumo: 74, demanda: 48 },
      { mes: "Julho", consumo: 84, demanda: 51 },
      { mes: "Agosto", consumo: 72, demanda: 36 },
      { mes: "Setembro", consumo: 91, demanda: 37 },
      { mes: "Outubro", consumo: 85, demanda: 52 },
    ],
  },
  "Últimos 90 dias": {
    dispensados: 35820,
    variacao: "+12% vs. trimestre anterior",
    demandaReprimida: 3690,
    alertasCriticos: 19,
    serie: [
      { mes: "Junho", consumo: 68, demanda: 54 },
      { mes: "Julho", consumo: 79, demanda: 58 },
      { mes: "Agosto", consumo: 81, demanda: 44 },
      { mes: "Setembro", consumo: 88, demanda: 42 },
      { mes: "Outubro", consumo: 92, demanda: 49 },
    ],
  },
};

function getStatusEstoque(item: ItemEstoque): StatusEstoque {
  if (item.quantidade <= 0) return "VERMELHO";
  if (item.quantidade <= item.minimoSeguranca) return "AMARELO";
  return "VERDE";
}

const ESTILOS_PROTOTIPO = `
  .ff-root { min-height: 100vh; background: #f1f5f9; color: #0f172a; font-size: 15px; text-align: left; }
  .ff-root.ff-grande { font-size: 18px; }
  .ff-header { position: sticky; top: 0; z-index: 30; background: #ffffff; border-bottom: 1px solid #cbd5e1; padding: 10px 16px; }
  .ff-header-inner { max-width: 1152px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
  .ff-brand-wrap { display: flex; align-items: center; gap: 8px; }
  .ff-badge { background: #047857; color: #ffffff; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; }
  .ff-sub { font-size: 12px; color: #475569; }
  .ff-nav { display: flex; flex-wrap: wrap; gap: 6px; }
  .ff-nav-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 8px; border: none; font-size: 12px; font-weight: 600; cursor: pointer; background: #f1f5f9; color: #334155; }
  .ff-nav-btn:hover { background: #e2e8f0; }
  .ff-nav-btn.ativo-verde { background: #047857; color: #ffffff; }
  .ff-nav-btn.ativo-azul { background: #075985; color: #ffffff; }
  .ff-nav-btn.ativo-indigo { background: #3730a3; color: #ffffff; }
  .ff-feedback-wrap { max-width: 1152px; margin: 12px auto 0; padding: 0 16px; }
  .ff-feedback { display: flex; align-items: center; justify-content: space-between; background: #ecfdf5; border: 1px solid #6ee7b7; color: #064e3b; padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 500; }
  .ff-link-btn { background: none; border: none; color: inherit; text-decoration: underline; cursor: pointer; font-size: 12px; }
  .ff-mobile-main { max-width: 448px; margin: 0 auto; padding: 20px 16px 40px; }
  .ff-phone-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 24px; padding: 16px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); }
  .ff-phone-top { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; margin-bottom: 12px; }
  .ff-plus { width: 28px; height: 28px; border-radius: 8px; background: #e0f2fe; color: #0369a1; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
  .ff-h1-mobile { margin: 0 0 12px; font-size: 20px; font-weight: 800; color: #0f172a; }
  .ff-search-box { position: relative; margin-bottom: 12px; }
  .ff-search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; color: #94a3b8; }
  .ff-input { width: 100%; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 10px; padding: 9px 12px 9px 34px; font-size: 13px; color: #0f172a; background: #ffffff; }
  .ff-filters-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
  .ff-select { width: 100%; box-sizing: border-box; border: 1px solid #cbd5e1; border-radius: 10px; background: #f8fafc; padding: 8px 10px; font-size: 12px; font-weight: 500; color: #334155; }
  .ff-stack { display: flex; flex-direction: column; gap: 12px; }
  .ff-item-card { border: 1px solid #e2e8f0; border-radius: 16px; background: #f8fafc; padding: 14px; }
  .ff-item-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .ff-item-unit { font-size: 12px; color: #64748b; margin: 0; }
  .ff-item-title { margin: 2px 0; font-weight: 700; color: #0f172a; }
  .ff-item-sub { margin: 0; font-size: 12px; color: #64748b; }
  .ff-dot { width: 14px; height: 14px; border-radius: 999px; flex-shrink: 0; margin-top: 4px; }
  .ff-dot-verde { background: #059669; }
  .ff-dot-amarelo { background: #f59e0b; }
  .ff-dot-vermelho { background: #e11d48; }
  .ff-item-foot { margin-top: 10px; padding-top: 8px; border-top: 1px solid #e2e8f0; font-size: 12px; font-weight: 700; }
  .ff-text-verde { color: #047857; }
  .ff-text-amarelo { color: #b45309; }
  .ff-text-vermelho { color: #be123c; }
  .ff-previsao { margin: 4px 0 0; font-size: 12px; font-weight: 600; color: #be123c; }
  .ff-alt-box { margin-top: 8px; padding: 8px; border-radius: 8px; background: #ffffff; border: 1px solid #e2e8f0; font-size: 12px; color: #334155; }
  .ff-bottom-nav { margin-top: 18px; padding-top: 8px; border-top: 1px solid #e2e8f0; display: grid; grid-template-columns: repeat(4, 1fr); text-align: center; gap: 4px; }
  .ff-bottom-btn { background: none; border: none; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px; font-size: 11px; font-weight: 600; color: #475569; }
  .ff-bottom-btn.ativo { color: #047857; }
  .ff-banner-verde { background: #047857; color: #ffffff; border-radius: 12px; padding: 10px 12px; font-size: 14px; font-weight: 700; margin-bottom: 12px; }
  .ff-sec-title { margin: 0 0 8px; font-size: 13px; font-weight: 700; color: #1e293b; }
  .ff-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
  .ff-senha-box { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 12px; padding: 12px; text-align: center; }
  .ff-senha-label { margin: 0; font-size: 11px; color: #64748b; }
  .ff-senha-num { margin: 4px 0; font-size: 22px; font-weight: 900; color: #082f49; }
  .ff-senha-sub { margin: 0; font-size: 11px; color: #475569; display: flex; align-items: center; justify-content: center; gap: 4px; }
  .ff-btn-fila { padding: 8px; border-radius: 8px; border: none; font-size: 12px; font-weight: 700; cursor: pointer; background: #e2e8f0; color: #334155; }
  .ff-btn-fila.ativa { background: #065f46; color: #ffffff; }
  .ff-reserva-card { border: 2px solid #059669; background: #f0fdf4; border-radius: 16px; padding: 14px; margin-bottom: 14px; }
  .ff-reserva-tag { margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #065f46; }
  .ff-reserva-med { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px 10px; margin-bottom: 8px; }
  .ff-reserva-med span { display: block; font-size: 10px; font-weight: 700; color: #94a3b8; }
  .ff-reserva-med strong { font-size: 13px; color: #1e293b; }
  .ff-reserva-line { display: flex; align-items: center; gap: 6px; margin: 6px 0; font-size: 12px; font-weight: 600; color: #334155; }
  .ff-btn-verde-full { width: 100%; margin-top: 10px; padding: 8px; border-radius: 8px; border: none; background: #047857; color: #ffffff; font-size: 12px; font-weight: 700; cursor: pointer; }
  .ff-detalhes-box { margin-top: 10px; padding: 10px; border-radius: 8px; border: 1px solid #a7f3d0; background: #ffffff; font-size: 12px; color: #334155; }
  .ff-detalhes-box p { margin: 0 0 4px; }
  .ff-acess-row { display: flex; align-items: center; justify-content: space-between; border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 12px; padding: 10px 12px; margin-bottom: 12px; }
  .ff-acess-label { font-size: 12px; font-weight: 700; color: #1e293b; }
  .ff-switch { width: 44px; height: 24px; border-radius: 999px; border: none; padding: 2px; cursor: pointer; background: #cbd5e1; position: relative; }
  .ff-switch.ligado { background: #059669; }
  .ff-switch-knob { display: block; width: 20px; height: 20px; border-radius: 999px; background: #ffffff; transition: transform 0.2s; transform: translateX(0); }
  .ff-switch.ligado .ff-switch-knob { transform: translateX(20px); }
  .ff-desktop-main { max-width: 1120px; margin: 0 auto; padding: 20px 16px 40px; }
  .ff-panel-box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 16px; padding: 16px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); }
  .ff-panel-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 16px; }
  .ff-rx { background: #047857; color: #ffffff; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 700; }
  .ff-balcao-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 16px; }
  .ff-white-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; }
  .ff-chamando-box { border: 1px solid #fde68a; background: #fffbeb; border-radius: 12px; padding: 12px; text-align: center; margin-bottom: 12px; }
  .ff-chamando-num { margin: 4px 0; font-size: 36px; font-weight: 900; color: #020617; }
  .ff-btn-p { padding: 10px; border-radius: 10px; border: none; background: #075985; color: #ffffff; font-size: 12px; font-weight: 700; cursor: pointer; }
  .ff-btn-c { padding: 10px; border-radius: 10px; border: none; background: #047857; color: #ffffff; font-size: 12px; font-weight: 700; cursor: pointer; }
  .ff-ultimas-box { margin-top: 12px; border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 12px; padding: 12px; }
  .ff-ultimas-list { list-style: none; padding: 0; margin: 8px 0 0; display: flex; flex-direction: column; gap: 6px; }
  .ff-ultimas-item { display: flex; justify-content: space-between; background: #ffffff; border: 1px solid #f1f5f9; border-radius: 6px; padding: 6px 10px; font-size: 12px; }
  .ff-table-wrap { overflow-x: auto; }
  .ff-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .ff-table th, .ff-table td { padding: 8px 6px; border-bottom: 1px solid #f1f5f9; text-align: left; }
  .ff-table th { border-bottom: 1px solid #e2e8f0; color: #475569; font-weight: 700; }
  .ff-btn-sm-verde { background: #059669; color: #ffffff; border: none; border-radius: 4px; padding: 4px 8px; font-size: 11px; font-weight: 700; cursor: pointer; margin-right: 4px; }
  .ff-btn-sm-vermelho { background: #e11d48; color: #ffffff; border: none; border-radius: 4px; padding: 4px 8px; font-size: 11px; font-weight: 700; cursor: pointer; }
  .ff-baixa-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-top: 14px; }
  .ff-btn-azul { width: 100%; padding: 8px; border-radius: 8px; border: none; background: #075985; color: #ffffff; font-size: 12px; font-weight: 700; cursor: pointer; }
  .ff-btn-baixa-grande { width: 100%; margin-top: 8px; padding: 14px 10px; border-radius: 10px; border: none; background: #075985; color: #ffffff; font-size: 12px; font-weight: 800; cursor: pointer; }
  .ff-gestao-shell { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); }
  .ff-gestao-bar { background: #082f49; color: #ffffff; padding: 8px 16px; display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
  .ff-alert-pill { background: #e11d48; color: #ffffff; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; gap: 4px; }
  .ff-gestao-body { display: flex; flex-wrap: wrap; }
  .ff-gestao-main { flex: 1 1 680px; padding: 16px; display: flex; flex-direction: column; gap: 16px; }
  .ff-gestao-aside { flex: 0 0 180px; background: #f0f9ff; border-left: 1px solid #e2e8f0; padding: 10px; }
  .ff-menu-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 4px; }
  .ff-menu-btn { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; border-radius: 8px; border: none; background: none; font-size: 12px; font-weight: 700; color: #082f49; cursor: pointer; }
  .ff-menu-btn.ativo { background: #0c4a6e; color: #ffffff; }
  .ff-gestao-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
  .ff-kpi-num { margin: 4px 0; font-size: 24px; font-weight: 900; color: #0f172a; }
  .ff-chart-bars { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; align-items: end; height: 150px; border-bottom: 1px solid #e2e8f0; padding-top: 12px; }
  .ff-chart-col { display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
  .ff-bars-pair { display: flex; align-items: flex-end; justify-content: center; gap: 4px; height: 116px; width: 100%; }
  .ff-bar-consumo { width: 14px; background: #059669; border-radius: 4px 4px 0 0; }
  .ff-bar-demanda { width: 14px; background: #94a3b8; border-radius: 4px 4px 0 0; }
  .ff-bar-label { margin-top: 6px; font-size: 11px; font-weight: 600; color: #475569; }
  .ff-dias-badge { background: #fef3c7; color: #92400e; padding: 2px 6px; border-radius: 4px; font-weight: 700; }
  .ff-btn-prio { border: none; border-radius: 4px; padding: 4px 8px; font-size: 11px; font-weight: 700; cursor: pointer; background: #e2e8f0; color: #1e293b; }
  .ff-btn-prio.ativo { background: #047857; color: #ffffff; }
`;

export function App() {
  const [telaAtual, setTelaAtual] = useState<TelaId>("busca");
  const [textoGrande, setTextoGrande] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [estoque, setEstoque] = useState<ItemEstoque[]>(ESTOQUE_INICIAL);
  const [reservas, setReservas] = useState<ReservaItem[]>(RESERVAS_INICIAIS);
  const [lotes, setLotes] = useState<LoteVencimento[]>(LOTES_INICIAIS);

  const [buscaTexto, setBuscaTexto] = useState("");
  const [filtroLocal, setFiltroLocal] = useState("TODAS");
  const [filtroCategoria, setFiltroCategoria] = useState("TODAS");

  const [tipoFilaVisualizada, setTipoFilaVisualizada] = useState<
    "Convencional" | "Preferencial"
  >("Convencional");
  const [senhaChamando, setSenhaChamando] = useState("# C-125");
  const [filaChamandoTipo, setFilaChamandoTipo] = useState<
    "Convencional" | "Preferencial"
  >("Convencional");
  const [contadorConvencional, setContadorConvencional] = useState(126);
  const [contadorPreferencial, setContadorPreferencial] = useState(2);
  const [ultimasSenhas, setUltimasSenhas] = useState<SenhaRegistro[]>([
    { numero: "# C-123", tipo: "Convencional", horario: "há 10 min", cidadao: "João Santos" },
    { numero: "# P-001", tipo: "Preferencial", horario: "há 18 min", cidadao: "Dona Nair" },
  ]);
  const [detalhesReservaAberto, setDetalhesReservaAberto] = useState(false);

  const [codigoBarras, setCodigoBarras] = useState("");

  const [periodoGestao, setPeriodoGestao] = useState("Últimos 30 dias");
  const [unidadeGestao, setUnidadeGestao] = useState("Lagarto/SE - UBS/Farmácia Básica");
  const [menuLateralGestao, setMenuLateralGestao] = useState("Painel Geral");

  const notificar = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const bairros = useMemo(
    () => ["TODAS", ...Array.from(new Set(estoque.map((e) => e.bairroPovoado)))],
    [estoque]
  );

  const categorias = useMemo(
    () => ["TODAS", ...Array.from(new Set(estoque.map((e) => e.categoria)))],
    [estoque]
  );

  const resultadosBusca = useMemo(() => {
    const termo = buscaTexto.trim().toLowerCase();
    return estoque.filter((item) => {
      const bateTexto =
        !termo ||
        item.medicamento.toLowerCase().includes(termo) ||
        item.principioAtivo.toLowerCase().includes(termo) ||
        item.unidade.toLowerCase().includes(termo);
      const bateLocal = filtroLocal === "TODAS" || item.bairroPovoado === filtroLocal;
      const bateCat = filtroCategoria === "TODAS" || item.categoria === filtroCategoria;
      return bateTexto && bateLocal && bateCat;
    });
  }, [estoque, buscaTexto, filtroLocal, filtroCategoria]);

  const chamarProximaSenha = (tipo: "Preferencial" | "Convencional") => {
    const anterior: SenhaRegistro = {
      numero: senhaChamando,
      tipo: filaChamandoTipo,
      horario: "agora",
      cidadao: "Atendimento concluído",
    };

    const novaSenha =
      tipo === "Preferencial"
        ? `# P-${String(contadorPreferencial).padStart(3, "0")}`
        : `# C-${contadorConvencional}`;

    if (tipo === "Preferencial") {
      setContadorPreferencial((n) => n + 1);
    } else {
      setContadorConvencional((n) => n + 1);
    }

    setUltimasSenhas((prev) => [anterior, ...prev.slice(0, 4)]);
    setSenhaChamando(novaSenha);
    setFilaChamandoTipo(tipo);
    setTipoFilaVisualizada(tipo);
    notificar(`Senha ${novaSenha} (${tipo}) chamada no balcão.`);
  };

  const alterarStatusReserva = (codigo: string, novoStatus: ReservaItem["status"]) => {
    setReservas((prev) =>
      prev.map((r) => (r.codigo === codigo ? { ...r, status: novoStatus } : r))
    );
    notificar(`Reserva ${codigo} atualizada para "${novoStatus}".`);
  };

  const executarBaixaRapida = (e: React.FormEvent) => {
    e.preventDefault();
    const codigoLimpo = codigoBarras.trim();
    if (!codigoLimpo) {
      notificar("Informe o código de barras da caixa ou da receita para processar.");
      return;
    }

    setEstoque((prev) => {
      const idx = prev.findIndex((item) => item.quantidade > 0);
      if (idx === -1) {
        notificar("Sem saldo disponível para realizar baixa rápida.");
        return prev;
      }
      const atualizado = [...prev];
      const alvo = atualizado[idx];
      atualizado[idx] = { ...alvo, quantidade: alvo.quantidade - 1 };
      notificar(
        `Baixa rápida processada (${codigoLimpo}): -1 un. de ${alvo.medicamento} em ${alvo.unidade}.`
      );
      return atualizado;
    });
    setCodigoBarras("");
  };

  const alternarPrioridadeLote = (id: string) => {
    setLotes((prev) =>
      prev.map((l) => (l.id === id ? { ...l, priorizado: !l.priorizado } : l))
    );
    notificar("Priorização de dispensação do lote atualizada.");
  };

  const dadosIndicadores = DADOS_MENSAL[periodoGestao] || DADOS_MENSAL["Últimos 30 dias"];
  const reservaPrincipal = reservas[0];

  return (
    <div className={`ff-root ${textoGrande ? "ff-grande" : ""}`}>
      <style>{ESTILOS_PROTOTIPO}</style>

      <header className="ff-header">
        <div className="ff-header-inner">
          <div className="ff-brand-wrap">
            <span className="ff-badge">FarmaFácil Municipal</span>
            <span className="ff-sub">Protótipo Funcional (Dados Simulados)</span>
          </div>

          <nav className="ff-nav" aria-label="Telas do protótipo">
            <button
              type="button"
              onClick={() => setTelaAtual("busca")}
              className={`ff-nav-btn ${telaAtual === "busca" ? "ativo-verde" : ""}`}
            >
              <Smartphone size={14} />
              Tela 01: Busca
            </button>
            <button
              type="button"
              onClick={() => setTelaAtual("fila")}
              className={`ff-nav-btn ${telaAtual === "fila" ? "ativo-verde" : ""}`}
            >
              <Clock size={14} />
              Tela 02: Fila/Reserva
            </button>
            <button
              type="button"
              onClick={() => setTelaAtual("balcao")}
              className={`ff-nav-btn ${telaAtual === "balcao" ? "ativo-azul" : ""}`}
            >
              <Store size={14} />
              Tela 03: Balcão
            </button>
            <button
              type="button"
              onClick={() => setTelaAtual("gestao")}
              className={`ff-nav-btn ${telaAtual === "gestao" ? "ativo-indigo" : ""}`}
            >
              <LayoutDashboard size={14} />
              Tela 04: Gestão
            </button>
          </nav>
        </div>
      </header>

      {feedback && (
        <div className="ff-feedback-wrap">
          <div className="ff-feedback">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="ff-link-btn"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {telaAtual === "busca" && (
        <main className="ff-mobile-main">
          <div className="ff-phone-card">
            <div className="ff-phone-top">
              <div className="ff-brand-wrap">
                <span className="ff-plus">+</span>
                <strong>FarmaFácil Municipal</strong>
              </div>
              <button
                type="button"
                onClick={() => setTextoGrande((v) => !v)}
                className="ff-nav-btn"
              >
                <Type size={14} />
                {textoGrande ? "A-" : "A+"}
              </button>
            </div>

            <h1 className="ff-h1-mobile">Busca de Medicamentos</h1>

            <div className="ff-search-box">
              <Search className="ff-search-icon" />
              <input
                type="text"
                value={buscaTexto}
                onChange={(e) => setBuscaTexto(e.target.value)}
                placeholder="Digite o nome do medicamento ou princípio ativo..."
                className="ff-input"
              />
            </div>

            <div className="ff-filters-2">
              <select
                value={filtroLocal}
                onChange={(e) => setFiltroLocal(e.target.value)}
                aria-label="Filtrar por Bairro/Povoado"
                className="ff-select"
              >
                {bairros.map((b) => (
                  <option key={b} value={b}>
                    {b === "TODAS" ? "Bairro/Povoado: Todos" : b}
                  </option>
                ))}
              </select>

              <select
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
                aria-label="Filtrar por Categoria"
                className="ff-select"
              >
                {categorias.map((c) => (
                  <option key={c} value={c}>
                    {c === "TODAS" ? "Categoria: Todas" : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="ff-stack">
              {resultadosBusca.length === 0 && (
                <div className="ff-item-card">
                  Nenhum medicamento encontrado com os filtros atuais.
                </div>
              )}

              {resultadosBusca.map((item) => {
                const status = getStatusEstoque(item);
                const alternativa =
                  status === "VERMELHO"
                    ? estoque.find(
                        (outro) =>
                          outro.id !== item.id &&
                          outro.principioAtivo === item.principioAtivo &&
                          outro.quantidade > 0
                      )
                    : undefined;

                return (
                  <div key={item.id} className="ff-item-card">
                    <div className="ff-item-head">
                      <div>
                        <p className="ff-item-unit">
                          Unidade: <strong>{item.unidade}</strong> ({item.bairroPovoado})
                        </p>
                        <p className="ff-item-title">{item.medicamento}</p>
                        <p className="ff-item-sub">
                          Princípio ativo: {item.principioAtivo}
                        </p>
                      </div>
                      <span
                        className={`ff-dot ${
                          status === "VERDE"
                            ? "ff-dot-verde"
                            : status === "AMARELO"
                            ? "ff-dot-amarelo"
                            : "ff-dot-vermelho"
                        }`}
                        title={status}
                      />
                    </div>

                    <div className="ff-item-foot">
                      {status === "VERDE" && (
                        <span className="ff-text-verde">
                          Estoque: VERDE (Em Estoque, {item.quantidade} unidades)
                        </span>
                      )}
                      {status === "AMARELO" && (
                        <span className="ff-text-amarelo">
                          Estoque: AMARELO (Baixo Estoque, {item.quantidade} unidades)
                        </span>
                      )}
                      {status === "VERMELHO" && (
                        <span className="ff-text-vermelho">
                          Estoque: VERMELHO (Indisponível, 0 unidades)
                        </span>
                      )}
                    </div>

                    {status === "VERMELHO" && item.previsaoReposicao && (
                      <p className="ff-previsao">
                        Previsão: {item.previsaoReposicao}
                      </p>
                    )}

                    {alternativa && (
                      <div className="ff-alt-box">
                        <strong>Alternativa disponível:</strong> {alternativa.medicamento} (
                        {alternativa.quantidade} un. em {alternativa.unidade})
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="ff-bottom-nav">
              <button
                type="button"
                onClick={() => setTelaAtual("fila")}
                className="ff-bottom-btn"
              >
                <Clock size={16} />
                Início
              </button>
              <button
                type="button"
                onClick={() => setTelaAtual("busca")}
                className="ff-bottom-btn ativo"
              >
                <Search size={16} />
                Busca
              </button>
              <button
                type="button"
                onClick={() => setTelaAtual("fila")}
                className="ff-bottom-btn"
              >
                <Package size={16} />
                Reservas
              </button>
              <button
                type="button"
                onClick={() => setTextoGrande((v) => !v)}
                className="ff-bottom-btn"
              >
                <Type size={16} />
                Config.
              </button>
            </div>
          </div>
        </main>
      )}

      {telaAtual === "fila" && (
        <main className="ff-mobile-main">
          <div className="ff-phone-card">
            <div className="ff-banner-verde">
              FarmaFácil Municipal: Fila e Reservas
            </div>

            <h2 className="ff-sec-title">1. Acompanhamento de Fila</h2>

            <div className="ff-grid-2">
              <div className="ff-senha-box">
                <p className="ff-senha-label">Sua Senha Atual:</p>
                <p className="ff-senha-num">
                  {tipoFilaVisualizada === "Convencional" ? "# C-125" : "# P-001"}
                </p>
                <p className="ff-senha-sub">Tipo: {tipoFilaVisualizada}</p>
              </div>

              <div className="ff-senha-box">
                <p className="ff-senha-label">Última Senha Chamada:</p>
                <p className="ff-senha-num">{senhaChamando}</p>
                <p className="ff-senha-sub">
                  <Clock size={12} />
                  {ultimasSenhas[0]?.horario || "agora"}
                </p>
              </div>
            </div>

            <div className="ff-grid-2">
              <button
                type="button"
                onClick={() => setTipoFilaVisualizada("Convencional")}
                className={`ff-btn-fila ${
                  tipoFilaVisualizada === "Convencional" ? "ativa" : ""
                }`}
              >
                Fila Convencional
              </button>
              <button
                type="button"
                onClick={() => setTipoFilaVisualizada("Preferencial")}
                className={`ff-btn-fila ${
                  tipoFilaVisualizada === "Preferencial" ? "ativa" : ""
                }`}
              >
                Fila Preferencial
              </button>
            </div>

            <h2 className="ff-sec-title">2. Status de Reserva de Medicamentos</h2>

            {reservaPrincipal && (
              <div className="ff-reserva-card">
                <p className="ff-reserva-tag">
                  Reserva Ativa ({reservaPrincipal.codigo})
                </p>

                <div className="ff-reserva-med">
                  <span>MEDICAMENTO:</span>
                  <strong>{reservaPrincipal.medicamento}</strong>
                </div>

                <p className="ff-reserva-line">
                  <CheckCircle2 size={15} />
                  <span>
                    STATUS:{" "}
                    <strong className="ff-text-verde">
                      {reservaPrincipal.status}
                    </strong>
                  </span>
                </p>

                <p className="ff-reserva-line">
                  <Clock size={15} />
                  <span>
                    PRAZO LIMITE P/ RETIRADA:{" "}
                    <strong>{reservaPrincipal.prazoTexto}</strong>
                  </span>
                </p>

                <p className="ff-reserva-line">
                  <MapPin size={15} />
                  <span>
                    UNIDADE: <strong>{reservaPrincipal.unidade}</strong>
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => setDetalhesReservaAberto((v) => !v)}
                  className="ff-btn-verde-full"
                >
                  {detalhesReservaAberto
                    ? "Ocultar Detalhes da Reserva"
                    : "Ver Detalhes da Reserva"}
                </button>

                {detalhesReservaAberto && (
                  <div className="ff-detalhes-box">
                    <p>
                      <strong>Código:</strong> {reservaPrincipal.codigo}
                    </p>
                    <p>
                      <strong>Titular:</strong> {reservaPrincipal.cidadao}
                    </p>
                    <p>
                      <strong>Orientação:</strong> Apresente documento e senha no
                      balcão até o prazo limite.
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="ff-acess-row">
              <span className="ff-acess-label">TEXTO GRANDE (ACESSIBILIDADE)</span>
              <button
                type="button"
                onClick={() => setTextoGrande((v) => !v)}
                className={`ff-switch ${textoGrande ? "ligado" : ""}`}
                aria-label="Alternar Texto Grande"
              >
                <span className="ff-switch-knob" />
              </button>
            </div>

            <div className="ff-bottom-nav">
              <button
                type="button"
                onClick={() => setTelaAtual("fila")}
                className="ff-bottom-btn ativo"
              >
                <Clock size={16} />
                Início
              </button>
              <button
                type="button"
                onClick={() => setTelaAtual("busca")}
                className="ff-bottom-btn"
              >
                <Search size={16} />
                Buscar
              </button>
              <button
                type="button"
                onClick={() => setTelaAtual("fila")}
                className="ff-bottom-btn"
              >
                <Package size={16} />
                Reservas
              </button>
              <button
                type="button"
                onClick={() => setTelaAtual("fila")}
                className="ff-bottom-btn"
              >
                <Users size={16} />
                Fila
              </button>
            </div>
          </div>
        </main>
      )}

      {telaAtual === "balcao" && (
        <main className="ff-desktop-main">
          <div className="ff-panel-box">
            <div className="ff-panel-top">
              <div className="ff-brand-wrap">
                <span className="ff-rx">RX</span>
                <strong>FarmaFácil Municipal - Balcão de Atendimento</strong>
              </div>
              <div className="ff-sub">
                25 de Outubro, 2026, 17:00 • Lagarto/SE - UBS/Farmácia Básica
              </div>
            </div>

            <div className="ff-balcao-grid">
              <section className="ff-white-card">
                <h2 className="ff-sec-title">Atendimento e Fila</h2>

                <div className="ff-chamando-box">
                  <div className="ff-sub">
                    CHAMANDO (Fila{" "}
                    {filaChamandoTipo === "Preferencial" ? "P" : "C"})
                  </div>
                  <div className="ff-chamando-num">{senhaChamando}</div>
                </div>

                <div className="ff-grid-2">
                  <button
                    type="button"
                    onClick={() => chamarProximaSenha("Preferencial")}
                    className="ff-btn-p"
                  >
                    Preferencial (P)
                  </button>
                  <button
                    type="button"
                    onClick={() => chamarProximaSenha("Convencional")}
                    className="ff-btn-c"
                  >
                    Convencional (C)
                  </button>
                </div>

                <div className="ff-ultimas-box">
                  <strong className="ff-sub">Últimas Senhas</strong>
                  <ul className="ff-ultimas-list">
                    {ultimasSenhas.map((s, idx) => (
                      <li key={`${s.numero}-${idx}`} className="ff-ultimas-item">
                        <strong>{s.numero} (Chamado)</strong>
                        <span className="ff-sub">{s.horario}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section>
                <div className="ff-white-card">
                  <h2 className="ff-sec-title">Reservas Pendentes</h2>

                  <div className="ff-table-wrap">
                    <table className="ff-table">
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Cidadão</th>
                          <th>Medicamento</th>
                          <th>Validade</th>
                          <th>Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reservas.map((r) => (
                          <tr key={r.codigo}>
                            <td>
                              <strong>{r.codigo}</strong>
                            </td>
                            <td>{r.cidadao}</td>
                            <td>{r.medicamento}</td>
                            <td>{r.validade}</td>
                            <td>
                              <button
                                type="button"
                                onClick={() =>
                                  alterarStatusReserva(
                                    r.codigo,
                                    "Separado p/ Retirada"
                                  )
                                }
                                className="ff-btn-sm-verde"
                              >
                                Separar Item
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  alterarStatusReserva(
                                    r.codigo,
                                    "Retirada Concluída"
                                  )
                                }
                                className="ff-btn-sm-vermelho"
                              >
                                {r.status === "Retirada Concluída"
                                  ? "Concluída"
                                  : "Retirada Pendente"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="ff-baixa-grid">
                  <form onSubmit={executarBaixaRapida} className="ff-white-card">
                    <h3 className="ff-sec-title">Entrada de Medicamento</h3>
                    <div className="ff-search-box">
                      <Barcode className="ff-search-icon" />
                      <input
                        type="text"
                        value={codigoBarras}
                        onChange={(e) => setCodigoBarras(e.target.value)}
                        placeholder="Ler Código de Barras / Receita"
                        className="ff-input"
                      />
                    </div>
                    <button type="submit" className="ff-btn-azul">
                      PROCESSAR
                    </button>
                  </form>

                  <div className="ff-white-card">
                    <h3 className="ff-sec-title">Ação Rápida</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setCodigoBarras("COD-78910");
                        notificar(
                          "Código COD-78910 preenchido. Clique em PROCESSAR para dar baixa."
                        );
                      }}
                      className="ff-btn-baixa-grande"
                    >
                      - BAIXA RÁPIDA DE ESTOQUE
                    </button>
                  </div>
                </div>
              </section>
            </div>

            <div
              className="ff-panel-top"
              style={{
                borderBottom: "none",
                marginTop: 14,
                marginBottom: 0,
                paddingBottom: 0,
              }}
            >
              <span className="ff-sub">
                25 de Outubro, 2026, 17:00 • Prazo Reserva: 3 dias (Regra)
              </span>
              <strong className="ff-sub">
                IFS Campus Lagarto • Engenharia de Software
              </strong>
            </div>
          </div>
        </main>
      )}

      {telaAtual === "gestao" && (
        <main className="ff-desktop-main">
          <div className="ff-gestao-shell">
            <div className="ff-gestao-bar">
              <strong>Instituto Federal de Sergipe — Campus Lagarto</strong>
              <span className="ff-alert-pill">
                <Bell size={12} /> 1
              </span>
            </div>

            <div className="ff-gestao-body">
              <div className="ff-gestao-main">
                <div
                  className="ff-panel-top"
                  style={{ paddingBottom: 8, marginBottom: 0 }}
                >
                  <h1 style={{ margin: 0, fontSize: 20 }}>
                    FarmaFácil Municipal - Dashboard de Gestão ({menuLateralGestao})
                  </h1>
                  <span className="ff-sub">{unidadeGestao}</span>
                </div>

                <div className="ff-gestao-cols">
                  <div className="ff-stack">
                    <div className="ff-white-card">
                      <h2 className="ff-sec-title">Filtros</h2>
                      <label
                        className="ff-sub"
                        style={{ display: "block", marginBottom: 8 }}
                      >
                        Período:
                        <select
                          value={periodoGestao}
                          onChange={(e) => setPeriodoGestao(e.target.value)}
                          className="ff-select"
                          style={{ marginTop: 4 }}
                        >
                          <option value="Últimos 30 dias">Últimos 30 dias</option>
                          <option value="Últimos 90 dias">Últimos 90 dias</option>
                        </select>
                      </label>
                      <label className="ff-sub" style={{ display: "block" }}>
                        Unidade:
                        <select
                          value={unidadeGestao}
                          onChange={(e) => setUnidadeGestao(e.target.value)}
                          className="ff-select"
                          style={{ marginTop: 4 }}
                        >
                          <option value="Lagarto/SE - UBS/Farmácia Básica">
                            Lagarto/SE - UBS/Farmácia Básica
                          </option>
                          <option value="Farmácia Centro">Farmácia Centro</option>
                          <option value="UBS Pov. Brasília">UBS Pov. Brasília</option>
                          <option value="UBS Pov. Jenipapo">UBS Pov. Jenipapo</option>
                        </select>
                      </label>
                    </div>

                    <div className="ff-white-card">
                      <div className="ff-sec-title">Medicamentos Dispensados</div>
                      <div className="ff-kpi-num">
                        # {dadosIndicadores.dispensados.toLocaleString("pt-BR")}
                      </div>
                      <div
                        className="ff-text-verde"
                        style={{ fontSize: 12, fontWeight: 700 }}
                      >
                        Total: {dadosIndicadores.variacao}
                      </div>
                    </div>

                    <div className="ff-white-card">
                      <div className="ff-sec-title">Demanda Reprimida</div>
                      <div className="ff-kpi-num">
                        # {dadosIndicadores.demandaReprimida.toLocaleString("pt-BR")}
                      </div>
                      <div className="ff-sub">Pedidos não atendidos</div>
                    </div>

                    <div className="ff-white-card">
                      <div className="ff-sec-title">Alertas de Estoque Crítico</div>
                      <div
                        className="ff-kpi-num"
                        style={{ display: "flex", alignItems: "center", gap: 8 }}
                      >
                        <span># {dadosIndicadores.alertasCriticos}</span>
                        <AlertTriangle size={20} color="#f59e0b" />
                      </div>
                      <div className="ff-sub">Itens com saldo mínimo</div>
                    </div>
                  </div>

                  <div className="ff-stack">
                    <div className="ff-white-card">
                      <div
                        className="ff-panel-top"
                        style={{
                          borderBottom: "none",
                          paddingBottom: 0,
                          marginBottom: 8,
                        }}
                      >
                        <h2 className="ff-sec-title" style={{ margin: 0 }}>
                          Comparativo: Consumo x Demanda por Mês
                        </h2>
                        <div className="ff-sub">
                          Consumo (Verde) • Demanda (Cinza)
                        </div>
                      </div>

                      <div className="ff-chart-bars">
                        {dadosIndicadores.serie.map((ponto) => (
                          <div key={ponto.mes} className="ff-chart-col">
                            <div className="ff-bars-pair">
                              <div
                                style={{ height: `${ponto.consumo}%` }}
                                title={`Consumo: ${ponto.consumo}`}
                                className="ff-bar-consumo"
                              />
                              <div
                                style={{ height: `${ponto.demanda}%` }}
                                title={`Demanda: ${ponto.demanda}`}
                                className="ff-bar-demanda"
                              />
                            </div>
                            <span className="ff-bar-label">{ponto.mes}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="ff-white-card">
                      <h2 className="ff-sec-title">Lotes Próximos ao Vencimento</h2>

                      <div className="ff-table-wrap">
                        <table className="ff-table">
                          <thead>
                            <tr>
                              <th>Medicamento</th>
                              <th>Nº Lote</th>
                              <th>Validade</th>
                              <th>Qtd.</th>
                              <th>Dias</th>
                              <th>Ação</th>
                              <th>Compra</th>
                            </tr>
                          </thead>
                          <tbody>
                            {lotes.map((lote) => (
                              <tr key={lote.id}>
                                <td>
                                  <strong>{lote.medicamento}</strong>
                                </td>
                                <td>{lote.lote}</td>
                                <td>{lote.validade}</td>
                                <td>{lote.quantidade}</td>
                                <td>
                                  <span className="ff-dias-badge">
                                    {lote.diasRestantes} dias
                                  </span>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    onClick={() => alternarPrioridadeLote(lote.id)}
                                    className={`ff-btn-prio ${
                                      lote.priorizado ? "ativo" : ""
                                    }`}
                                  >
                                    {lote.priorizado
                                      ? "Priorizado ✓"
                                      : "Priorizar Dispensação"}
                                  </button>
                                </td>
                                <td className="ff-sub">{lote.statusCompra}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <aside className="ff-gestao-aside">
                <ul className="ff-menu-list">
                  {[
                    "Painel Geral",
                    "Estoques",
                    "Relatórios",
                    "Compras",
                    "Configurações",
                  ].map((itemMenu) => (
                    <li key={itemMenu}>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuLateralGestao(itemMenu);
                          notificar(`Seção "${itemMenu}" selecionada no painel.`);
                        }}
                        className={`ff-menu-btn ${
                          menuLateralGestao === itemMenu ? "ativo" : ""
                        }`}
                      >
                        <span>{itemMenu}</span>
                        <ChevronRight size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

export default App;