
import { useState } from 'react';
import '../styles/login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">
          <span className="logo-icon">D</span>
          <span className="logo-name">
            Doc<span>Manager</span>
          </span>
        </div>

        <div className="login-heading">
          <h1>Bine ai revenit!</h1>
          <p>
            Introdu datele contului tău pentru a continua.
          </p>
        </div>

        <form className="login-form">
          <div className="form-group">
            <label htmlFor="email">Adresa de e-mail</label>
            <input
              id="email"
              type="email"
              placeholder="nume@companie.ro"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Parola</label>
            <input
              id="password"
              type="password"
              placeholder="Introdu parola"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <div className="login-options">
            <label className="remember-option">
              <input type="checkbox" />
              <span>Ține-mă minte</span>
            </label>

            <a href="#">Ai uitat parola?</a>
          </div>

          <button type="submit" className="login-button">
            Autentificare
          </button>
        </form>

        <div className="login-divider"></div>

        <p className="login-footer">
          Acces securizat pentru organizația ta
        </p>

      </div>
    </div>
  );
}

export default Login;
