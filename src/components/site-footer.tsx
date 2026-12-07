import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-xl font-semibold">Rota Livre</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Mapa colaborativo de acessibilidade urbana. Projeto acadêmico desenvolvido para a disciplina de
            Engenharia de Software III.
          </p>
        </div>

        <nav aria-label="Links do rodapé">
          <p className="text-[11px] font-bold tracking-[0.16em] text-muted-foreground uppercase">Navegação</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/" className="hover:text-primary">
                Início
              </Link>
            </li>
            <li>
              <Link to="/pontos" className="hover:text-primary">
                Pontos auditados
              </Link>
            </li>
            <li>
              <Link to="/relatar" className="hover:text-primary">
                Relatar barreira
              </Link>
            </li>
            <li>
              <Link to="/sobre" className="hover:text-primary">
                Metodologia
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-muted-foreground uppercase">Projeto</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Repositório: github.com/lucas-antunes/rotalivrefinal2</li>
            <li>Deploy: Vercel</li>
            <li>Licença: MIT</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border px-5 py-5 text-center text-xs text-muted-foreground">
        Conteúdo de exemplo para fins acadêmicos · Dados sintéticos · Mapas © OpenStreetMap contributors
      </div>
    </footer>
  );
}
