export default function Hero() {
  return (
    <header className="hero">
      <svg className="hero-cross" viewBox="0 0 200 300" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="glow" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#e0ac4a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#e0ac4a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="110" r="95" fill="url(#glow)" />
        <rect x="90" y="10" width="20" height="280" rx="4" fill="#e0ac4a" />
        <rect x="30" y="85" width="140" height="20" rx="4" fill="#e0ac4a" />
      </svg>
      <div className="hero-inner">
        <p className="tag">Campanha de 01/12 a 31/12/2026</p>
        <h1>
          Campanha de <span className="gold">Oração</span> 2027
        </h1>
        <p className="subtitle">
          Colocar nossos planos, projetos e metas em alinhamento com o propósito de Deus para 2027.
        </p>
        <a className="btn" href="#inscricao" onClick={(e) => { e.preventDefault(); document.getElementById('inscricao')?.scrollIntoView({ behavior: 'smooth' }) }}>
          Quero participar
        </a>
      </div>
    </header>
  )
}
