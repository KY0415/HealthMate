// frontend/src/App.js

import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion'; // Import necessary components from framer-motion
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import UserInformationForm from './components/UserInformationForm';  // Import the User Information Form component
import Dashboard from './pages/private/Dashboard';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Profile from './pages/private/Profile';
import BMI from './pages/private/BMI';
import DietPlans from './pages/private/DietPlans';
import WorkoutPlans from './pages/private/WorkoutPlans';
import Progress from './pages/private/Progress';
import Chat from './pages/private/Chat';
import PrivateRoute from './components/PrivateRoute';

function AppContent() {
  const location = useLocation();

  const privatePaths = [
    '/dashboard',
    '/profile',
    '/bmi',
    '/diet-plans',
    '/workout-plans',
    '/progress',
    '/chat',
  ];

  const isPrivatePage = privatePaths.includes(location.pathname);

  return (
    <>
      {!isPrivatePage && <Navbar />}

      <AnimatePresence exitBeforeEnter>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.5 }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Add the route for the User Information Form */}
            <Route path="/user-info" element={<UserInformationForm />} />  {/* New Route */}

            <Route
              path="/dashboard"
              element={<PrivateRoute component={Dashboard} />}
            />
            <Route
              path="/profile"
              element={<PrivateRoute component={Profile} />}
            />
            <Route
              path="/bmi"
              element={<PrivateRoute component={BMI} />}
            />
            <Route
              path="/diet-plans"
              element={<PrivateRoute component={DietPlans} />}
            />
            <Route
              path="/workout-plans"
              element={<PrivateRoute component={WorkoutPlans} />}
            />
            <Route
              path="/progress"
              element={<PrivateRoute component={Progress} />}
            />
            <Route
              path="/chat"
              element={<PrivateRoute component={Chat} />}
            />
          </Routes>
        </motion.div>
      </AnimatePresence>

      {!isPrivatePage && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;