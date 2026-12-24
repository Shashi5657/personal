import { lazy, Suspense, useCallback, useState } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import Portfolio from "./components/Portfolio";
import Contact from "./components/Contact";
import ChatBot from "./components/ChatBot";
import Footer from "./components/Footer";
import Home from "./components/Home";
import About from "./components/About";
import AnimatedBackground from "./components/AnimatedBackground";
import CustomCursor from "./components/CustomCursor";
import Loader from "./components/Loader";

// The game is downloaded only when somebody wants to play.
const PlayMode = lazy(() => import("./components/PlayMode"));

function App() {
  const [chatOpen, setChatOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const stop = useCallback(() => setPlaying(false), []);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <Loader />
      <AnimatedBackground />
      <CustomCursor />

      <Navbar playing={playing} onPlay={() => setPlaying((on) => !on)} />

      <main className="relative z-10 w-full">
        <Home onOpenChat={() => setChatOpen(true)} />
        <About />
        <Skills />
        <Experience />
        <Portfolio />
        <Contact />
      </main>

      <div className={playing ? "hidden" : ""}>
        <ChatBot isOpen={chatOpen} setIsOpen={setChatOpen} />
      </div>
      <Suspense fallback={null}>{playing && <PlayMode onStop={stop} />}</Suspense>
      <Footer />
    </div>
  );
}

export default App;
