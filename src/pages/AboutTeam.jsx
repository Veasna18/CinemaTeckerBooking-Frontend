import { useEffect, useState } from "react";
import { mediaUrl } from "../utils/media";

const API = import.meta.env.VITE_API_URL;

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 8h3V4.2A11 11 0 0 0 13.8 4C11 4 9.2 5.7 9.2 8.7V11H6v4h3.2v7h4v-7h3.3l.5-4h-3.8V9.1c0-1 .3-1.1 1.8-1.1Z" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21.8 3.4 18.5 20c-.2 1.1-.9 1.4-1.8.9l-4.6-3.4-2.2 2.1c-.2.2-.5.4-.9.4l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.1 13.9l-4.5-1.4c-1-.3-1-1 .2-1.5L20.2 2.4c.8-.3 1.5.2 1.6 1Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.9c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.3c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86V21c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

export default function AboutTeam() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadTeam() {
      try {
        const response = await fetch(`${API}/Team.php`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || "Could not load team members.");
        }
        setTeam((data.team || []).map((member) => ({
          name: member.Name,
          role: member.Role,
          responsibility: member.Responsibility,
          imageURL: member.ImageURL,
          facebookURL: member.FacebookURL,
          telegramURL: member.TelegramURL,
          githubURL: member.GitHubURL,
          initials: String(member.Name || "")
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase(),
        })));
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadTeam();
    return () => controller.abort();
  }, []);

  return (
    <section className="page-section about-page">
      <div className="container">
        <div className="about-heading">
          <span className="about-eyebrow">CinemaTaket Team</span>
          <h1>Meet the team behind the experience</h1>
          <p>
            A dedicated team working together to create a simple and enjoyable
            cinema ticket booking experience.
          </p>
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}
        {loading && <p>Loading team members...</p>}
        {!loading && !error && team.length === 0 && (
          <p className="team-empty">No team members have been added yet.</p>
        )}

        <div className="team-grid">
          {team.map((member) => (
            <article className="team-card" key={member.name}>
              <div className="team-avatar">
                {member.imageURL ? (
                  <img
                    src={mediaUrl(member.imageURL)}
                    alt={member.name}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                      event.currentTarget.nextElementSibling?.removeAttribute("hidden");
                    }}
                  />
                ) : null}
                <span hidden={Boolean(member.imageURL)} aria-hidden="true">
                  {member.initials}
                </span>
              </div>
              <div className="team-card-body">
                <span className="team-role">{member.role}</span>
                <h2>{member.name}</h2>
                <p>{member.responsibility}</p>
                <div className="team-social-links" aria-label={`${member.name} social links`}>
                  {member.facebookURL && (
                    <a href={member.facebookURL} target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook">
                      <FacebookIcon />
                    </a>
                  )}
                  {member.telegramURL && (
                    <a href={member.telegramURL} target="_blank" rel="noreferrer" aria-label="Telegram" title="Telegram">
                      <TelegramIcon />
                    </a>
                  )}
                  {member.githubURL && (
                    <a href={member.githubURL} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
                      <GitHubIcon />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
