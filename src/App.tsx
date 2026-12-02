import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { GlobalStateProvider } from './context';
import { ROUTES } from './config';
import RequireAuth from './layouts/require-auth';
import Dashboard from './pages/dashboard';
import AiPage from './pages/ai';
import OtrPage from './pages/otr';
import IncidentDetailPage from './pages/otr/incident-detail';
import Profile from './pages/profile';
import RailPage from './pages/rail';
import ShopPage from './pages/shop';
import ShopOrderPage from './pages/shop/order-detail';
import SignInPage from './pages/sign-in';
import SignUpPage from './pages/sign-up';
import NotificationsPage from './pages/notifications';

export default function App() {
  return (
    <GlobalStateProvider>
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.signIn} element={<SignInPage />} />
          <Route path={ROUTES.signUp} element={<SignUpPage />} />
          <Route element={<RequireAuth />}>
            <Route path={ROUTES.dashboard} element={<Dashboard />} />
            <Route path={ROUTES.shop} element={<ShopPage />} />
            <Route path={ROUTES.shopOrder} element={<ShopOrderPage />} />
            <Route path={ROUTES.rail} element={<RailPage />} />
            <Route path={ROUTES.otr} element={<OtrPage />} />
            <Route path={ROUTES.otrIncident} element={<IncidentDetailPage />} />
            <Route path={ROUTES.ai} element={<AiPage />} />
            <Route path={ROUTES.notifications} element={<NotificationsPage />} />
            <Route path={ROUTES.profile} element={<Profile />} />
            <Route path="*" element={<p className="text-muted">Page not found</p>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </GlobalStateProvider>
  );
}
