import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Welcome from "./pages/Welcome";
import About from "./pages/About";
import WeatherDetails from "./pages/WeatherDetails";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <Router>
      <Navbar />
      <div className="mt-6">
        <Routes>
           <Route path="/" element={<Welcome />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/about" element={<About />} />
          <Route path="/weather-details" element={<WeatherDetails />} />
        </Routes>
      </div>
    </Router>
  )
};