import { useState, useEffect, lazy, Suspense } from 'react';
import { Route, Routes, useLocation, Navigate } from 'react-router-dom';
import RequireAuth from './components/Authentication/RequireAuth';
import Loader from './Loader';
import PageTitle from './components/PageTitle';
import DefaultLayout from './components/layout/DefaultLayout';
import AuthLayout from './components/Authentication/AuthLayout';

const SignIn = lazy(() => import('./components/Authentication/SignIn'));
const SignUp = lazy(() => import('./components/Authentication/SignUp'));
const Mainpage = lazy(() => import('./components/Dashboard/MainPage'));
const Settings = lazy(() => import('./components/pages/Settings'));
const LandingPage = lazy(() => import('./components/pages/LandingPage'));
const WalletGraph = lazy(() => import('./components/pages/networkgraph'));
const TransactionGraph = lazy(() => import('./components/pages/graphview'));
const Learnpage = lazy(() => import('./components/pages/learnpage'));
const WalletList = lazy(() => import('./components/pages/WalletManager'));


function App() {

  const [loading, setLoading] = useState<boolean>(true);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const loadTimeout = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(loadTimeout);
  }, []);

  if (loading) {
    return <Loader />;
  }

  return (
<Suspense fallback={<Loader />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={
          <>
            <PageTitle title="Login-Panel | blockchain tracker" />
            <LandingPage />
          </>
        }/>
        
        <Route path="/Learnpage" element={
          <>
            <PageTitle title="learnpage | blockchain tracker" />
            <Learnpage />
          </>
        }/>
        
      <Route path="/auth" element={<AuthLayout />}>
  <Route path="signin" element={
    <>
      <PageTitle title="Signin | blockchain tracker" />
      <SignIn />
    </>
  } />
  <Route path="signup" element={
    <>
      <PageTitle title="Signup | blockchain tracker" />
      <SignUp />
    </>
  } />
</Route>
        
        {/* Protected routes */}
        <Route element={<RequireAuth />}>
          <Route element={<DefaultLayout />}>
            <Route path="/dashboard" element={
              <>
                <PageTitle title="dashboard | blockchain tracker" />
                <Mainpage />
         
              </>
            }/>
            
            <Route path="/wallet/:walletId" element={
              <>
                <PageTitle title="Wallet Graph | blockchain tracker" />
                <WalletGraph />
              </>
            }/>
            
            <Route path="/settings" element={
              <>
                <PageTitle title="Settings | blockchain tracker" />
                <Settings />
              </>
            }/>
            
            <Route path="/walletdetails" element={
              <>
                <PageTitle title="Wallet Details | blockchain tracker" />
                <WalletGraph />
              </>
            }/>
            
            <Route path="/graphview" element={
              <>
                <PageTitle title="Transaction Graph | blockchain tracker" />
                <TransactionGraph />
              </>
            }/>
            
            <Route path="/wallethistory" element={
              <>
                <PageTitle title="Wallet History | blockchain tracker" />
                <WalletList />
              </>
            }/>
          </Route>
        </Route>
        
        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
  
    </Suspense>
  );
}

export default App;