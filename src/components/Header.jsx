export default function Header({ msgCount }) {
  return (
    <header className="header">
      <div className="header__left">
        <div className="header__wordmark">COLDDM</div>
        <div className="header__tagline">// COLD OUTREACH TERMINAL</div>
      </div>
      <div className="header__right">
        <div className="header__streak">
          <span className="header__streak-count">{msgCount}</span>
          {' '}// MESSAGES GENERATED
        </div>
        <span className="badge badge--active">ONLINE</span>
      </div>
    </header>
  )
}
