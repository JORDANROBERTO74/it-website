"use client";

import { useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Calculator, Menu, X } from "lucide-react";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const navbarOpacity = useTransform(scrollY, [0, 100], [0.8, 0.95]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      style={{ opacity: navbarOpacity }}
      className={`fixed top-0 z-50 w-full border-b transition-all duration-300 ${
        isScrolled
          ? "border-white/20 bg-slate-950/95 backdrop-blur-xl shadow-lg"
          : "border-white/10 bg-slate-950/80 backdrop-blur-xl"
      }`}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => scrollToSection("hero")}
        >
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            FractalGrid
          </span>
        </motion.div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {["Methodology", "Integrations", "Pricing"].map((item, index) => (
            <motion.button
              key={item}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => scrollToSection(item.toLowerCase())}
              className="relative text-sm text-muted-foreground transition-colors hover:text-white group"
            >
              {item}
              <motion.span
                className="absolute bottom-0 left-0 h-0.5 w-0 bg-cyan-400 group-hover:w-full transition-all duration-300"
                initial={false}
              />
            </motion.button>
          ))}
        </div>

        {/* Desktop CTA */}
        <motion.div className="hidden md:block">
          <Button
            onClick={() => scrollToSection("pricing")}
            variant="default"
            className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-white hover:from-cyan-400 hover:to-emerald-400 shadow-lg shadow-cyan-500/25 transition-all duration-300"
          >
            <Calculator className="mr-2 h-4 w-4" />
            Calculate Savings
          </Button>
        </motion.div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-white"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <motion.div
        initial={false}
        animate={{
          height: isMobileMenuOpen ? "auto" : 0,
          opacity: isMobileMenuOpen ? 1 : 0,
        }}
        className="overflow-hidden md:hidden border-t border-white/10 bg-slate-950/95"
      >
        <div className="container mx-auto px-4 py-4 space-y-3">
          {["Methodology", "Integrations", "Pricing"].map((item) => (
            <button
              key={item}
              onClick={() => scrollToSection(item.toLowerCase())}
              className="block w-full text-left text-sm text-muted-foreground hover:text-white transition-colors py-2"
            >
              {item}
            </button>
          ))}
          <Button
            onClick={() => scrollToSection("pricing")}
            variant="default"
            className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 text-white"
          >
            <Calculator className="mr-2 h-4 w-4" />
            Calculate Savings
          </Button>
        </div>
      </motion.div>
    </motion.nav>
  );
}
