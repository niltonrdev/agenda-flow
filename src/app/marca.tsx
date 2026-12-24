const EMBLEMA_PATHS = (
  <>
    <path
      d="M56.5 15.5a48 48 0 1 1-25.6 83.3L14 104.5l5.2-17.3A48 48 0 0 1 56.5 15.5Z"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="36"
      y="38"
      width="48"
      height="45"
      rx="7.5"
      stroke="currentColor"
      strokeWidth="5.5"
      strokeLinejoin="round"
    />
    <path
      d="M36.5 51.5h47"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M49 31.5v11M71 31.5v11"
      stroke="currentColor"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    <g fill="currentColor">
      <rect x="42.5" y="57.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="53" y="57.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="42.5" y="69.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="53" y="69.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="63.5" y="69.5" width="6.5" height="6.5" rx="1.6" />
    </g>
    <path
      className="check"
      d="M63 61.8l3.9 4 8-8.8"
      stroke="var(--logo-check, #1F5C3F)"
      strokeWidth="5.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);

export function EmblemaAgenda({
  className,
  titulo = "Agenda Inteligente",
  decorativo = false,
}: {
  className?: string;
  titulo?: string;
  decorativo?: boolean;
}) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      role={decorativo ? "presentation" : "img"}
      aria-hidden={decorativo ? true : undefined}
      aria-label={decorativo ? undefined : titulo}
    >
      {EMBLEMA_PATHS}
    </svg>
  );
}

export function MarcaCartao() {
  return <EmblemaAgenda className="marca-cartao" />;
}

export function MarcaCompacta() {
  return (
    <div className="marca-linha">
      <EmblemaAgenda className="marca-linha-icone" decorativo />
      <p className="marca-linha-nome">Agenda Inteligente</p>
    </div>
  );
}
