import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Home, Login, Register, Dashboard, Sections, Designs, Builder, NotFound } from './pages';
import { Navbar, ProtectedRoute } from './components';
import Crud from './pages/crud';


const App = () => {
  return (
    <div >
      <Router>
        <AuthProvider>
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
              <Route path="/designs" element={<Designs />}> 
                <Route path='customize' element={<Crud/>}/>
              </Route>
    
              <Route path="/builder" element={<Builder />} />
            </Route>
            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </Router>
    </div>
  );
};

export default App;