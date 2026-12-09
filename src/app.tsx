import {
  Component,
  Suspense,
  lazy,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import {
  NavLink,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import {
  Activity,
  BarChart3,
  Building2,
  CalendarDays,
  CheckSquare2,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  FlaskConical,
  Globe2,
  LayoutDashboard,
  Menu,
  Send,
  Settings2,
  Sparkles,
  Target,
  Users,
  X,
  Workflow,
} from "lucide-react";
import { useWorkspace } from "./context";
import { Badge, PageTitle, Initials } from "./ui";
import {
  Companies,
  CompanyProfile,
  SocialProfiles,
  StrategyPage,
} from "./pages/companies";
import {
  Approvals,
  Calendar,
  ContentList,
  ContentPage,
  Studio,
} from "./pages/editorial";
const Dashboard = lazy(() =>
  import("./pages/dashboard").then((module) => ({ default: module.Dashboard })),
);
const groups = [
  {
    label: "ESPAÇO DE TRABALHO",
    items: [
      { path: "/", label: "Visão geral", icon: LayoutDashboard },
      { path: "/empresas", label: "Empresas", icon: Building2 },
      { path: "/estrategia", label: "Estratégia de marketing", icon: Target },
      { path: "/estudio", label: "Estúdio criativo", icon: Sparkles },
      {
        path: "/calendario",
        label: "Calendário editorial",
        icon: CalendarDays,
      },
      { path: "/aprovacoes", label: "Aprovações", icon: CheckSquare2 },
      { path: "/publicacoes", label: "Publicações", icon: Send },
    ],
  },
  {
    label: "CRESCIMENTO",
    items: [
      { path: "/analytics", label: "Analytics", icon: BarChart3 },
      { path: "/leads", label: "Clientes e leads", icon: Users },
      { path: "/redes-sociais", label: "Redes sociais", icon: Globe2 },
      { path: "/automacoes", label: "Automações", icon: Workflow },
      { path: "/relatorios", label: "Relatórios", icon: ClipboardList },
    ],
  },
  {
    label: "ADMINISTRAÇÃO",
    items: [
      { path: "/configuracoes", label: "Configurações", icon: Settings2 },
    ],
  },
];
const future = {
  leads: {
    title: "Clientes e leads",
    description:
      "Acompanhe a origem dos contatos, interesses, histórico de atendimento e conversões.",
    items: [
      "WhatsApp Business e formulários",
      "Links rastreáveis e parâmetros UTM",
      "Agendamentos, loja virtual e pedidos",
    ],
  },
  automacoes: {
    title: "Automações",
    description:
      "Coordene processos editoriais e comerciais por meio de webhooks autenticados e do n8n.",
    items: [
      "Planejamento, geração, revisão e aprovação",
      "Fila de publicação, notificações e recuperação de falhas",
      "Coleta de métricas, relatórios e captação de leads",
    ],
  },
  relatorios: {
    title: "Relatórios",
    description: "Acompanhe resultados por empresa, campanha e período.",
    items: [
      "Relatórios de desempenho por rede",
      "Comparações e exportação",
      "Recomendações baseadas em métricas disponíveis",
    ],
  },
  configuracoes: {
    title: "Configurações",
    description:
      "Centralize as permissões e preferências do espaço de trabalho.",
    items: [
      "Usuários e perfis de acesso",
      "Autenticação com Supabase e isolamento por empresa",
      "Preferências e trilha de auditoria",
    ],
  },
};
function Future({ kind }: { kind: keyof typeof future }) {
  const { company } = useWorkspace();
  const feature = future[kind];
  return (
    <>
      <PageTitle title={feature.title} description={company.name} />
      <section className="panel pad future">
        <Activity size={28} />
        <Badge>Etapa futura</Badge>
        <h2>{feature.title}</h2>
        <p>{feature.description}</p>
        <ul>
          {feature.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
function Publications() {
  const { contents, company } = useWorkspace();
  return (
    <>
      <PageTitle
        title="Publicações"
        description={"Agendamentos demonstrativos de " + company.name + "."}
      />
      <section className="panel pad">
        <h2>Fila de agendamento</h2>
        <p className="muted">
          Envio por APIs oficiais previsto para uma etapa futura.
        </p>
        <ContentList
          items={contents.filter((item) => item.status === "Agendado")}
        />
      </section>
    </>
  );
}
class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="panel pad" role="alert">
        <h2>Não foi possível abrir esta página.</h2>
        <button className="button" onClick={() => window.location.reload()}>
          Recarregar demonstração
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function App() {
  const { company, db, select, notice, error, dismiss } = useWorkspace();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useLayoutEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  const active = groups
    .flatMap((group) => group.items)
    .find((item) =>
      item.path === "/"
        ? location.pathname === "/"
        : location.pathname.startsWith(item.path),
    );
  return (
    <div className="app-shell">
      <a className="skip" href="#principal">
        Ir para o conteúdo
      </a>
      {open && (
        <button
          className="overlay"
          aria-label="Fechar navegação"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={"sidebar " + (open ? "open" : "")}>
        <div className="brand">
          <Link to="/" onClick={() => setOpen(false)}>
            <span className="brand-icon">
              <Sparkles size={22} />
            </span>
            <span>
              Marketing Hub <em>IA</em>
            </span>
          </Link>
          <button
            className="mobile close"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Menu principal">
          {groups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map(({ path, label, icon: Icon }) => (
                <NavLink
                  key={path}
                  end={path === "/"}
                  to={path}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <CircleHelp size={17} />
          <div>
            <strong>Ambiente demonstrativo</strong>
            <small>Fundação · Etapa 001</small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="row">
            <button
              className="mobile button icon-button"
              aria-label="Abrir menu"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <span>/</span>
              <strong>{active?.label ?? "Marketing Hub IA"}</strong>
            </div>
          </div>
          <div className="row header-actions">
            <span className="demo">
              <FlaskConical size={14} /> MODO DEMONSTRAÇÃO
            </span>
            <label className="tenant-selector">
              <Initials name={company.name} color={company.color} />
              <select
                aria-label="Empresa ativa"
                value={company.tenant_id}
                onChange={(event) => select(event.target.value)}
              >
                {db.companies.map((item) => (
                  <option key={item.tenant_id} value={item.tenant_id}>
                    {item.name}
                    {item.active ? "" : " (inativa)"}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
          </div>
        </header>
        <main id="principal" tabIndex={-1}>
          <ErrorBoundary key={location.pathname}>
            <Suspense
              fallback={
                <div className="panel pad" role="status">
                  Carregando…
                </div>
              }
            >
              <Routes>
                <Route
                  path="/"
                  element={<Dashboard key={company.tenant_id} />}
                />
                <Route
                  path="/analytics"
                  element={
                    <Dashboard
                      analytics
                      key={"analytics-" + company.tenant_id}
                    />
                  }
                />
                <Route path="/empresas" element={<Companies />} />
                <Route
                  path="/empresas/nova"
                  element={<CompanyProfile create />}
                />
                <Route path="/empresas/:id" element={<CompanyProfile />} />
                <Route
                  path="/empresas/:id/editar"
                  element={<CompanyProfile edit />}
                />
                <Route
                  path="/estrategia"
                  element={<StrategyPage key={company.tenant_id} />}
                />
                <Route path="/estudio" element={<Studio />} />
                <Route
                  path="/estudio/novo"
                  element={<ContentPage create key={company.tenant_id} />}
                />
                <Route path="/estudio/:id" element={<ContentPage />} />
                <Route
                  path="/estudio/:id/editar"
                  element={<ContentPage edit />}
                />
                <Route path="/calendario" element={<Calendar />} />
                <Route path="/aprovacoes" element={<Approvals />} />
                <Route path="/publicacoes" element={<Publications />} />
                <Route path="/redes-sociais" element={<SocialProfiles />} />
                {Object.keys(future).map((key) => (
                  <Route
                    key={key}
                    path={"/" + key}
                    element={<Future kind={key as keyof typeof future} />}
                  />
                ))}
                <Route path="*" element={<Navigate replace to="/" />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        {(notice || error) && (
          <div
            className={"toast " + (error ? "error" : "")}
            role={error ? "alert" : "status"}
          >
            <span>{error || notice}</span>
            <button aria-label="Dispensar mensagem" onClick={dismiss}>
              <X size={17} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
