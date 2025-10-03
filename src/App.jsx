// src/App.jsx
import { BrowserRouter, Route, Routes } from "react-router-dom"
import WeatherDetails from "./pages/WeatherDetails"
import Welcome from "./pages/Welcome"
import Navbar from "./components/Navbar"
import Dashboard from "./pages/Dashboard"
import About from "./pages/About"


function App() {


  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route
          element={
            <>
              <Navbar />
            </>
          }
        >
          <Route path="/Dashboard" element={<Dashboard />} />
          <Route path="/WeatherDetails" element={<WeatherDetails />} />
          <Route path="/About" element={<About />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
