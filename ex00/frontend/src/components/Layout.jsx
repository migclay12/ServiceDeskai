import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import './Layout.css';

const Layout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getNavLinks = () => {
    const links = [
      { path: '/reports', label: 'My Reports' },
      { path: '/create-report', label: 'Create Report' },
    ];

    if (user?.role === 'serviceDesk' || user?.role === 'admin') {
      links.push({ path: '/service-desk', label: 'Service Desk' });
    }

    if (user?.role === 'admin') {
      links.push({ path: '/admin', label: 'Admin' });
    }

    return links;
  };

  return (
    <div className="layout">
      <header className="header" role="banner">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <h1>ServiceDeskai</h1>
            </Link>
            <nav className="nav" role="navigation" aria-label="Main navigation">
              <ul className="nav-list">
                {getNavLinks().map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="nav-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/profile" className="nav-link">
                    Profile
                  </Link>
                </li>
                <li>
                  <button onClick={handleLogout} className="nav-button" aria-label="Logout">
                    Logout
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="main" role="main">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="footer" role="contentinfo">
        <div className="container">
          <p>&copy; 2024 ServiceDeskai. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

