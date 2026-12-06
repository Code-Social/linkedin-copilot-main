import Link from "next/link";
import { LinkButton, PageHeader } from "@/components/ui";

const FEATURES = [
  {
    number: "01",
    title: "Capture ideas",
    description:
      "Save post ideas as they come to you, then organize them with categories, priorities, tags, notes, and planned dates.",
    href: "/ideas",
    link: "Explore ideas",
  },
  {
    number: "02",
    title: "Write with focus",
    description:
      "Turn an idea into a draft, shape your post, and keep an eye on its length and status as you work.",
    href: "/drafts",
    link: "View drafts",
  },
  {
    number: "03",
    title: "Plan your calendar",
    description:
      "Bring ideas and drafts together in one calendar so you can see what's coming up and keep your content organized.",
    href: "/calendar",
    link: "Open calendar",
  },
  {
    number: "04",
    title: "Understand your voice",
    description:
      "Use your own writing samples to explore patterns in your style, from sentence length to frequently used words.",
    href: "/voice",
    link: "Explore My Voice",
  },
];

const AUDIENCES = [
  "Creators building a professional presence",
  "Founders sharing what they're building",
  "Freelancers and independent professionals",
  "Marketers planning a consistent content workflow",
  "Students and job seekers sharing their learning",
  "Anyone who wants to write and plan more intentionally",
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About LinkedIn Copilot"
        subtitle="A calmer workspace for planning, writing, and organizing your LinkedIn content."
      />

      <section className="relative overflow-hidden rounded-2xl border border-line bg-paper-raised px-6 py-10 sm:px-10 sm:py-14">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Your ideas, in one place
          </p>
          <h2 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
            Make space for the ideas worth sharing.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-ink-soft sm:text-lg">
            LinkedIn Copilot helps you capture ideas, write and manage drafts,
            plan a content calendar, and learn from your past writing—all in
            one private workspace.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/ideas" variant="primary">
              Start with an idea <span aria-hidden="true">→</span>
            </LinkButton>
            <LinkButton href="/drafts">
              Explore your drafts
            </LinkButton>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 hidden h-64 w-64 rounded-full border-[32px] border-accent/5 sm:block"
        />
      </section>

      <section className="mt-12 grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Our mission
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-tight">
            Spend less time managing content. More time sharing what matters.
          </h2>
        </div>
        <div className="space-y-4 text-[15px] leading-7 text-ink-soft">
          <p>
            Good professional content often starts as a small thought: a
            lesson, a question, a project update, or an experience worth
            sharing. But ideas can get scattered across notes, unfinished
            drafts, and calendars.
          </p>
          <p>
            LinkedIn Copilot brings those pieces into a single workflow. Keep
            your ideas organized, develop them into posts, plan when to share
            them, and reflect on the writing you have already done.
          </p>
          <p>
            The goal is simple: make it easier to be thoughtful and consistent
            without adding another complicated process to your day.
          </p>
        </div>
      </section>

      <section className="mt-14">
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            What you can do
          </p>
          <h2 className="mt-2 font-serif text-3xl">A simple workflow, end to end.</h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            From the first spark of an idea to a more organized publishing plan,
            keep your content process together.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <article
              key={feature.number}
              className="rounded-xl border border-line bg-paper-raised p-5 sm:p-6"
            >
              <p className="text-xs font-semibold tabular-nums text-accent">
                {feature.number}
              </p>
              <h3 className="mt-4 font-serif text-2xl">{feature.title}</h3>
              <p className="mt-2 min-h-14 text-sm leading-6 text-ink-soft">
                {feature.description}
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

      <section className="mt-14 grid gap-8 rounded-2xl border border-line bg-paper-sunk/60 p-6 sm:p-8 md:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Who it's for
          </p>
          <h2 className="mt-2 font-serif text-3xl">
            For people with something to share.
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink-soft">
            Whether you're building a career, a business, or a community, a
            little structure can make showing up consistently feel easier.
          </p>
        </div>
        <ul className="grid content-start gap-3 text-sm text-ink-soft">
          {AUDIENCES.map((audience) => (
            <li key={audience} className="flex items-start gap-2.5">
              <span className="mt-0.5 text-accent" aria-hidden="true">✓</span>
              <span>{audience}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
          Built around your work
        </p>
        <h2 className="mt-2 font-serif text-3xl">Your workspace. Your data. Your voice.</h2>
        <div className="mt-4 max-w-3xl space-y-3 text-[15px] leading-7 text-ink-soft">
          <p>
            LinkedIn Copilot is designed as a personal content workspace, not
            an automated posting service. It does not generate AI-written
            posts, connect to LinkedIn, or publish on your behalf.
          </p>
          <p>
            There are no AI API keys or third-party social accounts to connect.
            Your content is stored in the database configured for your own
            deployment, so you can focus on developing ideas in your own voice.
          </p>
        </div>
      </section>

      <section className="mt-14 rounded-2xl bg-ink px-6 py-9 text-white sm:px-9">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">
          Ready when you are
        </p>
        <h2 className="mt-3 max-w-xl font-serif text-3xl leading-tight sm:text-4xl">
          Start with one idea. Build a habit that lasts.
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
          Capture what's on your mind and give your next post a place to grow.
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
            href="/drafts/new"
            className="inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10 hover:text-white"
          >
            Write a draft
          </Link>
        </div>
      </section>
    </>
  );
}
