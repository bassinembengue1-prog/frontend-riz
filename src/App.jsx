
import { useState, useRef, useCallback } from "react";
import axios from "axios";

const API_URL = "https://web-production-ebfa83.up.railway.app";

const CLASSES_INFO = {
  Arborio:   { emoji: "🍚", desc: "Riz rond italien, ideal pour le risotto", color: "#f59e0b" },
  Basmati:   { emoji: "🌾", desc: "Riz long parfume, originaire du sous-continent indien", color: "#10b981" },
  Ipsala:    { emoji: "🌿", desc: "Variete turque a grains moyens", color: "#3b82f6" },
  Jasmine:   { emoji: "🌸", desc: "Riz thaï parfume aux aromes floraux", color: "#ec4899" },
  Karacadag: { emoji: "⛰️", desc: "Riz turc a grains courts, cultive en zone volcanique", color: "#8b5cf6" },
  "Inconnu - pas du riz": { emoji: "❓", desc: "Image non reconnue comme du riz", color: "#ef4444" },
};

function App() {
  const [image, setImage]           = useState(null);
  const [preview, setPreview]       = useState(null);
  const [result, setResult]         = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);
  const [dragging, setDragging]     = useState(false);
  const inputRef                    = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const handlePredict = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("file", image);
      const res = await axios.post(`${API_URL}/predict`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });
      setResult(res.data);
    } catch (err) {
      setError("Erreur lors de la prediction. Verifiez que l API est disponible.");
    } finally {
      setLoading(false);
    }
  };

  const info = result ? (CLASSES_INFO[result.classe] || CLASSES_INFO["Inconnu - pas du riz"]) : null;

  return (
    <div style={{ minHeight: "100vh", padding: "2rem" }}>
      
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <div style={{ fontSize: "3.5rem", marginBottom: "0.5rem" }}>🌾</div>
        <h1 style={{
          fontSize: "2.5rem", fontWeight: 800,
          background: "linear-gradient(135deg, #4ade80, #22d3ee)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          marginBottom: "0.5rem"
        }}>Classification de Riz</h1>
        <p style={{ color: "#94a3b8", fontSize: "1rem" }}>
          Intelligence Artificielle — MobileNetV2 — Universite de Thies 2025-2026
        </p>
        <div style={{
          display: "inline-block", marginTop: "0.75rem",
          background: "rgba(74,222,128,0.1)", border: "1px solid #4ade80",
          borderRadius: "20px", padding: "0.3rem 1rem", fontSize: "0.8rem", color: "#4ade80"
        }}>
          ✓ API connectee — Railway
        </div>
      </div>

      <div style={{ maxWidth: "1100px", margin: "0 auto", display: "grid", gridTemplateColumns: preview ? "1fr 1fr" : "1fr", gap: "2rem" }}>
        
        {/* Zone Upload */}
        <div>
          <div
            onClick={() => inputRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragging ? "#4ade80" : "#334155"}`,
              borderRadius: "16px", padding: "2rem", textAlign: "center",
              cursor: "pointer", transition: "all 0.3s",
              background: dragging ? "rgba(74,222,128,0.05)" : "rgba(30,41,59,0.5)",
              backdropFilter: "blur(10px)",
              transform: dragging ? "scale(1.02)" : "scale(1)",
            }}>
            <input ref={inputRef} type="file" accept="image/*" style={{ display:"none" }}
              onChange={(e) => handleFile(e.target.files[0])} />
            
            {preview ? (
              <img src={preview} alt="preview"
                style={{ maxHeight: "300px", maxWidth: "100%", borderRadius: "12px", objectFit: "contain" }} />
            ) : (
              <div>
                <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>📷</div>
                <p style={{ color: "#94a3b8", fontSize: "1.1rem", marginBottom: "0.5rem" }}>
                  Glissez une image ici
                </p>
                <p style={{ color: "#475569", fontSize: "0.9rem" }}>ou cliquez pour choisir</p>
                <div style={{
                  marginTop: "1.5rem", display: "flex", justifyContent: "center", gap: "0.5rem"
                }}>
                  {["JPG", "PNG", "JPEG"].map(f => (
                    <span key={f} style={{
                      background: "rgba(74,222,128,0.1)", border: "1px solid #4ade80",
                      borderRadius: "8px", padding: "0.2rem 0.6rem",
                      fontSize: "0.75rem", color: "#4ade80"
                    }}>{f}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bouton Analyser */}
          {preview && (
            <button onClick={handlePredict} disabled={loading}
              style={{
                width: "100%", marginTop: "1rem", padding: "1rem",
                background: loading ? "#334155" : "linear-gradient(135deg, #4ade80, #22d3ee)",
                border: "none", borderRadius: "12px", cursor: loading ? "not-allowed" : "pointer",
                fontSize: "1.1rem", fontWeight: 700,
                color: loading ? "#94a3b8" : "#0f172a",
                transition: "all 0.3s",
                transform: loading ? "none" : "translateY(0)",
              }}>
              {loading ? "⏳ Analyse en cours..." : "🔍 Analyser l image"}
            </button>
          )}

          {/* Erreur */}
          {error && (
            <div style={{
              marginTop: "1rem", padding: "1rem", background: "rgba(239,68,68,0.1)",
              border: "1px solid #ef4444", borderRadius: "12px", color: "#ef4444"
            }}>
              ❌ {error}
            </div>
          )}

          {/* Varietes */}
          <div style={{ marginTop: "1.5rem" }}>
            <p style={{ color: "#64748b", fontSize: "0.85rem", marginBottom: "0.75rem" }}>VARIETES SUPPORTEES</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {Object.entries(CLASSES_INFO).filter(([k]) => k !== "Inconnu - pas du riz").map(([cls, info]) => (
                <div key={cls} style={{
                  display: "flex", alignItems: "center", gap: "0.4rem",
                  background: `${info.color}15`, border: `1px solid ${info.color}40`,
                  borderRadius: "20px", padding: "0.3rem 0.8rem",
                  fontSize: "0.85rem",
                }}>
                  <span>{info.emoji}</span>
                  <span style={{ color: info.color, fontWeight: 500 }}>{cls}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Zone Résultats */}
        {result && info && (
          <div>
            
            {/* Résultat principal */}
            <div style={{
              background: `linear-gradient(135deg, ${info.color}20, ${info.color}05)`,
              border: `1px solid ${info.color}40`,
              borderRadius: "16px", padding: "1.5rem", marginBottom: "1rem",
              backdropFilter: "blur(10px)",
            }}>
              <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>{info.emoji}</div>
              <h2 style={{ fontSize: "2rem", fontWeight: 800, color: info.color }}>
                {result.classe}
              </h2>
              <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>{info.desc}</p>
              
              {/* Barre de confiance */}
              <div style={{ marginTop: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                  <span style={{ color: "#64748b", fontSize: "0.85rem" }}>Confiance</span>
                  <span style={{ color: info.color, fontWeight: 700, fontSize: "1.1rem" }}>
                    {result.confiance}%
                  </span>
                </div>
                <div style={{ background: "#1e293b", borderRadius: "10px", height: "10px" }}>
                  <div style={{
                    height: "100%", borderRadius: "10px",
                    width: `${result.confiance}%`,
                    background: `linear-gradient(90deg, ${info.color}, ${info.color}aa)`,
                    transition: "width 1s ease",
                  }} />
                </div>
              </div>
            </div>

            {/* Probabilités */}
            <div style={{
              background: "rgba(30,41,59,0.7)", borderRadius: "16px",
              padding: "1.2rem", marginBottom: "1rem",
              border: "1px solid #334155",
            }}>
              <p style={{ color: "#64748b", fontSize: "0.85rem", marginBottom: "0.75rem" }}>PROBABILITES PAR CLASSE</p>
              {Object.entries(result.probabilites)
                .sort((a,b) => b[1]-a[1])
                .map(([cls, prob]) => (
                <div key={cls} style={{ marginBottom: "0.6rem" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.2rem" }}>
                    <span style={{ fontSize:"0.85rem", color: CLASSES_INFO[cls]?.color || "#94a3b8" }}>
                      {CLASSES_INFO[cls]?.emoji} {cls}
                    </span>
                    <span style={{ fontSize:"0.85rem", fontWeight:600, color:"#f1f5f9" }}>{prob}%</span>
                  </div>
                  <div style={{ background:"#0f172a", borderRadius:"6px", height:"6px" }}>
                    <div style={{
                      height:"100%", borderRadius:"6px",
                      width:`${prob}%`,
                      background: CLASSES_INFO[cls]?.color || "#4ade80",
                      transition:"width 0.8s ease",
                    }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Grad-CAM */}
            {result.gradcam && (
              <div style={{
                background: "rgba(30,41,59,0.7)", borderRadius: "16px",
                padding: "1.2rem", border: "1px solid #334155",
              }}>
                <p style={{ color: "#64748b", fontSize: "0.85rem", marginBottom: "0.75rem" }}>
                  🔬 EXPLICABILITE — GRAD-CAM
                </p>
                <img
                  src={`data:image/jpeg;base64,${result.gradcam}`}
                  alt="Grad-CAM"
                  style={{ width:"100%", borderRadius:"10px", objectFit:"cover" }}
                />
                <p style={{ color:"#475569", fontSize:"0.75rem", marginTop:"0.5rem", textAlign:"center" }}>
                  Zones rouges = zones importantes pour la decision
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ textAlign:"center", marginTop:"3rem", color:"#334155", fontSize:"0.8rem" }}>
        Projet Deep Learning — Classification de Riz | Universite de Thies — UFR SET — MaRT2 | 2025-2026
      </div>
    </div>
  );
}

export default App;
