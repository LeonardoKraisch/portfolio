import { notFound } from "next/navigation";
import { AgentDemo } from "../../components/agent-demo.tsx";
import { dictionaries, isLang, LINKS } from "../../content/dictionary.ts";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = dictionaries[lang];
  const ids = lang === "pt"
    ? { projects: "projetos", experience: "experiencia", contact: "contato" }
    : { projects: "projects", experience: "experience", contact: "contact" };
  const a = t.projects.agendador;
  const p = t.projects.prostore;

  return (
    <>
      <a className="skip" href="#main">{t.nav.skip}</a>
      <header className="top">
        <a className="mark" href={`/${lang}`}>Leonardo Kraisch</a>
        <nav aria-label={lang === "pt" ? "Principal" : "Main"}>
          <a href={`#${ids.projects}`}>{t.nav.projects}</a>
          <a href={`#${ids.experience}`}>{t.nav.experience}</a>
          <a href={`#${ids.contact}`}>{t.nav.contact}</a>
          <a className="lang" href={t.nav.otherHref} hrefLang={lang === "pt" ? "en" : "pt-BR"}>{t.nav.other}</a>
        </nav>
      </header>

      <main id="main">
        <section className="hero">
          <p className="hero-name">{t.hero.name}</p>
          <h1>{t.hero.thesis}</h1>
          <p className="lede">{t.hero.lede}</p>
          <p className="hero-links">
            <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
            <a href={LINKS.linkedin} rel="me">LinkedIn</a>
            <a href={LINKS.github} rel="me">GitHub</a>
          </p>
        </section>

        <AgentDemo t={t.demo} />

        <section className="section" id={ids.projects} aria-labelledby="h-projects">
          <h2 id="h-projects">{t.projects.title}</h2>
          <div className="section-body">
            <article className="case">
              <header>
                <h3>{a.name}</h3>
                <p className="kicker">{a.kicker}</p>
                <p className="stack">{a.stack}</p>
              </header>
              <p>{a.problem}</p>
              <h4>{a.decisionTitle}</h4>
              <p>{a.decision}</p>
              <h4>{a.layersTitle}</h4>
              <ul>{a.layers.map((x) => <li key={x}>{x}</li>)}</ul>
              <h4>{a.evalTitle}</h4>
              <p>{a.eval}</p>
              <dl className="stats">
                {a.stats.map((s) => (
                  <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>
                ))}
              </dl>
              <h4>{a.learnedTitle}</h4>
              <p>{a.learned}</p>
              <p className="case-links">
                <a href={LINKS.agendadorSite}>{a.links.site}</a>
                <a href={LINKS.agendadorBot}>{a.links.bot}</a>
                <a href={LINKS.agendadorRepo}>{a.links.repo}</a>
              </p>
            </article>

            <article className="case">
              <header>
                <h3>{p.name}</h3>
                <p className="kicker">{p.kicker}</p>
                <p className="stack">{p.stack}</p>
              </header>
              <p>{p.intro}</p>
              <ul className="before-after">
                {p.items.map((x) => (
                  <li key={x.before}><del>{x.before}</del><span>{x.after}</span></li>
                ))}
              </ul>
              <p>{p.outro}</p>
              <p className="case-links">
                <a href={LINKS.prostoreSite}>{p.links.site}</a>
                <a href={LINKS.prostoreRepo}>{p.links.repo}</a>
              </p>
            </article>
          </div>
        </section>

        <section className="section" id={ids.experience} aria-labelledby="h-experience">
          <h2 id="h-experience">{t.experience.title}</h2>
          <div className="section-body">
            {t.experience.jobs.map((job) => (
              <article className="job" key={job.org}>
                <h3>{job.org} <span className="muted">· {job.place}</span></h3>
                <ul className="roles">
                  {job.roles.map((r) => (
                    <li key={r.title}><span>{r.title}</span><span className="muted">{r.period}</span></li>
                  ))}
                </ul>
                <ul>{job.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              </article>
            ))}
            <h3 className="edu-title">{t.experience.educationTitle}</h3>
            <ul className="plain">{t.experience.education.map((e) => <li key={e}>{e}</li>)}</ul>
            <p className="muted">{t.experience.languages}</p>
          </div>
        </section>

        <section className="section" id={ids.contact} aria-labelledby="h-contact">
          <h2 id="h-contact">{t.contact.title}</h2>
          <div className="section-body">
            <p className="contact-text">{t.contact.text}</p>
            <ul className="contact-list">
              <li><span className="muted">{t.contact.email}</span><a href={`mailto:${LINKS.email}`}>{LINKS.email}</a></li>
              <li><span className="muted">{t.contact.linkedin}</span><a href={LINKS.linkedin}>in/leonardoaugustokraisch</a></li>
              <li><span className="muted">{t.contact.github}</span><a href={LINKS.github}>LeonardoKraisch</a></li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="foot">
        <p>{t.contact.footer} <a href={LINKS.portfolioRepo}>{t.contact.source}</a></p>
      </footer>
    </>
  );
}
