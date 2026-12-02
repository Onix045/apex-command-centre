import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../config';
import { useUser } from '../hooks';
import Layout from './index';

// Guards every app page. Signed-out visitors go to sign-in and come back to this page afterwards.
export default function RequireAuth() {
  const { user } = useUser();
  const location = useLocation();

  if (!user) return <Navigate to={ROUTES.signIn} replace state={{ from: location.pathname }} />;

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
