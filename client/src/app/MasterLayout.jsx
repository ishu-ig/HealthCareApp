"use client";

import React, { useState, useEffect } from "react";
import { Provider } from "react-redux";
import Store from "../Redux/Store";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import AuthModal from "../Components/AuthModel";
import { ArrowUp } from "lucide-react";
import { AuthProvider, useAuth } from "../context/AuthContext";

// Renders the single global AuthModal — lives inside AuthProvider so it can read context
function GlobalAuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    setUser,
    checkAuth,
    authSuccessCallbackRef,
  } = useAuth() || {};

  return (
    <AuthModal
      isOpen={!!authModalOpen}
      onClose={closeAuthModal}
      initialMode={authModalMode || "login"}
      onSuccess={(userData) => {
        if (userData) {
          if (setUser) setUser(userData);
          if (checkAuth) checkAuth();
        }
        if (authSuccessCallbackRef?.current) {
          authSuccessCallbackRef.current(userData);
          authSuccessCallbackRef.current = null;
        }
        if (closeAuthModal) closeAuthModal();
      }}
    />
  );
}

export default function MasterLayout({ children }) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Provider store={Store}>
      <AuthProvider>
        <div className="min-h-screen overflow-x-hidden flex flex-col justify-between bg-white text-[#0B1F3F] selection:bg-[#06A3DA] selection:text-white">
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />

          {/* Global Auth Modal from Context */}
          <GlobalAuthModal />

          {/* Floating Scroll-to-Top Button */}
          {showScrollTop && (
            <button
              onClick={scrollToTop}
              className="fixed bottom-[148px] sm:bottom-[154px] right-4 sm:right-6 max-[479px]:right-5 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-tr from-[#06A3DA] to-[#0B1F3F] text-white shadow-xl shadow-[#06A3DA]/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}
        </div>
      </AuthProvider>
    </Provider>
  );
}
