import { useState, useEffect } from "react";
import { Show } from "@/entities/Show";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const IMAGES = {
  logo: "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395526-1ec5ae44/png_logo_adolescentes_show.png",
  grupal1: "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395532-84d17e1d/grupal_1.png",
  grupal2: "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395537-d06726f1/grupal_2.png",
  grupal3: "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395540-7e1e4755/grupal_3.png",
  grupal4: "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395531-f7e60ce6/grupal_4.png",
  arte1: "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395527-ed5a9da2/arte_de_regalo_2.jpg",
  arte2: "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395541-923d43d1/arte_de_regalo_1.jpg",
};

const LINKS = {
  tiktok: "https://www.tiktok.com/@adolescentesshow",
  instagram: "https://www.instagram.com/adolescentes_show",
  facebook: "https://www.facebook.com/share/1DTnTdnM8X",
  spotify: "https://open.spotify.com/artist/4GO5BCr8a4vFcFK6lCZ7rb",
  youtube: "https://www.youtube.com/@adolescentesshow",
  whatsapp: "https://wa.me/59171014850",
};

const VIDEOS = [
  { id: "VJ3HBPSVgnw", title: "Adolescentes Show - Video Oficial 1" },
  { id: "qSkkBnmAbEY", title: "Adolescentes Show - Video Oficial 2" },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [showsPublicos, setShowsPublicos] = useState([]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    // Cargar shows públicos
    Show.filter({ es_publico: true }, "fecha", 20)
      .then(shows => setShowsPublicos(shows.filter(s => s.estado !== "Cancelado" && new Date(s.fecha) >= new Date())))
      .catch(() => {});
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const galleryImages = [
    { src: IMAGES.grupal1, alt: "Adolescentes Show - Foto 1" },
    { src: IMAGES.grupal2, alt: "Adolescentes Show - Foto 2" },
    { src: IMAGES.grupal3, alt: "Adolescentes Show - Foto 3" },
    { src: IMAGES.grupal4, alt: "Adolescentes Show - Foto 4" },
    { src: IMAGES.arte1, alt: "Arte de Regalo 1" },
    { src: IMAGES.arte2, alt: "Arte de Regalo 2" },
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
        * { font-family: 'Inter', sans-serif; }
        html { scroll-behavior: smooth; }
        .neon-text { text-shadow: 0 0 10px #00e5ff, 0 0 20px #00e5ff; }
        .neon-border { box-shadow: 0 0 15px rgba(0,229,255,0.4); }
        .gradient-gold { background: linear-gradient(135deg, #f59e0b, #ef4444, #f97316); }
        .hero-bg { background: radial-gradient(ellipse at center, #1a0a2e 0%, #000 70%); }
        .section-dark { background: linear-gradient(180deg, #0a0a0a 0%, #111 100%); }
        .card-glow:hover { box-shadow: 0 0 25px rgba(0,229,255,0.3); transform: translateY(-4px); transition: all 0.3s ease; }
        .nav-link { position: relative; }
        .nav-link::after { content: ''; position: absolute; bottom: -2px; left: 0; width: 0; height: 2px; background: #f97316; transition: width 0.3s; }
        .nav-link:hover::after { width: 100%; }
        .whatsapp-float { position: fixed; bottom: 24px; right: 24px; z-index: 1000; }
        .video-container { position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px; }
        .video-container iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
        .lightbox { position: fixed; inset: 0; background: rgba(0,0,0,0.95); z-index: 9999; display: flex; align-items: center; justify-content: center; }
      `}</style>

      {/* ===== NAVBAR ===== */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-black/95 backdrop-blur-md shadow-lg shadow-cyan-500/10" : "bg-transparent"}`}>
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <button onClick={() => scrollTo("inicio")} className="flex items-center space-x-2">
            <img src={IMAGES.logo} alt="Adolescentes Show" className="h-10 w-10 object-contain" />
            <span className="text-lg font-bold text-white hidden sm:block">Adolescentes Show</span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {["inicio","nosotros","musica","shows","galeria","contacto"].map(s => (
              <button key={s} onClick={() => scrollTo(s)} className="nav-link capitalize text-gray-300 hover:text-white transition">
                {s === "musica" ? "Música" : s === "galeria" ? "Galería" : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
            <Link to={createPageUrl("Dashboard")} className="text-gray-500 hover:text-gray-300 text-xs transition border border-white/10 px-3 py-1.5 rounded-full">
              🔐 Portal
            </Link>
            <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer"
              className="gradient-gold px-4 py-2 rounded-full text-white font-semibold text-sm hover:opacity-90 transition">
              📲 Contrátanos
            </a>
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden text-white text-2xl" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-black/98 px-4 py-4 space-y-3 border-t border-cyan-500/20">
            {["inicio","nosotros","musica","shows","galeria","contacto"].map(s => (
              <button key={s} onClick={() => scrollTo(s)} className="block w-full text-left py-2 text-gray-300 hover:text-cyan-400 transition capitalize">
                {s === "musica" ? "Música" : s === "galeria" ? "Galería" : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
            <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer"
              className="block w-full text-center gradient-gold px-4 py-2 rounded-full text-white font-semibold">
              📲 Contrátanos por WhatsApp
            </a>
          </div>
        )}
      </nav>

      {/* ===== HERO ===== */}
      <section id="inicio" className="relative min-h-screen flex items-center justify-center overflow-hidden hero-bg">
        {/* Background image */}
        <div className="absolute inset-0">
          <img src={IMAGES.grupal2} alt="Adolescentes Show" className="w-full h-full object-cover object-top opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/80" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <img src={IMAGES.logo} alt="Logo Adolescentes Show" className="w-48 md:w-64 mx-auto mb-6 drop-shadow-2xl" />
          <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
            <span className="text-transparent bg-clip-text gradient-gold">ADOLESCENTES</span>
            <br />
            <span className="neon-text text-cyan-400">SHOW</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Música que emociona, shows que se recuerdan para siempre
          </p>

          {/* Social links hero */}
          <div className="flex justify-center flex-wrap gap-3 mb-8">
            <a href={LINKS.tiktok} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 bg-black/60 border border-white/20 px-4 py-2 rounded-full hover:border-cyan-400 hover:text-cyan-400 transition text-sm font-medium">
              🎵 TikTok
            </a>
            <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 bg-black/60 border border-white/20 px-4 py-2 rounded-full hover:border-pink-400 hover:text-pink-400 transition text-sm font-medium">
              📸 Instagram
            </a>
            <a href={LINKS.facebook} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 bg-black/60 border border-white/20 px-4 py-2 rounded-full hover:border-blue-400 hover:text-blue-400 transition text-sm font-medium">
              👍 Facebook
            </a>
            <a href={LINKS.spotify} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 bg-black/60 border border-white/20 px-4 py-2 rounded-full hover:border-green-400 hover:text-green-400 transition text-sm font-medium">
              🎧 Spotify
            </a>
            <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 bg-black/60 border border-white/20 px-4 py-2 rounded-full hover:border-red-400 hover:text-red-400 transition text-sm font-medium">
              ▶️ YouTube
            </a>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer"
              className="gradient-gold px-8 py-3 rounded-full text-white font-bold text-lg hover:opacity-90 transition shadow-lg">
              📲 Contrátanos
            </a>
            <button onClick={() => scrollTo("musica")}
              className="border-2 border-cyan-400 text-cyan-400 px-8 py-3 rounded-full font-bold text-lg hover:bg-cyan-400 hover:text-black transition neon-border">
              🎵 Escuchar Música
            </button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce text-gray-400 text-2xl">↓</div>
      </section>

      {/* ===== NOSOTROS ===== */}
      <section id="nosotros" className="py-20 section-dark">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              <span className="text-transparent bg-clip-text gradient-gold">Sobre</span>{" "}
              <span className="neon-text text-cyan-400">Nosotros</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full" />
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
            <div>
              <h3 className="text-2xl font-bold mb-4 text-orange-400">Nuestra Historia</h3>
              <p className="text-gray-300 mb-4 leading-relaxed">
                <strong className="text-white">Adolescentes Show</strong> es un grupo musical boliviano con una trayectoria llena de pasión, energía y dedicación. Desde nuestros inicios, nos hemos dedicado a crear música que conecta con el público y a ofrecer shows de la más alta calidad.
              </p>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Con más de <strong className="text-cyan-400">26,500 seguidores en TikTok</strong> y una presencia creciente en todas las plataformas digitales, nuestro equipo es la clave del éxito en cada presentación.
              </p>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="text-3xl font-black text-orange-400">26.5K</div>
                  <div className="text-xs text-gray-400 mt-1">Seguidores TikTok</div>
                </div>
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="text-3xl font-black text-cyan-400">165K</div>
                  <div className="text-xs text-gray-400 mt-1">Likes TikTok</div>
                </div>
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="text-3xl font-black text-pink-400">7</div>
                  <div className="text-xs text-gray-400 mt-1">Integrantes</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <img src={IMAGES.grupal3} alt="Adolescentes Show" className="rounded-xl w-full h-48 object-cover object-top card-glow cursor-pointer" onClick={() => setLightboxImg(IMAGES.grupal3)} />
              <img src={IMAGES.grupal4} alt="Adolescentes Show" className="rounded-xl w-full h-48 object-cover object-top card-glow cursor-pointer" onClick={() => setLightboxImg(IMAGES.grupal4)} />
              <img src={IMAGES.grupal1} alt="Adolescentes Show" className="rounded-xl w-full h-48 object-cover object-top col-span-2 card-glow cursor-pointer" onClick={() => setLightboxImg(IMAGES.grupal1)} />
            </div>
          </div>
        </div>
      </section>

      {/* ===== MÚSICA ===== */}
      <section id="musica" className="py-20 bg-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              <span className="text-transparent bg-clip-text gradient-gold">Nuestra</span>{" "}
              <span className="neon-text text-cyan-400">Música</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full" />
            <p className="text-gray-400 mt-4">Mira nuestros últimos videos oficiales</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-10">
            {VIDEOS.map((video) => (
              <div key={video.id} className="card-glow rounded-xl overflow-hidden border border-white/10">
                <div className="video-container">
                  <iframe
                    src={`https://www.youtube.com/embed/${video.id}?rel=0&modestbranding=1`}
                    title={video.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="p-4 bg-white/5">
                  <p className="text-sm text-gray-300 font-medium">{video.title}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Spotify & YouTube buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={LINKS.spotify} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 bg-green-500 hover:bg-green-400 px-8 py-3 rounded-full font-bold text-black transition">
              🎧 Escuchar en Spotify
            </a>
            <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 bg-red-600 hover:bg-red-500 px-8 py-3 rounded-full font-bold text-white transition">
              ▶️ Ver en YouTube
            </a>
          </div>
        </div>
      </section>

      {/* ===== SHOWS ===== */}
      <section id="shows" className="py-20 section-dark">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              <span className="text-transparent bg-clip-text gradient-gold">Próximos</span>{" "}
              <span className="neon-text text-cyan-400">Shows</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full" />
          </div>

          {showsPublicos.length === 0 ? (
            <div className="text-center max-w-xl mx-auto">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-10 card-glow">
                <div className="text-5xl mb-4">🎤</div>
                <h3 className="text-xl font-bold text-white mb-2">¡Próximamente!</h3>
                <p className="text-gray-400 mb-6">Estamos preparando nuevas fechas. ¡Contáctanos para tu evento!</p>
                <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer"
                  className="inline-block gradient-gold px-8 py-3 rounded-full text-white font-bold hover:opacity-90 transition">
                  📲 Contrátanos
                </a>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {showsPublicos.map((show, i) => (
                <div key={show.id || i} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden card-glow">
                  <div className="bg-gradient-to-r from-gray-900 to-black p-4 flex justify-between items-center border-b border-white/10">
                    <span className="text-xl font-bold text-white">
                      {show.fecha ? new Date(show.fecha + "T00:00:00").toLocaleDateString("es-BO", { day: "numeric", month: "long" }) : "Por confirmar"}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold text-black ${show.estado === "Confirmado" ? "bg-green-500" : "bg-yellow-500"}`}>{show.estado}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-1 text-white">{show.lugar}</h3>
                    <p className="text-gray-400 mb-4 text-sm">📍 {show.ciudad}</p>
                    {show.hora && <p className="text-gray-300 text-sm">🕐 {show.hora}</p>}
                    {show.direccion && <p className="text-gray-500 text-xs mt-1">📌 {show.direccion}</p>}
                  </div>
                </div>
              ))}
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden card-glow">
                <div className="bg-gradient-to-r from-gray-900 to-black p-4 border-b border-white/10">
                  <span className="text-xl font-bold text-white">¿Tu evento?</span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-1 text-white">Contrátanos</h3>
                  <p className="text-gray-400 mb-4 text-sm">📍 Donde nos necesites</p>
                  <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer"
                    className="block text-center gradient-gold px-4 py-2 rounded-full text-white font-bold text-sm hover:opacity-90 transition">
                    📲 Contrátanos
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== GALERÍA ===== */}
      <section id="galeria" className="py-20 bg-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              <span className="text-transparent bg-clip-text gradient-gold">Nuestra</span>{" "}
              <span className="neon-text text-cyan-400">Galería</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {galleryImages.map((img, i) => (
              <div key={i} className="relative overflow-hidden rounded-xl cursor-pointer group card-glow"
                onClick={() => setLightboxImg(img.src)}>
                <img src={img.src} alt={img.alt}
                  className="w-full h-48 md:h-64 object-cover object-top group-hover:scale-110 transition duration-500" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition duration-300 flex items-center justify-center">
                  <span className="text-white text-3xl opacity-0 group-hover:opacity-100 transition">🔍</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CONTACTO ===== */}
      <section id="contacto" className="py-20 section-dark">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-black mb-4">
              <span className="text-transparent bg-clip-text gradient-gold">Contáctanos</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full" />
            <p className="text-gray-400 mt-4">¿Quieres contratarnos para tu evento? ¡Escríbenos!</p>
          </div>

          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-10 card-glow">
              <img src={IMAGES.logo} alt="Logo" className="w-24 mx-auto mb-6" />
              <h3 className="text-2xl font-bold mb-2 text-white">Adolescentes Show</h3>
              <p className="text-gray-400 mb-8">Disponibles para bodas, quinceañeros, eventos corporativos y más</p>

              <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-green-500 hover:bg-green-400 px-10 py-4 rounded-full text-black font-black text-xl transition shadow-lg shadow-green-500/30 mb-6">
                📲 WhatsApp: +591 71014850
              </a>

              <div className="flex justify-center gap-6 mt-6 text-3xl">
                <a href={LINKS.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 transition" title="TikTok">🎵</a>
                <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-pink-400 transition" title="Instagram">📸</a>
                <a href={LINKS.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 transition" title="Facebook">👍</a>
                <a href={LINKS.spotify} target="_blank" rel="noopener noreferrer" className="hover:text-green-400 transition" title="Spotify">🎧</a>
                <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-red-400 transition" title="YouTube">▶️</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-black border-t border-white/10 py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <img src={IMAGES.logo} alt="Logo" className="h-12 w-12 object-contain" />
              <div>
                <div className="font-black text-white text-lg">Adolescentes Show</div>
                <div className="text-gray-500 text-xs">Música que emociona</div>
              </div>
            </div>

            {/* Social links */}
            <div className="flex flex-wrap justify-center gap-3">
              <a href={LINKS.tiktok} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm transition hover:border-cyan-400 hover:text-cyan-400">
                🎵 TikTok
              </a>
              <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm transition hover:border-pink-400 hover:text-pink-400">
                📸 Instagram
              </a>
              <a href={LINKS.facebook} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm transition hover:border-blue-400 hover:text-blue-400">
                👍 Facebook
              </a>
              <a href={LINKS.spotify} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm transition hover:border-green-400 hover:text-green-400">
                🎧 Spotify
              </a>
              <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full text-sm transition hover:border-red-400 hover:text-red-400">
                ▶️ YouTube
              </a>
              <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 px-4 py-2 rounded-full text-sm text-green-400 transition">
                📲 WhatsApp
              </a>
            </div>
          </div>

          <div className="border-t border-white/10 mt-8 pt-6 text-center text-gray-600 text-sm">
            © 2026 Adolescentes Show. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      {/* ===== WHATSAPP FLOAT BUTTON ===== */}
      <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer"
        className="whatsapp-float w-14 h-14 bg-green-500 hover:bg-green-400 rounded-full flex items-center justify-center text-2xl shadow-lg shadow-green-500/40 transition hover:scale-110"
        title="Contáctanos por WhatsApp">
        📲
      </a>

      {/* ===== LIGHTBOX ===== */}
      {lightboxImg && (
        <div className="lightbox" onClick={() => setLightboxImg(null)}>
          <div className="relative max-w-4xl max-h-screen p-4">
            <img src={lightboxImg} alt="Galería" className="max-w-full max-h-[90vh] object-contain rounded-xl" />
            <button onClick={() => setLightboxImg(null)}
              className="absolute top-2 right-2 bg-black/80 text-white w-10 h-10 rounded-full text-xl hover:bg-white/20 transition">
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}