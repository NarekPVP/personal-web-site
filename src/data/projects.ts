import type { Localized } from "@/config/locale";

export type TProjectMedia = {
  src: string;
  width: number;
  height: number;
  label: Localized;
  type?: "image" | "video";
};

export type TProject = {
  slug: string;
  title: string;
  headline: Localized;
  description: Localized;
  tech: string[];
  url?: string;
  githubRepoUrl?: string;
  media: TProjectMedia[];
};

export const projects: TProject[] = [
  {
    slug: "sigma-track",
    title: "Sigma Track",
    headline: {
      en: "Every subscription you pay for, in one place.",
      am: "Ձեր բոլոր բաժանորդագրությունները՝ մեկ տեղում։",
    },
    description: {
      en: "A full-stack app that tracks recurring subscriptions. It shows what is due next, where the money goes each month, and lets you sort everything into your own categories. It is live, and you can use it today.",
      am: "Full-stack հավելված, որը հետևում է կրկնվող բաժանորդագրություններին։ Այն ցույց է տալիս առաջիկա վճարումները, ամսական ծախսերը և թույլ է տալիս ստեղծել սեփական կատեգորիաներ։ Հավելվածն արդեն հասանելի է։",
    },
    tech: ["Next.js", "React", "TypeScript"],
    url: "https://sigmatrack.app",
    media: [
      { src: "/sigma-track/03-dashboard-with-subscriptions.png", width: 1440, height: 900, label: { en: "Dashboard", am: "Վահանակ" } },
      { src: "/sigma-track/04-upcoming.png", width: 1440, height: 900, label: { en: "Upcoming", am: "Առաջիկա" } },
      { src: "/sigma-track/05-insights.png", width: 1440, height: 900, label: { en: "Insights", am: "Վերլուծություն" } },
      { src: "/sigma-track/06-categories.png", width: 1440, height: 900, label: { en: "Categories", am: "Կատեգորիաներ" } },
      { src: "/sigma-track/08-add-subscription-modal.png", width: 1440, height: 900, label: { en: "Add new", am: "Ավելացնել" } },
      { src: "/sigma-track/01-landing-hero.png", width: 1440, height: 900, label: { en: "Landing page", am: "Գլխավոր էջ" } },
    ],
  },
  {
    slug: "nmath",
    title: "NMath",
    headline: {
      en: "Type a function, get its full analysis.",
      am: "Գրեք ֆունկցիան և ստացեք դրա հետազոտությունը։",
    },
    description: {
      en: "An open-source maths app for web and mobile. Enter a function and it finds the derivative and other properties, draws the graph, and keeps a history so you can return to earlier work.",
      am: "Բաց կոդով մաթեմատիկական հավելված վեբի և բջջայինի համար։ Մուտքագրեք ֆունկցիան, և այն կգտնի ածանցյալն ու մյուս հատկությունները, կգծի գրաֆիկը և կպահի պատմությունը։",
    },
    tech: [".NET", "C#", "React", "React Native"],
    githubRepoUrl: "https://github.com/NarekPVP/NMath",
    media: [
      { src: "/nmath/web-showcase.png", width: 1431, height: 686, label: { en: "Web app", am: "Վեբ հավելված" } },
      { src: "/nmath/mobile-research-final.png", width: 842, height: 896, label: { en: "Analysis", am: "Հետազոտություն" } },
      { src: "/nmath/mobile-history.png", width: 433, height: 901, label: { en: "History", am: "Պատմություն" } },
      { src: "/nmath/mobile-settings-theme.png", width: 858, height: 905, label: { en: "Themes", am: "Թեմաներ" } },
      { src: "/nmath/NMath-showcase.mp4", width: 1280, height: 720, type: "video", label: { en: "Video demo", am: "Տեսանյութ" } },
    ],
  },
];
