import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Events from "./pages/Events";
import WallOfFame from "./pages/WallOfFame";
import Abhiyaan from "./pages/teams/Abhiyaan";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/events" element={<Events />} />
        <Route path="/wall-of-fame" element={<WallOfFame />} />
        <Route path="/teams/abhiyaan" element={<Abhiyaan />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;