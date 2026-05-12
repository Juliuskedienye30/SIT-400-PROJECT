import React from "react";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";

// All styles are loaded once via index.css in index.js

const App = () => (
  <>
    <Navbar />
    <main className="main-content">
      <AppRoutes />
    </main>
  </>
);

export default App;