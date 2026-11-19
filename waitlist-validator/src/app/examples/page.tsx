import type { Metadata } from "next";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import PromptBox from "@/components/marketing/PromptBox";
import { SAMEFACE_BRAND } from "@/config/sameface";

export const metadata: Metadata = {
  title: "Cartoon Series Examples — Sameface Studio",
  description:
    "Explore cartoon series created with Sameface. See how Character Lock keeps the same face identical across multi-scene episodes.",
  alternates: { canonical: `${SAMEFACE_BRAND.url}/examples` },
};

const EXAMPLES = [
  {
    id: "pip-bear",
    title: "The Adventures of Pip The Aviator",
    category: "Kids Series & Bedtime Stories",
    characterName: "Pip The Bear",
    style: "Pixar 3D Style",
    episodesCount: "12 Episodes",
    aspectRatio: "16:9 Widescreen",
    summary: "A curious little bear who builds flying contraptions to visit constellations and deliver letters to the stars.",
    scenes: [
      { num: 1, label: "Workshop Planning", desc: "Pip studying vintage astronomy maps under a warm desk lamp." },
      { num: 2, label: "Maiden Flight", desc: "Hovercraft lifting off above pine treetops into twilight fog." },
      { num: 3, label: "Cloud Kingdom", desc: "Landing on floating cotton clouds to meet the moonlight messenger." },
    ],
  },
  {
    id: "agent-fox",
    title: "Agent Rusty: The City Hustle",
    category: "YouTube Shorts Comedy",
    characterName: "Rusty The Street Fox",
    style: "Modern 2D Vector",
    episodesCount: "24 Shorts",
    aspectRatio: "9:16 Vertical",
    summary: "Fast-talking street fox who tries everyday modern human jobs (barista, rideshare driver, programmer) with hilarious results.",
    scenes: [
      { num: 1, label: "The Interview", desc: "Rusty adjusting a miniature necktie, trying to look professional." },
      { num: 2, label: "Kitchen Chaos", desc: "Espresso machine overflowing while Rusty frantically presses buttons." },
      { num: 3, label: "The Review", desc: "Customer giving 5 stars because 'the barista was genuinely cute'." },
    ],
  },
  {
    id: "prof-owl",
    title: "Quantum Physics for 5th Graders",
    category: "Education & Explainers",
    characterName: "Professor Hoot",
    style: "Claymation Stop-Motion",
    episodesCount: "8 Lessons",
    aspectRatio: "16:9 Landscape",
    summary: "An animated owl professor using giant foam props to explain atoms, gravity, black holes, and the speed of light.",
    scenes: [
      { num: 1, label: "Chalkboard Intro", desc: "Professor Hoot tapping a diagram of an atom with a wooden pointer." },
      { num: 2, label: "Microscopic Zoom", desc: "Hoot shrinking down to ride an orbiting electron like a roller coaster." },
      { num: 3, label: "Classroom Recap", desc: "Back at full size with feathers slightly ruffled from the speed of light." },
    ],
  },
];

export default function ExamplesPage() {
  return (
    <div className="min-h-screen bg-[#FFFDF8] dark:bg-[#0E0C1C] text-[#1F1B3A] dark:text-zinc-100 transition-colors">
      <SiteHeader />

      <main className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF5C93]/15 text-[#FF5C93] border-2 border-[#1F1B3A]/20 dark:border-white/20 font-heading font-black text-xs uppercase tracking-wider mb-4 shadow-[2px_2px_0px_0px_#1F1B3A]">
            ✨ Real Continuity In Action
          </span>
          <h1 className="text-4xl sm:text-6xl font-black font-heading text-[#1F1B3A] dark:text-white tracking-tight mb-4">
            Cartoon Series Examples
          </h1>
          <p className="text-base sm:text-lg text-[#1F1B3A]/70 dark:text-zinc-300 font-body leading-relaxed">
            See how creators design a character once and tell multi-episode stories where the character face remains 100% identical.
          </p>
        </div>

        {/* Examples List */}
        <div className="space-y-12 mb-20">
          {EXAMPLES.map((ex) => (
            <div
              key={ex.id}
              className="rounded-[36px] border-3 border-[#1F1B3A] dark:border-white/20 bg-white dark:bg-[#16132D] p-6 sm:p-10 shadow-[8px_8px_0px_0px_#1F1B3A] dark:shadow-[8px_8px_0px_0px_#6C4DFF]"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-[#1F1B3A]/10 dark:border-white/10">
                <div>
                  <span className="text-xs font-heading font-black text-[#6C4DFF] dark:text-[#FFC83D] uppercase tracking-wider">
                    {ex.category}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#1F1B3A] dark:text-white mt-1">
                    {ex.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 text-xs font-heading font-bold">
                  <span className="px-3 py-1 rounded-full bg-[#FFF4D6] dark:bg-white/10 border border-[#1F1B3A]/20 text-[#1F1B3A] dark:text-white">
                    {ex.style}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                    Preview mode
                  </span>
                </div>
              </div>

              <p className="text-sm font-body text-[#1F1B3A]/80 dark:text-zinc-300 mb-8 max-w-2xl leading-relaxed">
                {ex.summary}
              </p>

              {/* 3 Scenes Strip showing character continuity */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ex.scenes.map((sc) => (
                  <div
                    key={sc.num}
                    className="p-4 rounded-2xl border-2 border-[#1F1B3A] dark:border-white/15 bg-[#FFFDF8] dark:bg-black/30 shadow-[3px_3px_0px_0px_#1F1B3A]"
                  >
                    <div className="flex items-center justify-between text-xs font-heading font-black text-[#6C4DFF] dark:text-[#FFC83D] mb-2">
                      <span>SCENE {sc.num}</span>
                      <span className="text-[10px] text-zinc-500 font-mono">🔒 Face Locked</span>
                    </div>

                    <div className="w-full aspect-video rounded-xl bg-[#6C4DFF]/15 border border-[#1F1B3A]/20 flex items-center justify-center mb-3">
                      <img
                        src="/sameface-logo.svg"
                        alt={sc.label}
                        className="w-12 h-12 object-contain"
                      />
                    </div>

                    <h3 className="font-heading font-bold text-sm text-[#1F1B3A] dark:text-white mb-1">
                      {sc.label}
                    </h3>
                    <p className="text-xs font-body text-[#1F1B3A]/70 dark:text-zinc-300">
                      {sc.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Prompt Box to start creating */}
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#1F1B3A] dark:text-white mb-4">
            Inspired? Start Your Own Cartoon Series
          </h2>
          <p className="text-sm font-body text-[#1F1B3A]/70 dark:text-zinc-300 mb-8">
            Describe your idea below. Sameface locks your character on generation.
          </p>
          <PromptBox initialPrompt="A friendly detective dog solves garden mysteries..." />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
