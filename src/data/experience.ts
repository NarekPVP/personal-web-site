import type { Localized } from "@/config/locale";

export type TRole = {
  company: string;
  url?: string;
  title: Localized;
  period: Localized;
  points: Localized[];
  tech: string[];
};

export const roles: TRole[] = [
  {
    company: "EPAM",
    url: "https://www.epam.com/",
    title: { en: "Software Engineer, contracting for Thomson Reuters", am: "Ծրագրային ինժեներ, Thomson Reuters-ի նախագծում" },
    period: { en: "Apr 2025 – now", am: "04/2025 – այժմ" },
    points: [
      {
        en: "Work on large-scale .NET services for Westlaw, a leading legal research platform.",
        am: "Աշխատում եմ Westlaw իրավական հետազոտությունների հարթակի մեծածավալ .NET սերվիսների վրա։",
      },
      {
        en: "Contributed to a billing system with free, paid and AI plans, including the access control that decides which features each user gets.",
        am: "Մասնակցել եմ անվճար, վճարովի և AI փաթեթներով վճարային համակարգի մշակմանը, ներառյալ հասանելիության վերահսկումը։",
      },
      {
        en: "Maintain a legacy JavaScript, React and Angular frontend, and build new features as micro frontends with Module Federation.",
        am: "Պահպանում եմ JavaScript, React և Angular frontend-ը և նոր ֆունկցիաները ստեղծում micro frontend-ներով՝ Module Federation-ի միջոցով։",
      },
      {
        en: "Ship through strict code review, unit tests and accessibility checks with the NVDA screen reader.",
        am: "Աշխատում եմ խիստ code review-ով, unit թեստերով և NVDA էկրանային ընթերցիչով մատչելիության ստուգումներով։",
      },
    ],
    tech: [".NET", "JavaScript", "React", "Angular"],
  },
  {
    company: "Evistep",
    title: { en: "Software Engineer", am: "Ծրագրային ինժեներ" },
    period: { en: "Sep 2024 – Apr 2025", am: "09/2024 – 04/2025" },
    points: [
      {
        en: "Built Mortgage Maker, an app with complex calculations, interactive charts and drag-and-drop.",
        am: "Ստեղծել եմ Mortgage Maker հավելվածը՝ բարդ հաշվարկներով, ինտերակտիվ գրաֆիկներով և drag-and-drop-ով։",
      },
      {
        en: "Designed a custom Node.js backend architecture based on Domain-Driven Design and Clean Architecture.",
        am: "Նախագծել եմ Node.js backend-ի ճարտարապետությունը՝ Domain-Driven Design-ի և Clean Architecture-ի սկզբունքներով։",
      },
      {
        en: "Integrated AWS S3, SES and the OpenAI API, and wrote over 40 pages of technical documentation.",
        am: "Ինտեգրել եմ AWS S3, SES և OpenAI API, գրել եմ ավելի քան 40 էջ տեխնիկական փաստաթուղթ։",
      },
    ],
    tech: ["Node.js", "Next.js", "TypeScript", "PostgreSQL", "Elasticsearch", "Redux", "AWS"],
  },
  {
    company: "Aramaze",
    url: "https://www.aramaze.com/",
    title: { en: "Software Engineer", am: "Ծրագրային ինժեներ" },
    period: { en: "May 2023 – Jul 2024", am: "05/2023 – 07/2024" },
    points: [
      {
        en: "Built an Uber-like app for booking cleaning services, learning React Native from scratch and taking it to a stable production release.",
        am: "Ստեղծել եմ մաքրման ծառայությունների Uber-ի նման հավելված՝ զրոյից սովորելով React Native և հասցնելով այն կայուն production տարբերակի։",
      },
      {
        en: "Integrated Keycloak and the Google Maps, Distance Matrix and Place Autocomplete APIs.",
        am: "Ինտեգրել եմ Keycloak, Google Maps, Distance Matrix և Place Autocomplete API-ները։",
      },
    ],
    tech: [".NET", "Node.js", "TypeScript", "React", "React Native"],
  },
  {
    company: "FreelanceHunt",
    url: "https://freelancehunt.com/freelancer/Artkaskad.html",
    title: { en: "Freelance developer", am: "Ֆրիլանս ծրագրավորող" },
    period: { en: "Dec 2021 – Apr 2022", am: "12/2021 – 04/2022" },
    points: [
      {
        en: "Took on freelance projects in PHP, React and .NET.",
        am: "Կատարել եմ ֆրիլանս նախագծեր PHP-ով, React-ով և .NET-ով։",
      },
    ],
    tech: ["PHP", "React", ".NET"],
  },
];

/** Filter buttons above the experience list. */
export const filterTech = [".NET", "React", "TypeScript", "Node.js", "React Native", "Next.js", "Angular", "PostgreSQL", "AWS"];

export const alsoWorksWith =
  "C++, Python, Redis, MS SQL, Docker, Kubernetes, Azure, Google Cloud Functions, Linux, Jest, CI/CD";

export type TCertificate = {
  title: string;
  issuer: string;
  date: Localized;
  /** Public page on the issuer's site that confirms the certificate */
  verifyUrl: string;
  /** File name in public/certificates, with a .pdf and a .jpg preview (1120x820) */
  file: string;
};

export const certificates: TCertificate[] = [
  {
    title: "Advanced Topics in C#",
    issuer: "Udemy",
    date: { en: "June 2026", am: "06/2026" },
    verifyUrl: "https://www.udemy.com/certificate/UC-5f937478-647a-402f-b34f-d6d15ecb9d78/",
    file: "advanced-csharp",
  },
  {
    title: "Learn Parallel Programming with C# and .NET",
    issuer: "Udemy",
    date: { en: "June 2026", am: "06/2026" },
    verifyUrl: "https://www.udemy.com/certificate/UC-b7d3f7bc-4f4e-450d-ba43-81fcb4542223/",
    file: "parallel-programming",
  },
  {
    title: "Mastering Large-Scale System Design",
    issuer: "AlgoExpert",
    date: { en: "March 2025", am: "03/2025" },
    verifyUrl: "https://certificate.algoexpert.io/SystemsExpert%20Certificate%20SE-8f1c9ab749",
    file: "systems-design",
  },
];

export const education: { school: Localized; degree: Localized; period: Localized }[] = [
  {
    school: { en: "National Polytechnic University of Armenia", am: "Հայաստանի ազգային պոլիտեխնիկական համալսարան" },
    degree: { en: "Bachelor's degree, distance learning", am: "Բակալավր, հեռակա ուսուցում" },
    period: { en: "2024 – now", am: "2024 – այժմ" },
  },
  {
    school: { en: "Yerevan State College of Informatics", am: "Երևանի ինֆորմատիկայի պետական քոլեջ" },
    degree: { en: "College degree", am: "Միջին մասնագիտական կրթություն" },
    period: { en: "2020 – 2024", am: "2020 – 2024" },
  },
];
