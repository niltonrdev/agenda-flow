function IconeFala() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 12a8 8 0 0 1 16 0v2.5A2.5 2.5 0 0 1 17.5 17H16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="9" y="10" width="6" height="10" rx="3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function IconeCheck() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M8.5 12.2 11 14.7 15.6 9.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconeAgenda() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.5 10h17M8 3.5v3.5M16 3.5v3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const DESTAQUES = [
  {
    icone: <IconeFala />,
    texto: "Consulte e marque por voz ou texto",
  },
  {
    icone: <IconeCheck />,
    texto: "Nada é gravado sem a sua confirmação",
  },
  {
    icone: <IconeAgenda />,
    texto: "Acessa apenas a sua agenda do Google",
  },
] as const;

export function DestaquesInicio() {
  return (
    <ul className="entrada-destaques">
      {DESTAQUES.map((item) => (
        <li key={item.texto} className="entrada-destaque">
          <span className="entrada-destaque-icone">{item.icone}</span>
          <span>{item.texto}</span>
        </li>
      ))}
    </ul>
  );
}
