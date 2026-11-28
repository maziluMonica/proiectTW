
function Header() {
  return (
    <header className="header">
      <div className="header-left">
        <span className="breadcrumb">Spațiul de lucru</span>
      </div>

      <div className="header-right">
        <button className="notification-button" title="Notificări">
          ♧
        </button>

        <div className="profile">
          <div className="profile-avatar">AP</div>

          <div className="profile-info">
            <strong>Ana Popescu</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
