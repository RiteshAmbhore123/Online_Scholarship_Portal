
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Application from './pages/Application';
import Admin from './pages/Admin';
import MyApplications from './pages/MyApplications';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/application" element={<Application />} />
        <Route path="/my-applications" element={<MyApplications />} />
        <Route path="/admin" element={<Admin />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;