import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";

/** ```github block: "owner/name" on the first line, a description below. */
const RepoCard: React.FC<{ source: string }> = ({ source }) => {
  const [repo, ...description] = source.split("\n");
  const [owner, name] = repo.split("/");

  return (
    <a
      href={`https://github.com/${repo}`}
      target="_blank"
      rel="noopener"
      className="group my-7 flex items-center gap-5 rounded-lg border bg-card p-5 transition-colors hover:border-brand"
    >
      <FaGithub aria-hidden className="h-10 w-10 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block break-words text-xl">
          <span className="text-muted-foreground">{owner}/</span>
          <span className="font-semibold">{name}</span>
        </span>
        <span className="mt-0.5 block text-base text-muted-foreground">{description.join(" ")}</span>
      </span>
      <ArrowUpRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-ink" />
    </a>
  );
};

export default RepoCard;
