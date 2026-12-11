import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Layout } from "@/components/Layout";
import { Home } from "@/pages/Home";
import { GamePage } from "@/pages/GamePage";
import { QuizPlayer } from "@/pages/QuizPlayer";
import { NotFound } from "@/pages/NotFound";

export default function App() {
  const location = useLocation();

  // SPA route changes keep the old scroll offset otherwise, dumping people at
  // the footer of the next app. Reset only on pathname changes, not hash links.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <Layout>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/g/:slug" element={<GamePage />} />
            <Route path="/q/:payload" element={<QuizPlayer />} />
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}
