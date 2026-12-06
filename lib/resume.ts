import type { Experience, Profile, Project } from "./types";
import { dedupe } from "./text.ts";

/** Curated skill vocabulary: we only ever propose skills that literally appear in the CV text. */
export const SKILL_VOCAB = [
  "Python", "JavaScript", "TypeScript", "Java", "C++", "C", "C#", "Go", "Rust", "Kotlin", "Swift", "SQL", "R", "MATLAB", "Bash",
  "React", "Next.js", "Node.js", "Express", "Django", "Flask", "FastAPI", "Spring Boot", "Tailwind CSS", "HTML", "CSS",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Supabase", "Firebase", "GraphQL", "REST",
  "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Git", "Linux", "CI/CD", "Terraform",
  "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "PyTorch", "TensorFlow", "scikit-learn", "Pandas", "NumPy",
  "LLM", "RAG", "Data Analysis", "Data Structures", "Algorithms", "Figma", "UI/UX", "Flutter", "React Native", "Android",
  "Cybersecurity", "Blockchain", "Solidity", "Excel", "Power BI", "Tableau",
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

export function extractSkills(text: string): string[] {
  return SKILL_VOCAB.filter((s) => new RegExp(`(^|[^A-Za-z0-9+#])${esc(s)}($|[^A-Za-z0-9+#])`, "i").test(text));
}

function section(text: string, names: string[]): string {
  const lines = text.split(/\r?\n/);
  const heading = /^(education|skills?|technical skills|projects?|experience|work experience|internships?|achievements?|awards?|certifications?|interests?|summary|objective|publications?)\s*:?$/i;
  let out: string[] = []; let on = false;
  for (const l of lines) {
    const t = l.trim();
    if (heading.test(t)) { on = names.some((n) => new RegExp(`^${n}`, "i").test(t)); continue; }
    if (on && t) out.push(t);
  }
  return out.join("\n");
}

/** Best-effort extraction. Output is a SUGGESTION: the UI makes the user review and edit every field. */
export function parseResumeText(text: string): Partial<Profile> {
  const email = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)?.[0] ?? "";
  const firstLine = text.split(/\r?\n/).map((l) => l.trim()).find((l) => l.length > 2) ?? "";
  const full_name = /^[A-Za-z][A-Za-z .'-]{2,40}$/.test(firstLine) && !firstLine.includes("@") ? firstLine : "";
  const educationBlock = section(text, ["education"]);
  const college = educationBlock.split("\n").find((l) => /(university|institute|college|iit|nit|iiit|bits|school of)/i.test(l)) ?? "";
  const years = [...educationBlock.matchAll(/\b(20[1-4]\d)\b/g)].map((m) => Number(m[1]));
  const graduation_year = years.length ? Math.max(...years) : null;
  const skillBlock = section(text, ["skill", "technical"]);
  const skills = dedupe(extractSkills(skillBlock || text));

  const projects: Project[] = section(text, ["project"]).split("\n").filter((l) => l.length > 3)
    .reduce<Project[]>((acc, l) => {
      if (/^[-•*]/.test(l) && acc.length) acc[acc.length - 1].description += (acc[acc.length - 1].description ? " " : "") + l.replace(/^[-•*]\s*/, "");
      else acc.push({ name: l.replace(/\s*[|\-–].*$/, "").slice(0, 80), description: "", tech: extractSkills(l) });
      return acc;
    }, []).slice(0, 6);
  projects.forEach((p) => { p.tech = dedupe([...p.tech, ...extractSkills(p.description)]); p.description = p.description.slice(0, 280); });

  const experience: Experience[] = section(text, ["experience", "work", "intern"]).split("\n")
    .filter((l) => !/^[-•*]/.test(l) && l.length > 3).slice(0, 4).map((l) => {
      const [role, org] = l.split(/\s+(?:at|@|[|–-])\s+/);
      return { role: (role ?? l).slice(0, 80), org: (org ?? "").slice(0, 80), description: "" };
    });
  const achievements = section(text, ["achievement", "award", "certification"]).split("\n").map((l) => l.replace(/^[-•*]\s*/, "")).filter((l) => l.length > 3).slice(0, 6);
  const interests = dedupe(section(text, ["interest"]).split(/[,\n•|]/).map((x) => x.trim()).filter((x) => x.length > 1 && x.length < 40)).slice(0, 8);
  return { full_name, email, college: college.slice(0, 120), graduation_year, education: educationBlock.slice(0, 400), skills, projects, experience, achievements, interests };
}
