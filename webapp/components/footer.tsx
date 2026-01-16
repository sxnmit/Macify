"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Download, Sparkles, Zap } from "lucide-react"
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

export function Footer() {
  const [modalOpen, setModalOpen] = useState(false)
  const [contactModalOpen, setContactModalOpen] = useState(false)
  const [installModalOpen, setInstallModalOpen] = useState(false)

  const handleInstall = () => {
    setInstallModalOpen(true)
  }

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    scrollToSection(id)
  }

  const handleContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setContactModalOpen(true)
  }
  return (
    <footer className="relative">
      {/* CTA Section */}
      <section className="py-32 md:py-40 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl animate-glow" />
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl animate-glow" style={{ animationDelay: "1s" }} />
        </div>

        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border mb-8">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Available Now</span>
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground mb-6 text-balance leading-tight tracking-tight">
            Start Navigating McMaster
            <br className="mb-2" />
            <span className="text-primary">More Clearly Today</span>
          </h2>
          <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            Install the Macify extension and get instant access to shortcuts, navigation helpers, and a smoother experience with McMaster systems.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Button
              size="lg"
              onClick={handleInstall}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-10 h-14 text-base font-medium group"
            >
              <Download className="mr-2 w-5 h-5" />
              Install Extension
              <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => scrollToSection("how-it-works")}
              className="rounded-full px-8 h-14 text-base border-border hover:bg-card bg-transparent text-foreground"
            >
              Learn How It Works
            </Button>
          </div>

          {/* Feature highlights */}
          <div className="grid sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-card/50 border border-border/50">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Quick Access</h3>
              <p className="text-sm text-muted-foreground text-center">Navigate to any McMaster platform from anywhere</p>
            </div>
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-card/50 border border-border/50">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Smart Shortcuts</h3>
              <p className="text-sm text-muted-foreground text-center">Jump directly to Job Board, Events, and more</p>
            </div>
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-card/50 border border-border/50">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <ArrowRight className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Easy Setup</h3>
              <p className="text-sm text-muted-foreground text-center">Install in seconds, start using immediately</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer bar */}
      <div className="border-t border-border">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Macify Logo"
                className="w-7 h-7 rounded-lg"
              />
              <span className="font-semibold text-foreground">Macify</span>
            </div>

            <nav className="flex items-center gap-8">
              <a
                href="#about"
                onClick={(e) => handleNavClick(e, "about")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                About
              </a>
              <a
                href="#roadmap"
                onClick={(e) => handleNavClick(e, "roadmap")}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Vision
              </a>
              <a
                href="#"
                onClick={handleContact}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Contact
              </a>
            </nav>
          </div>

          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              Macify is an independent student-led project and is not an official McMaster University product.
            </p>
          </div>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Coming Soon"
      >
        <p>
          Macify is coming soon! We&apos;re working hard to bring you a better way to navigate McMaster systems. Stay tuned!
        </p>
      </Modal>

      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title="Contact Us"
      >
        <p>
          Contact us at: <strong>contact@macify.ca</strong>
        </p>
        <p className="mt-4">
          We&apos;d love to hear from you!
        </p>
      </Modal>

      <Modal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        title="Install Macify Extension"
      >
        <div className="space-y-4">
          <p className="text-foreground font-medium">Follow these simple steps:</p>
          <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
            <li>Open Chrome and navigate to <code className="bg-secondary px-2 py-1 rounded text-xs">chrome://extensions/</code></li>
            <li>Enable &quot;Developer mode&quot; (toggle in the top right)</li>
            <li>Click &quot;Load unpacked&quot; and select the Macify extension folder</li>
            <li>Start using Macify right away!</li>
          </ol>
          <p className="pt-2 text-sm text-muted-foreground">
            The extension will appear in your Chrome toolbar and you can start navigating McMaster systems more easily.
          </p>
        </div>
      </Modal>
    </footer>
  )
}
