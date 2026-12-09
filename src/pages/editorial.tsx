import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useWorkspace } from "../context";
import { blankContent, newContent, saveContent } from "../data";
import {
  actions,
  can,
  contentFields,
  contentInput,
  dateLabel,
  editContent,
  formats,
  localSlot,
  platforms,
  slotToIso,
  statuses,
  transition,
  type Action,
  type Content,
} from "../domain";
import { Badge, Empty, Field, formValues, PageTitle, Select } from "../ui";
export function ContentList({ items }: { items: Content[] }) {
  if (!items.length) return <Empty>Nenhum conteúdo nesta visualização.</Empty>;
  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.id}>
          <Link to={"/estudio/" + item.id}>
            <strong>{item.title}</strong>
            <small>
              {item.platform} · {item.format}
              {item.plannedAt ? " · " + dateLabel(item.plannedAt) : ""}
            </small>
          </Link>
          <Badge>{item.status}</Badge>
        </li>
      ))}
    </ul>
  );
}
export function Studio() {
  const { company, contents } = useWorkspace();
  return (
    <>
      <PageTitle
        title="Estúdio criativo"
        description={"Crie e organize conteúdos de " + company.name + "."}
      >
        <Link className="button primary" to="/estudio/novo">
          <Plus size={17} /> Novo conteúdo
        </Link>
      </PageTitle>
      <section className="panel pad">
        <h2>Biblioteca de conteúdos</h2>
        <ContentList items={contents} />
      </section>
    </>
  );
}
export function ContentPage({
  create = false,
  edit = false,
}: {
  create?: boolean;
  edit?: boolean;
}) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { company, contents, update } = useWorkspace();
  const navigate = useNavigate();
  const item = contents.find((row) => row.id === id);
  const model = item ?? blankContent;
  if (!create && !item)
    return <Empty>Conteúdo indisponível para esta empresa.</Empty>;
  return (
    <>
      <Link className="back" to="/estudio">
        <ArrowLeft size={16} /> Estúdio criativo
      </Link>
      <PageTitle
        title={
          create ? "Novo conteúdo" : edit ? "Editar conteúdo" : model.title
        }
        description={company.name}
      >
        {item && !edit && (
          <Link
            className="button primary"
            to={"/estudio/" + item.id + "/editar"}
          >
            Editar conteúdo
          </Link>
        )}
      </PageTitle>
      {create || edit ? (
        <form
          key={id ?? "new"}
          className="panel form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            const data = formValues(event.currentTarget);
            let resultId = id;
            if (
              update((db) => {
                const input = contentInput.parse(data);
                const previous =
                  item && db.contents.find((row) => row.id === item.id);
                const next = previous
                  ? editContent(previous, input, new Date().toISOString())
                  : newContent(company.tenant_id, input);
                resultId = next.id;
                return saveContent(db, company.tenant_id, next);
              }, "Conteúdo salvo.")
            )
              navigate("/estudio/" + resultId);
          }}
        >
          <Select
            label="Plataforma"
            name="platform"
            value={model.platform}
            options={platforms}
          />
          <Select
            label="Formato"
            name="format"
            value={model.format}
            options={formats}
          />
          {Object.entries(contentFields).map(([key, label]) => (
            <Field
              key={key}
              name={key}
              label={label}
              value={model[key as keyof typeof contentFields]}
              required={key === "title"}
              area={!["title", "theme", "hashtags"].includes(key)}
            />
          ))}
          <div className="wide">
            <button className="button primary">
              {edit ? "Salvar conteúdo" : "Salvar rascunho"}
            </button>
          </div>
        </form>
      ) : (
        item && (
          <>
            <div className="panel pad">
              <div className="row">
                <Badge>{item.status}</Badge>
                <span className="muted">
                  {item.platform} · {item.format} · versão {item.version}
                </span>
              </div>
              <dl className="detail-grid">
                {Object.entries(contentFields)
                  .filter(
                    ([key]) =>
                      key !== "title" &&
                      item[key as keyof typeof contentFields],
                  )
                  .map(([key, label]) => (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>{item[key as keyof typeof contentFields]}</dd>
                    </div>
                  ))}
              </dl>
              {item.plannedAt && (
                <p>Agendado para {dateLabel(item.plannedAt)} (São Paulo)</p>
              )}
              {item.approval && (
                <p>
                  Versão {item.approval.version} aprovada por{" "}
                  {item.approval.actor} em {dateLabel(item.approval.at)}.
                </p>
              )}
            </div>
            <Workflow
              key={item.id + "-" + item.status + "-" + item.version}
              item={item}
              suggestedDate={params.get("data") ?? ""}
            />
            <section className="panel pad">
              <h2>Histórico de alterações</h2>
              <ul className="item-list">
                {[...item.history].reverse().map((entry, index) => (
                  <li key={index}>
                    <div>
                      <strong>{entry.action}</strong>
                      <small>
                        {entry.actor} · v{entry.version} · {dateLabel(entry.at)}
                      </small>
                      {entry.note && <p>{entry.note}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )
      )}
    </>
  );
}
function Workflow({
  item,
  suggestedDate,
}: {
  item: Content;
  suggestedDate: string;
}) {
  const { update, company } = useWorkspace();
  const available = (Object.keys(actions) as Action[]).filter((action) =>
    can(item, action),
  );
  if (!available.length) return null;
  return (
    <form
      className="panel form-grid"
      onSubmit={(event) => {
        event.preventDefault();
        const action = (
          event.nativeEvent as SubmitEvent
        ).submitter?.getAttribute("value") as Action | undefined;
        if (!action || !available.includes(action)) return;
        const form = formValues(event.currentTarget);
        update((db) => {
          const current = db.contents.find(
            (row) => row.id === item.id && row.tenant_id === company.tenant_id,
          );
          if (
            !current ||
            current.version !== item.version ||
            current.status !== item.status
          )
            throw Error(
              "O conteúdo mudou. Atualize a página e revise a versão atual.",
            );
          const changed = transition(
            current,
            action,
            new Date().toISOString(),
            String(form.note ?? ""),
            action === "schedule"
              ? slotToIso(String(form.slot ?? ""))
              : undefined,
          );
          return saveContent(db, company.tenant_id, changed);
        }, "Fluxo editorial atualizado.");
      }}
    >
      <h2 className="wide">Fluxo editorial</h2>
      <Field name="note" label="Observações da decisão" value="" area />
      {available.includes("schedule") && (
        <Field
          name="slot"
          label="Data e hora · São Paulo"
          type="datetime-local"
          value={
            item.plannedAt
              ? localSlot(item.plannedAt)
              : suggestedDate
                ? suggestedDate + "T18:00"
                : ""
          }
        />
      )}
      <div className="row wide">
        {available.map((action) => (
          <button
            key={action}
            value={action}
            className={
              "button " +
              (["submit", "approve", "schedule"].includes(action)
                ? "primary"
                : "")
            }
          >
            {actions[action].label}
          </button>
        ))}
      </div>
    </form>
  );
}
export function Approvals() {
  const { contents } = useWorkspace();
  const [filter, setFilter] = useState("Fila de revisão");
  const items =
    filter === "Fila de revisão"
      ? contents.filter((item) =>
          [
            "Em revisão",
            "Aguardando aprovação",
            "Alterações solicitadas",
          ].includes(item.status),
        )
      : contents.filter((item) => item.status === filter);
  return (
    <>
      <PageTitle
        title="Aprovações"
        description="Revise conteúdos e acompanhe as decisões de aprovação."
      />
      <div className="panel pad">
        <Select
          label="Status"
          options={["Fila de revisão", ...statuses]}
          value={filter}
          onChange={setFilter}
        />
        <ContentList items={items} />
      </div>
    </>
  );
}
export function Calendar() {
  const { company, contents } = useWorkspace();
  const [month, setMonth] = useState(new Date(Date.UTC(2027, 0, 1)));
  const [network, setNetwork] = useState("Todas");
  const [format, setFormat] = useState("Todos");
  const [status, setStatus] = useState("Todos");
  const [day, setDay] = useState("");
  const [view, setView] = useState("Mensal");
  const [week, setWeek] = useState(0);
  const navigate = useNavigate();
  const year = month.getUTCFullYear(),
    number = month.getUTCMonth();
  const prefix = year + "-" + String(number + 1).padStart(2, "0");
  const count = new Date(Date.UTC(year, number + 1, 0)).getUTCDate();
  const offset = (month.getUTCDay() + 6) % 7;
  const weeks = Math.ceil((count + offset) / 7);
  const dates = Array.from({ length: count }, (_, index) => ({
    position: index + offset,
    dayNumber: index + 1,
    date: prefix + "-" + String(index + 1).padStart(2, "0"),
  })).filter(
    ({ position }) => view === "Mensal" || Math.floor(position / 7) === week,
  );
  const blanks = view === "Mensal" || week === 0 ? offset : 0;
  const items = contents.filter(
    (item) =>
      item.plannedAt &&
      dates.some(({ date }) => localSlot(item.plannedAt!).startsWith(date)) &&
      (network === "Todas" || item.platform === network) &&
      (format === "Todos" || item.format === format) &&
      (status === "Todos" || item.status === status),
  );
  const approved = contents.filter(
    (item) => item.status === "Aprovado" || item.status === "Agendado",
  );
  const monthName = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(month);
  const calendarItems = day
    ? items.filter((item) => localSlot(item.plannedAt!).startsWith(day))
    : items;
  function move(delta: number) {
    if (view === "Semanal" && week + delta >= 0 && week + delta < weeks) {
      setWeek(week + delta);
    } else {
      const next = new Date(Date.UTC(year, number + delta, 1));
      const nextOffset = (next.getUTCDay() + 6) % 7;
      const nextCount = new Date(
        Date.UTC(year, number + delta + 1, 0),
      ).getUTCDate();
      setMonth(next);
      setWeek(
        view === "Semanal" && delta < 0
          ? Math.ceil((nextCount + nextOffset) / 7) - 1
          : 0,
      );
    }
    setDay("");
  }
  return (
    <>
      <PageTitle
        title="Calendário editorial"
        description={company.name + " · Horários de São Paulo"}
      />
      <section className="panel pad">
        <div className="row spread calendar-heading">
          <h2>
            {monthName}
            {view === "Semanal" && " · semana " + (week + 1)}
          </h2>
          <div className="row">
            <button
              className="button icon-button"
              aria-label={
                view === "Mensal" ? "Mês anterior" : "Semana anterior"
              }
              onClick={() => move(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              className="button icon-button"
              aria-label={view === "Mensal" ? "Próximo mês" : "Próxima semana"}
              onClick={() => move(1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div className="toolbar">
          <Select
            label="Visualização"
            options={["Mensal", "Semanal"]}
            value={view}
            onChange={(value) => {
              setView(value);
              setDay("");
              setWeek(0);
            }}
          />
          <Select
            label="Rede social"
            options={["Todas", ...platforms]}
            value={network}
            onChange={setNetwork}
          />
          <Select
            label="Formato"
            options={["Todos", ...formats]}
            value={format}
            onChange={setFormat}
          />
          <Select
            label="Status"
            options={["Todos", ...statuses]}
            value={status}
            onChange={setStatus}
          />
        </div>
        <div className="calendar-grid">
          {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((label) => (
            <div className="weekday" key={label}>
              {label}
            </div>
          ))}
          {Array.from({ length: blanks }, (_, index) => (
            <span key={"offset" + index} />
          ))}
          {dates.map(({ date, dayNumber }) => {
            const entries = items.filter((item) =>
              localSlot(item.plannedAt!).startsWith(date),
            );
            return (
              <button
                className="day"
                key={date}
                aria-pressed={day === date}
                aria-label={
                  dayNumber +
                  " de " +
                  monthName +
                  ", " +
                  entries.length +
                  " conteúdos"
                }
                onClick={() => setDay(day === date ? "" : date)}
              >
                <span>{dayNumber}</span>
                {entries.length > 0 && (
                  <span className="calendar-event">
                    {entries.length} <span>agend.</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
      <section className="panel pad">
        <div className="row spread">
          <h2>
            {day
              ? "Publicações de " + day.split("-").reverse().join("/")
              : view === "Mensal"
                ? "Publicações do mês"
                : "Publicações da semana"}
          </h2>
          {day && (
            <button className="button" onClick={() => setDay("")}>
              Limpar seleção de dia
            </button>
          )}
        </div>
        <ContentList items={calendarItems} />
      </section>
      <section className="panel pad">
        <h2>Agendar ou reagendar conteúdo</h2>
        {approved.length ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const values = formValues(event.currentTarget);
              const target = approved.find(
                (item) => item.id === values.conteudo,
              );
              if (target) {
                const date = day || dates[0]?.date || prefix + "-01";
                navigate("/estudio/" + target.id + "?data=" + date);
              }
            }}
          >
            <div className="row">
              <Select
                label="Conteúdo aprovado"
                name="conteudo"
                options={approved.map((item) => ({
                  value: item.id,
                  label: item.title,
                }))}
                value={approved[0]?.id ?? ""}
              />
              <button className="button primary">Abrir agendamento</button>
            </div>
          </form>
        ) : (
          <p className="muted">
            Aprove um conteúdo para liberar seu agendamento.
          </p>
        )}
      </section>
    </>
  );
}
