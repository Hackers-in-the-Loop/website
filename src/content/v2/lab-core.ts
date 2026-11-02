// The Lab page's story: what the Lab drives and how it is built.
// Public-safe by design, like the HACK Lab field guide's public edition: machines by job, never
// addresses, accounts, versions, access maps or weaknesses. Facts as of November 2, 2026.

type Link = { label: string; href: string; external?: boolean };

// The core projects, in the order Shannon lists them, and what the Lab does for each one.
export const coreProjects: { id: string; kicker: string; title: string; copy: string; links: Link[] }[] = [
  {
    id: "community",
    kicker: "Community",
    title: "Hackers in the Loop.",
    copy: "The Lab exists for the people around it. Its experiments become the Learning Hub's books and lessons, its projects meet their users in our Discord, and when someone's open work could use a GPU, we offer time on one.",
    links: [{ label: "Community", href: "/community" }, { label: "Learning Hub", href: "/learn/" }],
  },
  {
    id: "thermite",
    kicker: "Autoresearch",
    title: "Thermite.",
    copy: "The Lab is Thermite's proving ground. Its rigs and dashboard run on the Lab's work cluster, and its campaigns run for days on the GPU server's cards. Every result it keeps was measured on Lab hardware by a judge the agents can't touch.",
    links: [{ label: "Thermite", href: "/projects/active#thermite" }, { label: "usethermite.com", href: "https://usethermite.com/", external: true }],
  },
  {
    id: "fxbot",
    kicker: "Your own bots",
    title: "fxbot.",
    copy: "fxbot runs every day in the Lab, on one of its virtual machines, and updates itself as each release lands. Daily use is how we find out what it needs next.",
    links: [{ label: "fxbot", href: "/projects/active#fxbot" }, { label: "fxbot.sh", href: "https://fxbot.sh/", external: true }],
  },
  {
    id: "tensorless",
    kicker: "Affordable inference",
    title: "tensorless.",
    copy: "PN3, tensorless's 3-bit format for the P100, was made on a DGX Spark. Thermite campaigns on the GPU server's P100s then put it into the engine, checked its quality and raised its speed to 30 tokens per second. Every release is measured on a real P100 before it ships.",
    links: [{ label: "tensorless", href: "/projects/active#tensorless" }, { label: "tensorless.dev", href: "https://tensorless.dev/", external: true }],
  },
  {
    id: "sma",
    kicker: "Honest benchmarks",
    title: "Small Model Arena.",
    copy: "Small Model Arena runs its harness on a DGX Spark and serves models on the GPU server's four V100s, while other Lab machines run its code tasks and grade its research answers. Each run records exactly what it ran on, and how.",
    links: [{ label: "Small Model Arena", href: "/projects/active#sma" }, { label: "GitHub", href: "https://github.com/iammrduncan/sma", external: true }],
  },
];

// How the Lab is built, as four habits.
export const buildPrinciples: { title: string; copy: string }[] = [
  {
    title: "Boxes inside boxes.",
    copy: "Machines host virtual machines, virtual machines host containers, and agents work in sandboxes inside those. Each layer can be rebuilt without disturbing the one around it.",
  },
  {
    title: "One work cluster across the fleet.",
    copy: "Kubernetes spans the GPU server, two of the DGX Sparks and the bench machines, without changing their own systems. A workload asks for a GPU by model and gets one. Thermite's rigs, tensorless's release tests and Small Model Arena's V100s all arrive this way.",
  },
  {
    title: "A private network with walls.",
    copy: "Machines meet over an encrypted private network, and each service is open only to the machines and people that need it. Agents that read the web work in a separate enclave, away from everything else.",
  },
  {
    title: "Change through code, and a person says yes.",
    copy: "Every machine is set up from one repository. Changes are planned, checked before they're applied, and written up with their evidence afterwards. Agents help run the Lab, but a person approves what changes.",
  },
];
