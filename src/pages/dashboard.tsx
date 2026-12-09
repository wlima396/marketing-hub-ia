import { useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronDown,
  Eye,
  Image,
  Lightbulb,
  MousePointer2,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "react-router-dom";
import { useWorkspace } from "../context";
import { dateLabel, localSlot } from "../domain";
import { Badge, Empty, PageTitle } from "../ui";
import { sampleRankings, unavailableMetrics } from "./analytics-data";
const totals: Record<string, number[]> = {
  nutri: [2486, 184, 18240, 24560, 4.8, 1264, 38, 12, 16],
  barbearia: [1765, 121, 12081, 16990, 5.2, 928, 44, 23, 14],
  mercado: [3120, 210, 22450, 31980, 3.9, 1490, 51, 19, 20],
  restaurante: [820, 65, 6840, 9150, 4.2, 380, 16, 7, 8],
};
const labels = [
  "Seguidores",
  "Novos seguidores",
  "Alcance",
  "Impressões",
  "Engajamento",
  "Visitas ao perfil",
  "Leads recebidos",
  "Conversões",
  "Publicações realizadas",
  "Publicações agendadas",
  "Aguardando aprovação",
];
const icons = [
  Users,
  TrendingUp,
  Eye,
  BarChart3,
  Activity,
  MousePointer2,
  Target,
  Zap,
  Image,
  CalendarDays,
  Sparkles,
];
const deltas = [
  "8,2%",
  "12,4%",
  "15,3%",
  "6,5%",
  "0,6 p.p.",
  "9,1%",
  "18,2%",
  "8,3%",
  "6,7%",
];
const periodOptions = [7, 30, 90];
const int = new Intl.NumberFormat("pt-BR");
const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const recommendations: Record<string, string[]> = {
  nutri: [
    "Teste carrosséis educativos com uma pergunta no primeiro slide.",
    "Compare Reels às 18h e às 19h em dias prioritários.",
  ],
  barbearia: [
    "Explore Reels com dicas de manutenção da barba.",
    "Compare conteúdos sobre corte e barba antes de montar a próxima campanha.",
  ],
  mercado: [
    "Use carrosséis para organizar dicas de compras por categoria.",
    "Compare o interesse por dicas e por conteúdos de ofertas.",
  ],
  restaurante: [
    "Experimente vídeos curtos sobre pratos e bastidores.",
    "Compare conteúdos de cardápio com convites para pedidos.",
  ],
};
const metricOptions = [
  { index: 0, label: "Seguidores" },
  { index: 2, label: "Alcance" },
  { index: 4, label: "Engajamento" },
  { index: 6, label: "Leads" },
];
function metricLabel(number: number, index: number) {
  return index === 4
    ? decimal.format(number) + "%"
    : int.format(Math.round(number));
}
function series(
  value: number,
  period: number,
  index: number,
  previous = false,
) {
  return [0.64, 0.72, 0.7, 0.89, 0.85, 1].map((factor, step) => {
    const end = Date.UTC(2026, 11, 8);
    const at = end - Math.round(((5 - step) * (period - 1)) / 5) * 86400000;
    return {
      day: new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
        timeZone: "UTC",
      })
        .format(new Date(at))
        .replace(".", ""),
      value:
        index === 4
          ? Number((value * factor * (previous ? 0.9 : 1)).toFixed(1))
          : Math.round(value * factor * (previous ? 0.86 : 1)),
    };
  });
}
export function Dashboard({ analytics = false }: { analytics?: boolean }) {
  const { company, contents } = useWorkspace();
  const [period, setPeriod] = useState(30);
  const [metric, setMetric] = useState(analytics ? 2 : 0);
  const [chartMode, setChartMode] = useState("Formato");
  const base = totals[company.tenant_id];
  const amount = (base ?? (Array(9).fill(0) as number[])).map((value, index) =>
    index === 0
      ? Math.round(value * (period === 7 ? 0.98 : period === 90 ? 1.03 : 1))
      : index === 4
        ? value
        : Math.round(value * (period === 7 ? 0.28 : period === 90 ? 2.65 : 1)),
  );
  const scheduled = contents
    .filter((item) => item.status === "Agendado" && item.plannedAt)
    .sort((a, b) => a.plannedAt!.localeCompare(b.plannedAt!));
  const metrics = [
    ...amount,
    scheduled.length,
    contents.filter((item) => item.status === "Aguardando aprovação").length,
  ];
  const previous = series(amount[metric], period, metric, true);
  const ranking = sampleRankings[company.tenant_id] ?? [];
  const chart = series(amount[metric], period, metric).map((point, index) => ({
    ...point,
    previous: previous[index].value,
  }));
  const categories = (
    chartMode === "Formato"
      ? ["Carrossel", "Reels", "Stories", "Post estático"]
      : ["Instagram", "Facebook", "TikTok", "YouTube"]
  ).map((label, index) => ({
    label,
    value: Math.round(amount[2] * [0.41, 0.32, 0.17, 0.1][index]),
  }));
  const activity = contents
    .flatMap((item) =>
      item.history.map((entry) => ({
        ...entry,
        title: item.title,
        id: item.id,
      })),
    )
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 4);
  return (
    <>
      <PageTitle
        title={analytics ? "Analytics" : "Visão geral"}
        description={
          analytics
            ? "Compare o desempenho demonstrativo de " + company.name + "."
            : "Acompanhe o desempenho e o planejamento de " + company.name + "."
        }
      >
        <label className="period">
          <CalendarDays size={16} />
          <select
            aria-label="Período"
            value={period}
            onChange={(event) => setPeriod(Number(event.target.value))}
          >
            {periodOptions.map((value) => (
              <option key={value} value={value}>
                Últimos {value} dias
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
      </PageTitle>
      {!analytics && (
        <section className="overview-banner">
          <div>
            <div className="row banner-label">
              <Sparkles size={15} /> MARKETING HUB IA
            </div>
            <h2>Seu marketing, em perspectiva.</h2>
            <p>Planejar. Criar. Publicar. Analisar. Crescer.</p>
          </div>
          <Link className="button banner-button" to="/calendario">
            Ver calendário <ArrowRight size={16} />
          </Link>
          <div className="banner-art" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <span />
            <span />
            <span />
          </div>
        </section>
      )}
      <section className="metric-section">
        <div className="row spread section-heading">
          <h2>Indicadores de desempenho</h2>
          <span className="muted">Dados demonstrativos</span>
        </div>
        <div className="metric-grid">
          {metrics.map((number, index) => {
            const Icon = icons[index];
            return (
              <article className="panel metric" key={labels[index]}>
                <div className="row spread">
                  <span className="metric-icon">
                    <Icon size={18} />
                  </span>
                  {base && deltas[index] && (
                    <span className="delta">
                      {index === 3 ? (
                        <ArrowDownRight size={13} />
                      ) : (
                        <ArrowUpRight size={13} />
                      )}{" "}
                      {index === 3 ? "−" : ""}
                      {deltas[index]}
                    </span>
                  )}
                </div>
                <p>{labels[index]}</p>
                <strong>{metricLabel(number, index)}</strong>
              </article>
            );
          })}
        </div>
      </section>
      <div className="chart-grid">
        <section className="panel chart-card">
          <div className="row spread chart-heading">
            <div>
              <h2>Evolução de desempenho</h2>
              <p className="muted">
                {analytics
                  ? "Comparação com o período anterior"
                  : "Tendência no período selecionado"}
              </p>
            </div>
            <select
              aria-label="Indicador do gráfico"
              value={metric}
              onChange={(event) => setMetric(Number(event.target.value))}
            >
              {metricOptions.map((option) => (
                <option key={option.index} value={option.index}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {base ? (
            <div className="plot">
              <ResponsiveContainer
                width="100%"
                height="100%"
                initialDimension={{ width: 450, height: 240 }}
              >
                <AreaChart
                  data={chart}
                  margin={{ top: 12, right: 12, left: 0, bottom: 2 }}
                >
                  <defs>
                    <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#6bcbb0"
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="100%"
                        stopColor="#6bcbb0"
                        stopOpacity={0.03}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="#e6eeeb"
                    vertical={false}
                    strokeDasharray="4 4"
                  />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#627783", fontSize: 11 }}
                  />
                  <YAxis
                    width={48}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#627783", fontSize: 11 }}
                    tickFormatter={(value) => metricLabel(value, metric)}
                  />
                  <Tooltip
                    formatter={(value) => metricLabel(Number(value), metric)}
                  />
                  {analytics && (
                    <Area
                      name="Período anterior"
                      dataKey="previous"
                      type="monotone"
                      fill="none"
                      stroke="#677f8c"
                      strokeDasharray="5 4"
                    />
                  )}
                  <Area
                    name="Período atual"
                    dataKey="value"
                    type="monotone"
                    stroke="#329477"
                    strokeWidth={3}
                    fill="url(#area)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Empty>Sem série demonstrativa para esta empresa.</Empty>
          )}
        </section>
        <section className="panel chart-card">
          <div className="row spread chart-heading">
            <div>
              <h2>Alcance por categoria</h2>
              <p className="muted">Distribuição demonstrativa</p>
            </div>
            <select
              aria-label="Categoria do gráfico"
              value={chartMode}
              onChange={(event) => setChartMode(event.target.value)}
            >
              <option>Formato</option>
              <option>Rede social</option>
            </select>
          </div>
          {base ? (
            <div className="plot">
              <ResponsiveContainer
                width="100%"
                height="100%"
                initialDimension={{ width: 300, height: 240 }}
              >
                <BarChart
                  data={categories}
                  layout="vertical"
                  margin={{ right: 12 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={76}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#627783", fontSize: 11 }}
                  />
                  <Tooltip formatter={(value) => int.format(Number(value))} />
                  <Bar
                    name="Alcance"
                    dataKey="value"
                    fill="#329477"
                    radius={[0, 5, 5, 0]}
                    barSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Empty>Sem alcance demonstrativo.</Empty>
          )}
        </section>
      </div>
      <div className="chart-grid lower">
        <section className="panel pad">
          <div className="row spread">
            <h2>
              {analytics ? "Ranking demonstrativo" : "Próximas publicações"}
            </h2>
            <Link
              className="text-link"
              to={analytics ? "/estudio" : "/calendario"}
            >
              {analytics ? "Ver conteúdos" : "Ver calendário"}{" "}
              <ArrowRight size={15} />
            </Link>
          </div>
          {analytics ? (
            ranking.length ? (
              <ul className="item-list">
                {ranking.map((item) => (
                  <li key={item.title}>
                    <div>
                      <strong>{item.title}</strong>
                      <small>Instagram · {item.format}</small>
                    </div>
                    <Badge>
                      {int.format(
                        Math.round(
                          item.reach *
                            (period === 7 ? 0.28 : period === 90 ? 2.65 : 1),
                        ),
                      ) + " de alcance"}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Sem histórico demonstrativo para esta empresa.</Empty>
            )
          ) : scheduled.length ? (
            <ul className="item-list">
              {scheduled.slice(0, 4).map((item) => (
                <li key={item.id}>
                  <span className="date-box">
                    {localSlot(item.plannedAt!).slice(8, 10)}
                    <small>
                      {new Intl.DateTimeFormat("pt-BR", {
                        month: "short",
                        timeZone: "America/Sao_Paulo",
                      })
                        .format(new Date(item.plannedAt!))
                        .replace(".", "")}
                    </small>
                  </span>
                  <Link to={"/estudio/" + item.id}>
                    <strong>{item.title}</strong>
                    <small>
                      {item.platform} · {item.format}·{" "}
                      {dateLabel(item.plannedAt!)}
                    </small>
                  </Link>
                  <Badge>{item.status}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Sem conteúdos para exibir.</Empty>
          )}
        </section>
        <section className="panel pad">
          <h2>
            <Lightbulb size={19} /> Recomendações estratégicas
          </h2>
          {recommendations[company.tenant_id] ? (
            <ul className="recommendations">
              {recommendations[company.tenant_id].map((item, index) => (
                <li key={item}>
                  <strong>
                    {index === 0
                      ? "Planejamento editorial"
                      : "Oportunidade de crescimento"}
                  </strong>
                  <p>{item}</p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>
              Configure o perfil estratégico para registrar recomendações.
            </Empty>
          )}
        </section>
      </div>
      {analytics && (
        <section className="panel pad">
          <h2>Métricas futuras</h2>
          <p className="muted">
            A disponibilidade depende da rede e das permissões de coleta.
          </p>
          <div className="row">
            {unavailableMetrics.map((name) => (
              <Badge key={name}>{name + " · indisponível"}</Badge>
            ))}
          </div>
        </section>
      )}
      {!analytics && (
        <section className="panel pad">
          <h2>Atividades recentes</h2>
          {activity.length ? (
            <ul className="item-list">
              {activity.map((item, index) => (
                <li key={index}>
                  <Link to={"/estudio/" + item.id}>
                    <strong>{item.action}</strong>
                    <small>
                      {item.title} · {dateLabel(item.at)}
                    </small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Sem atividades registradas.</Empty>
          )}
        </section>
      )}
    </>
  );
}
