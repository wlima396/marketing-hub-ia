import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Plus, Search } from "lucide-react";
import { useWorkspace } from "../context";
import {
  blankCompany,
  defaultStrategy,
  saveCompany,
  saveStrategy,
} from "../data";
import {
  companyFields,
  companyInput,
  strategyFields,
  strategyInput,
} from "../domain";
import {
  Badge,
  Empty,
  Field,
  formValues,
  Initials,
  PageTitle,
  Select,
} from "../ui";
export function Companies() {
  const { db, select } = useWorkspace();
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState("Todos os segmentos");
  const results = db.companies.filter(
    (company) =>
      company.name
        .toLocaleLowerCase("pt-BR")
        .includes(query.trim().toLocaleLowerCase("pt-BR")) &&
      (segment === "Todos os segmentos" || company.segment === segment),
  );
  return (
    <>
      <PageTitle
        title="Empresas"
        description="Gerencie os perfis e a identidade das empresas da demonstração."
      >
        <Link className="button primary" to="/empresas/nova">
          <Plus size={17} /> Nova empresa
        </Link>
      </PageTitle>
      <div className="toolbar panel">
        <label className="field">
          Buscar empresa
          <div className="input-icon">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nome da empresa"
            />
          </div>
        </label>
        <Select
          label="Segmento"
          options={[
            "Todos os segmentos",
            ...new Set(db.companies.map((row) => row.segment)),
          ]}
          value={segment}
          onChange={setSegment}
        />
      </div>
      {results.length ? (
        <div className="company-grid">
          {results.map((company) => (
            <article className="panel company-card" key={company.tenant_id}>
              <div className="row spread">
                {company.logo ? (
                  <img className="initials" src={company.logo} alt="" />
                ) : (
                  <Initials name={company.name} color={company.color} />
                )}
                <Badge>{company.active ? "Ativa" : "Inativa"}</Badge>
              </div>
              <h2>{company.name}</h2>
              <p>{company.segment}</p>
              <div className="row">
                <Link className="button" to={"/empresas/" + company.tenant_id}>
                  Ver perfil
                </Link>
                <button
                  onClick={() => select(company.tenant_id)}
                  className="button quiet"
                  type="button"
                >
                  Selecionar
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty>Nenhuma empresa corresponde aos filtros.</Empty>
      )}
    </>
  );
}
export function CompanyProfile({
  create = false,
  edit = false,
}: {
  create?: boolean;
  edit?: boolean;
}) {
  const { id } = useParams();
  const { db, update, select } = useWorkspace();
  const navigate = useNavigate();
  const company = db.companies.find((row) => row.tenant_id === id);
  if (!create && !company) return <Empty>Empresa não encontrada.</Empty>;
  const model = company ?? blankCompany;
  return (
    <>
      <Link className="back" to="/empresas">
        <ArrowLeft size={16} /> Empresas
      </Link>
      <PageTitle
        title={create ? "Nova empresa" : edit ? "Editar empresa" : model.name}
        description={
          create ? "Cadastre apenas informações demonstrativas." : model.segment
        }
      >
        {!edit && !create && (
          <Link className="button primary" to={"/empresas/" + id + "/editar"}>
            Editar empresa
          </Link>
        )}
      </PageTitle>
      {create || edit ? (
        <form
          key={id ?? "new"}
          className="panel form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            let savedId = id;
            if (
              update((current) => {
                const values = formValues(form);
                const next = saveCompany(
                  current,
                  companyInput.parse({
                    ...values,
                    active: values.active === "on",
                  }),
                  id,
                );
                savedId ??= next.companies.at(-1)?.tenant_id;
                return next;
              }, "Empresa salva.")
            ) {
              if (savedId) select(savedId);
              navigate("/empresas/" + savedId);
            }
          }}
        >
          {Object.entries(companyFields).map(([key, label]) => (
            <Field
              key={key}
              name={key}
              label={label}
              value={model[key as keyof typeof companyFields]}
              required={key === "name" || key === "segment"}
              area={[
                "description",
                "audience",
                "persona",
                "tone",
                "products",
                "advantages",
                "goals",
                "social",
              ].includes(key)}
              type={key === "color" ? "color" : "text"}
            />
          ))}
          <label className="row wide">
            <input
              name="active"
              type="checkbox"
              defaultChecked={model.active}
            />{" "}
            Cadastro ativo
          </label>
          <div className="wide">
            <button className="button primary">Salvar empresa</button>
          </div>
        </form>
      ) : (
        <div className="panel form-grid">
          {Object.entries(companyFields)
            .filter(([key]) => model[key as keyof typeof companyFields])
            .map(([key, label]) => (
              <div key={key}>
                <strong>{label}</strong>
                <p className="muted preserve">
                  {model[key as keyof typeof companyFields]}
                </p>
              </div>
            ))}
          <div>
            <Badge>{model.active ? "Ativa" : "Inativa"}</Badge>
          </div>
        </div>
      )}
    </>
  );
}
export function StrategyPage() {
  const { company, db, update } = useWorkspace();
  const model =
    db.strategies.find((row) => row.tenant_id === company.tenant_id) ??
    defaultStrategy(company);
  const [editing, setEditing] = useState(false);
  return (
    <>
      <PageTitle
        title="Estratégia de marketing"
        description={"Perfil estratégico de " + company.name}
      >
        {!editing && (
          <button className="button primary" onClick={() => setEditing(true)}>
            Editar estratégia
          </button>
        )}
      </PageTitle>
      {editing ? (
        <form
          className="panel form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            const data = formValues(event.currentTarget);
            if (
              update(
                (current) =>
                  saveStrategy(
                    current,
                    company.tenant_id,
                    strategyInput.parse(data),
                  ),
                "Estratégia salva.",
              )
            )
              setEditing(false);
          }}
        >
          {Object.entries(strategyFields).map(([key, label]) => (
            <Field
              key={key}
              name={key}
              label={label}
              value={model[key as keyof typeof strategyFields]}
              area
            />
          ))}
          <div className="row wide">
            <button className="button primary">Salvar estratégia</button>
            <button
              type="button"
              className="button"
              onClick={() => setEditing(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="strategy-grid">
          {Object.entries(strategyFields).map(([key, label]) => (
            <article key={key} className="panel pad">
              <h2>{label}</h2>
              <p className="muted preserve">
                {model[key as keyof typeof strategyFields] || "A definir"}
              </p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
export function SocialProfiles() {
  const { company } = useWorkspace();
  return (
    <>
      <PageTitle
        title="Redes sociais"
        description="Perfis cadastrados para referência editorial."
      />
      <section className="panel pad">
        <Building2 size={22} />
        <h2>{company.name}</h2>
        {company.social ? (
          <p className="preserve">{company.social}</p>
        ) : (
          <Empty>Nenhum perfil cadastrado para esta empresa.</Empty>
        )}
        <Link
          className="button"
          to={"/empresas/" + company.tenant_id + "/editar"}
        >
          Editar perfis
        </Link>
        <p className="muted">
          Conexão e sincronização por APIs oficiais previstas para etapas
          futuras.
        </p>
      </section>
    </>
  );
}
