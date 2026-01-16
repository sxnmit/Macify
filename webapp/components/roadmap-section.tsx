import { GraduationCap, FileText, Settings, Layout } from "lucide-react"

const roadmapItems = [
  {
    icon: GraduationCap,
    title: "Academic Planning Tools",
    description: "GPA projection from user-provided transcripts",
  },
  {
    icon: FileText,
    title: "Resume & Cover Letter Support",
    description: "Tools to help craft professional documents",
  },
  {
    icon: Settings,
    title: "Personalized Workflows",
    description: "Customizable quick actions for your needs",
  },
  {
    icon: Layout,
    title: "Companion Dashboard",
    description: "A central hub for student-owned tools",
  },
]

export function RoadmapSection() {
  return (
    <section id="roadmap" className="py-32 md:py-40 relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-20">
          <p className="text-sm font-medium text-primary uppercase tracking-[0.2em] mb-4">Future Vision</p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground">What We&apos;re Building</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {roadmapItems.map((item, index) => (
            <div
              key={index}
              className="group flex items-start gap-5 p-6 rounded-xl bg-card/50 border border-border/50 hover:border-border hover:bg-card transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <item.icon className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center text-sm text-muted-foreground italic">
          These features are part of Macify&apos;s planned roadmap and are under active exploration.
        </p>
      </div>
    </section>
  )
}
