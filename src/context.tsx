import { createContext, useContext, useState, type ReactNode } from "react";
import { createLocalRepository, initial, type Database } from "./data";
import type { Company, Content } from "./domain";
type Workspace = {
  db: Database;
  company: Company;
  contents: Content[];
  select: (id: string) => void;
  update: (change: (db: Database) => Database, message: string) => boolean;
  notice: string;
  error: string;
  dismiss: () => void;
};
const Context = createContext<Workspace | null>(null);
function load() {
  try {
    return {
      db: createLocalRepository(window.localStorage).read(),
      error: "",
      unreadable: false,
    };
  } catch {
    return {
      db: initial,
      error:
        "Os dados salvos não puderam ser lidos. A demonstração foi carregada em memória.",
      unreadable: true,
    };
  }
}
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load);
  const [id, select] = useState(initial.companies[0].tenant_id);
  const [notice, setNotice] = useState("");
  const { db, error, unreadable } = state;
  const company =
    db.companies.find((row) => row.tenant_id === id) ?? db.companies[0];
  function update(change: (db: Database) => Database, message: string) {
    try {
      const repository = createLocalRepository(window.localStorage);
      const next = change(unreadable ? db : repository.read());
      repository.write(next);
      setState({ db: next, error: "", unreadable: false });
      setNotice(message);
      return true;
    } catch (cause) {
      setNotice("");
      setState({
        ...state,
        error:
          cause instanceof Error
            ? cause.message
            : "Não foi possível salvar os dados.",
      });
      return false;
    }
  }
  return (
    <Context.Provider
      value={{
        db,
        company,
        contents: db.contents.filter(
          (item) => item.tenant_id === company.tenant_id,
        ),
        select,
        update,
        notice,
        error,
        dismiss: () => {
          setNotice("");
          setState({ ...state, error: "", unreadable: false });
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw Error("Contexto da demonstração indisponível.");
  return value;
}
