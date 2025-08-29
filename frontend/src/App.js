import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "./components/ui/toaster";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import ReportIncident from "./pages/ReportIncident";
import Dashboard from "./pages/Dashboard";
import Leaderboard from "./pages/Leaderboard";
import AuthorityDashboard from "./pages/AuthorityDashboard";
import Profile from "./pages/Profile";

function App() {
  return (
    <div className="App min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/report" element={<ReportIncident />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/authority" element={<AuthorityDashboard />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </div>
  );
}

export default App;