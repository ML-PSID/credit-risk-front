import { NavLink, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'

function NavItem({ to, children }) {
  return (
    <NavLink to={to} className={({ isActive }) => `top-link ${isActive ? 'active' : ''}`}>
      {children}
    </NavLink>
  )
}

export default function App() {
  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-block">
          <p className="kicker">Credit Risk Storylab</p>
          <h1>Default of Credit Card Clients</h1>
        </div>
        <nav className="top-nav">
          <NavItem to="/">Accueil</NavItem>
          <NavItem to="/dashboard">Dashboard</NavItem>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </main>
    </div>
  )
}
