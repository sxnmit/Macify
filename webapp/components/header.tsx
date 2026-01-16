"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"

// Smooth scroll function
const scrollToSection = (id: string) => {
  const element = document.getElementById(id)
  if (element) {
    const headerOffset = 100
    const elementPosition = element.getBoundingClientRect().top
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth"
    })
  }
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    scrollToSection(id)
    setMobileMenuOpen(false)
  }

  const handleComingSoon = () => {
    setModalOpen(true)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 py-4">
      <nav
        className={`max-w-5xl mx-auto flex items-center justify-between px-6 py-3 rounded-full border transition-all duration-300 ${scrolled
          ? "bg-background/80 backdrop-blur-xl border-border shadow-lg shadow-primary/5"
          : "bg-transparent border-transparent"
          }`}
      >
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Macify Logo"
            className="w-8 h-8 rounded-lg"
          />
          <span className="font-semibold text-lg text-foreground">Macify</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <a
            href="#features"
            onClick={(e) => handleNavClick(e, "features")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            onClick={(e) => handleNavClick(e, "how-it-works")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            How It Works
          </a>
          <a
            href="#roadmap"
            onClick={(e) => handleNavClick(e, "roadmap")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            Roadmap
          </a>
          <a
            href="#about"
            onClick={(e) => handleNavClick(e, "about")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            About
          </a>
        </div>

        <div className="hidden md:block">
          <Button
            size="sm"
            onClick={handleComingSoon}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-5"
          >
            Coming Soon
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-foreground"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 mx-auto max-w-5xl bg-card/95 backdrop-blur-xl rounded-2xl border border-border p-4">
          <div className="flex flex-col gap-3">
            <a
              href="#features"
              onClick={(e) => handleNavClick(e, "features")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 cursor-pointer"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={(e) => handleNavClick(e, "how-it-works")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 cursor-pointer"
            >
              How It Works
            </a>
            <a
              href="#roadmap"
              onClick={(e) => handleNavClick(e, "roadmap")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 cursor-pointer"
            >
              Roadmap
            </a>
            <a
              href="#about"
              onClick={(e) => handleNavClick(e, "about")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2 cursor-pointer"
            >
              About
            </a>
            <Button
              size="sm"
              onClick={handleComingSoon}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-full mt-2"
            >
              Coming Soon
            </Button>
          </div>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Coming Soon"
      >
        <p>
          Macify is coming soon! We&apos;re working hard to bring you a better way to navigate McMaster systems. Stay tuned!
        </p>
      </Modal>
    </header>
  )
}
