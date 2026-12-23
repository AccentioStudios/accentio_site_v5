import { Avatar } from "@/excelsior";
import { AccentHeadline } from "../components/accent-headline";
import { ProfileIcon } from "../components/profile-icon";
import type { HomeCopy, TeamMember } from "@/feature/core/home/domain/entity/home.entity";

/** S11 · Equipo — the people behind the studio. */
export function S11Equipo({ team, copy }: { team: TeamMember[]; copy: HomeCopy["team"] }) {
  return (
    <section data-slide className="sb-slide sb-split sb-team sb-veil">
      <div className="sb-split-intro sb-team-intro">
        <AccentHeadline headline={copy.headline} />
        <p className="sb-lead">{copy.lead}</p>
      </div>
      <ul className="sb-split-main sb-team-list">
        {team.map((m) => (
          <li key={m.name} className="sb-member">
            <Avatar src={m.photo} alt="" size={64} />
            <div>
              <h3 className="sb-member-name">{m.name}</h3>
              <p className="sb-member-role">{m.role}</p>
              <p className="sb-member-bio">{m.bio}</p>
              <div className="sb-profiles">
                {m.profiles.map((p) => (
                  <a key={p.network} href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`${m.name}, ${p.network}`} className="sb-profile">
                    <ProfileIcon network={p.network} />
                  </a>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
