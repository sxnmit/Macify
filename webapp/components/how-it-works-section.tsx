import { Download, MousePointer, Sparkles } from "lucide-react"

const steps = [
  {
    step: "01",
    icon: Download,
    title: "Install the Extension",
    description: "A quick setup that takes less than a minute.",
  },
  {
    step: "02",
    icon: MousePointer,
    title: "Use Shortcuts",
    description: "Access Mosaic, OSCARplus, and more from anywhere.",
  },
  {
    step: "03",
    icon: Sparkles,
    title: "Receive Guidance",
    description: "Get helpful prompts once inside institutional systems.",
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-32 md:py-40 bg-card relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="mb-20">
          <p className="text-sm font-medium text-primary uppercase tracking-[0.2em] mb-4">Simple Process</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground">How It Works</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-12 lg:gap-16">
          {steps.map((item, index) => (
            <div key={index} className="relative">
              {/* Large step number */}
              <span className="text-8xl md:text-9xl font-bold text-primary/10 absolute -top-8 -left-4 select-none">
                {item.step}
              </span>
              <div className="relative pt-16">
                <div className="w-14 h-14 rounded-xl bg-secondary border border-border flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Privacy note */}
        <div className="mt-20 flex justify-center">
          <div className="inline-flex items-center gap-3 px-6 py-4 rounded-full bg-secondary/50 border border-border">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <p className="text-sm text-muted-foreground">
              <span className="text-foreground font-medium">Privacy Note:</span> Macify works without accessing
              credentials or bypassing security.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
