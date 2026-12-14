import type { Metadata } from "next";
import Link from "next/link";
import { LinkButton, PageHeader } from "@/components/ui";
import "./test.css";

export const metadata: Metadata = {
  title: "Features | LinkedIn Copilot",
  description:
    "Explore the tools for capturing ideas, shaping drafts, planning content, and learning from your writing.",
};

const FEATURES = [
  {
    number: "01",
    icon: "✳",
    title: "AI-powered content ideation",
    status: "Planned",
    description:
      "Turn a rough thought, audience, or goal into angles worth exploring, with AI suggestions to help you get unstuck.",
    benefit: "Find a useful starting point faster, while the ideas remain yours to shape.",
    href: "/ideas",
    link: "Explore the idea bank",
  },
  {
    number: "02",
    icon: "↗",
    title: "Draft generation",
    status: "Planned",
    description:
      "Build an editable first draft from an idea, then refine the wording and make every post your own.",
    benefit: "Spend less time staring at a blank page and more time polishing what you want to say.",
    href: "/drafts",
    link: "Explore drafts",
  },
  {
    number: "03",
    icon: "◇",
    title: "An idea bank that stays useful",
    description:
      "Capture sparks as they come, then sort them with categories, tags, priorities, notes, and hooks.",
    benefit: "Keep good ideas from getting lost and know what to work on next.",
    href: "/ideas",
    link: "Open ideas",
  },
  {
    number: "04",
    icon: "▦",
    title: "Scheduling and calendar planning",
    description:
      "Give ideas and drafts target dates, then see upcoming work alongside unscheduled items in a monthly calendar.",
    benefit: "Make a realistic plan, spot open days, and keep your content moving at your pace.",
    href: "/calendar",
    link: "View the calendar",
  },
  {
    number: "05",
    icon: "◉",
    title: "Learn from your voice and samples",
    description:
      "Save past posts, mark the ones that sound most like you, and explore patterns in length, wording, and style.",
    benefit: "Use your own writing as a reference and keep new posts recognizably yours.",
    href: "/voice",
    link: "Explore My Voice",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <PageHeader
        title="Features"
        subtitle="A thoughtful home for the ideas, drafts, and plans behind your LinkedIn presence."
      />

      <section className="relative overflow-hidden rounded-2xl border border-line bg-paper-raised px-6 py-10 sm:px-10 sm:py-14">
        <div className="relative z-10 max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Your content, with room to grow
          </p>
          <h2 className="font-[aeonik] text-4xl leading-tight tracking-tight sm:text-5xl">
            From a passing thought to a plan you can follow.
          </h2>
          <p className="mt-5 max-w-2xl font-[machina] text-base leading-7 text-ink-soft sm:text-lg">
            Capture ideas, develop drafts, plan when to work on them, and learn
            from your own writing—all in one calm workspace. AI-assisted
            ideation and draft generation are planned additions; they are not
            available in the current app.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/ideas" variant="primary">
              Start with an idea <span aria-hidden="true">→</span>
            </LinkButton>
            <LinkButton href="/calendar">See the planning workflow</LinkButton>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-20 hidden h-64 w-64 rounded-full border-[32px] border-accent/5 sm:block"
        />
      </section>

      <section className="mt-12">
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Made for your workflow
          </p>
          <h2 className="mt-2 font-[aeonik] text-3xl">
            Everything has a place, from the first spark to the next post.
          </h2>
          <p className="mt-2 text-sm font-[machina] leading-6 text-ink-soft">
            Use the tools available today, and see what is planned for the
            product ahead.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <article
              key={feature.number}
              className="rounded-xl border border-line bg-paper-raised p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-paper-sunk text-lg text-accent"
                >
                  {feature.icon}
                </span>
                {feature.status && (
                  <span className="rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-ink-faint">
                    {feature.status}
                  </span>
                )}
              </div>
              <p className="mt-5 text-xs font-semibold tabular-nums text-accent">
                {feature.number}
              </p>
              <h3 className="mt-2 text-2xl font-[aeonik]">{feature.title}</h3>
              <p className="mt-2 text-sm font-[machina] leading-6 text-ink-soft">
                {feature.description}
              </p>
              <p className="mt-4 border-l-2 border-accent/30 pl-3 text-sm leading-6 font-[helvetica] text-ink">
                <span className="font-medium">The benefit:</span> {feature.benefit}
              </p>
              <Link
                href={feature.href}
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-ink underline decoration-line underline-offset-4 transition hover:decoration-ink"
              >
                {feature.link} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 font-[machina] grid gap-8 rounded-2xl border border-line bg-paper-sunk/60 p-6 sm:p-8 md:grid-cols-2 md:gap-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            A calmer content routine
          </p>
          <h2 className="mt-2 font-[aeonik] text-3xl">
            Less hunting. More intention.
          </h2>
        </div>
        <div className="space-y-5 text-sm font-[machina] leading-6 text-ink-soft">
          <div>
            <p className="font-semibold text-ink">Before</p>
            <p>
              Ideas live in scattered notes, drafts are hard to pick back up,
              and planning the next post becomes another task to remember.
            </p>
          </div>
          <div>
            <p className="font-semibold text-ink">With LinkedIn Copilot</p>
            <p>
              Keep ideas, works-in-progress, and target dates together. Refer
              back to your own writing when you want a reminder of what sounds
              like you.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-14 rounded-2xl bg-ink px-6 py-9 text-white sm:px-9">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
          Make your next post easier
        </p>
        <h2 className="mt-3 font-[aeonik] max-w-xl font-serif text-3xl leading-tight sm:text-4xl">
          Give your next good idea somewhere to go.
        </h2>
        <p className="mt-3 max-w-xl text-sm font-[machina] leading-6 text-white/70">
          Start with what is available now: collect an idea, turn it into a
          draft, and make a plan that works for you.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton
            href="/ideas"
            variant="secondary"
            className="border-white bg-white text-ink hover:bg-white/90"
          >
            Capture an idea <span aria-hidden="true">→</span>
          </LinkButton>
          <Link
            href="/about"
            className="inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10 hover:text-white"
          >
            About the workspace
          </Link>
        </div>
      </section>
    </>
  );
}
