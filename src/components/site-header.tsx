import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Accessibility, Menu, X } from "lucide-react";

import { cn } from "@/lib/utils";

const LINK_CLASS =
  "rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:text-foreground";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <header className="sticky top-0 z-[1000] border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Rota Livre — página inicial">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground">
            <Accessibility className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg leading-none font-semibold tracking-tight">
            Rota<span className="text-primary">Livre</span>
          </span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden items-center gap-1 md:flex">
          <Link to="/" className={LINK_CLASS} aria-current={isHome ? "page" : undefined}>
            Início
          </Link>
          <Link to="/pontos" className={LINK_CLASS} aria-current={location.pathname === "/pontos" ? "page" : undefined}>
            Pontos
          </Link>
          <Link to="/relatar" className={LINK_CLASS} aria-current={location.pathname === "/relatar" ? "page" : undefined}>
            Relatar
          </Link>
          <Link to="/sobre" className={LINK_CLASS} aria-current={location.pathname === "/sobre" ? "page" : undefined}>
            Sobre
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          className="grid h-10 w-10 place-items-center rounded-md border border-border md:hidden"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
        </button>
      </div>

      <nav
        id="menu-mobile"
        aria-label="Navegação principal"
        className={cn("flex-col gap-1 border-t border-border px-5 py-3 md:hidden", open ? "flex" : "hidden")}
      >
        <Link to="/" className={LINK_CLASS} onClick={() => setOpen(false)}>
          Início
        </Link>
        <Link to="/pontos" className={LINK_CLASS} onClick={() => setOpen(false)}>
          Pontos
        </Link>
        <Link to="/relatar" className={LINK_CLASS} onClick={() => setOpen(false)}>
          Relatar
        </Link>
        <Link to="/sobre" className={LINK_CLASS} onClick={() => setOpen(false)}>
          Sobre
        </Link>
      </nav>
    </header>
  );
}
