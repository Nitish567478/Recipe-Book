import { useState } from "react";
import ExtractPage from "./pages/ExtractPage";
import HistoryPage from "./pages/HistoryPage";
import "./App.css";

export default function App() {
  const [tab, setTab] = useState("extract");
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand-lockup" aria-label="Recipe Extractor">
          <span className="brand-mark">R</span>
          <div>
            <p className="eyebrow">Kitchen workspace</p>
            <h1>Recipe Extractor</h1>
          </div>
        </div>

        <nav className="tabs" aria-label="Recipe workspace views">
          <button
            className={tab === "extract" ? "tab active" : "tab"}
            onClick={() => setTab("extract")}
            type="button"
          >
            <span className="tab-icon" aria-hidden="true">+</span>
            Extract
          </button>
          <button
            className={tab === "history" ? "tab active" : "tab"}
            onClick={() => setTab("history")}
            type="button"
          >
            <span className="tab-icon" aria-hidden="true">#</span>
            Library
          </button>
        </nav>
      </header>

      <main className="container">
        <div className="tab-content">
          {tab === "extract" && (
            <ExtractPage onSaved={() => setRefresh((p) => p + 1)} />
          )}
          {tab === "history" && <HistoryPage refresh={refresh} />}
        </div>
      </main>

      <footer className="footer">
        <p>Built for fast clipping, clean nutrition notes, and a calmer recipe library.</p>
      </footer>
    </div>
  );
}
