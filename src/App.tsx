import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SectionProvider } from './context/SectionContext';
import { DesignProvider } from './context/DesignContext';
import { Home, Login, Register, Dashboard, Sections, Designs, AddDesign, EditDesign, Builder, NotFound } from './pages';
import { Navbar, ProtectedRoute } from './components';
import AOS from 'aos';
import { useEffect } from 'react';
import 'aos/dist/aos.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/toast/toast.css';
import { useToastConfig } from './hooks';

const App = () => {
  const toastConfig = useToastConfig();
  
  useEffect(() => {
    AOS.init({
      duration: 500, // Animation duration (in ms)
      easing: 'ease-in-cubic', // Animation easing
      once: false,
      mirror: false, // Whether elements should animate out while scrolling past them
    });
  }, []);
  return (
    <div >
      <Router>
        <AuthProvider>
          <SectionProvider>
            <DesignProvider>
              <Navbar/>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/sections" element={<Sections />} />
                  <Route path="/designs" element={<Designs />} />
                  <Route path="/designs/add" element={<AddDesign />} />
                  <Route path="/designs/edit/:designId" element={<EditDesign />} />
                  <Route path="/builder" element={<Builder />} />
                </Route>
                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              <ToastContainer {...toastConfig} />
            </DesignProvider>
          </SectionProvider>
        </AuthProvider>
      </Router>
    </div>
  );
};
export default App;