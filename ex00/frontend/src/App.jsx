import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from './pages/Login';
import Profile from './pages/Profile';
import CreateReport from './pages/CreateReport';
import ReportsHistory from './pages/ReportsHistory';
import ServiceDeskDashboard from './pages/ServiceDeskDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import './App.css';

function App() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  return (
    <div className="app">
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
        
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to={user?.role === 'admin' ? '/admin' : user?.role === 'serviceDesk' ? '/service-desk' : '/reports'} />} />
          <Route path="profile" element={<Profile />} />
          <Route path="reports" element={<ReportsHistory />} />
          <Route path="create-report" element={<CreateReport />} />
          <Route
            path="service-desk"
            element={
              <PrivateRoute allowedRoles={['serviceDesk', 'admin']}>
                <ServiceDeskDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="admin"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
        </Route>
      </Routes>
    </div>
  );
}

export default App;

