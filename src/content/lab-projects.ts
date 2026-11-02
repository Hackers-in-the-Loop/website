// Project descriptions and hardware assignments supplied by Shannon Duncan.
// These records describe work in progress, not reservations or live utilization.
export const projectsUpdated = "November 2, 2026";

export const projectGroups = [
  { id: "oss", name: "Open source software", label: "OSS" },
  { id: "research", name: "Research infrastructure", label: "Research tools" },
  { id: "gpu", name: "GPU & model research", label: "GPU work" },
  { id: "hardware", name: "Hardware experiments", label: "Hardware" },
  { id: "books", name: "Books & learning", label: "Learning" },
] as const;

export type LabProject = {
  id: string;
  group: (typeof projectGroups)[number]["id"] | "cluster";
  name: string;
  stage: string;
  description: string;
  resources: string[];
  target?: string;
  link?: { label: string; url: string };
  links?: { label: string; url: string }[];
  lead?: string;
  // The main projects right now, highlighted at the top of the projects pages, with a one-line pitch.
  featured?: string;
};

export const labProjects: LabProject[] = [
  {
    id: "thermite", group: "research", name: "Thermite", stage: "v0.1.1 nearly ready",
    featured: "Put AI agents to work on your code. A judge they can't touch keeps only what's proven.",
    description: "Open-source autoresearch: AI agents run experiments in a loop, for hours or days, on your own machines. You set the goal: a faster program, a list of checks to pass, or a question to answer. Agents only propose. A separate judge, which they can neither read nor change, builds each attempt, measures it against the best version so far on the same hardware, and keeps only what it confirms. One dashboard, with a REST API and MCP, shows and steers every campaign on every machine.",
    resources: ["GPU server lanes", "Kubernetes work cluster"],
    target: "v0.1.0, the first public release, came out on October 26, 2026. v0.1.1 is nearly ready.",
    link: { label: "Explore Thermite on GitHub", url: "https://github.com/iammrduncan/thermite" },
    links: [{ label: "Visit usethermite.com", url: "https://usethermite.com/" }],
  },
  {
    id: "fxbot", group: "oss", name: "fxbot", stage: "v0.2.1 released",
    featured: "Your bot, built and configured how you want it. Local first, with only the add-ons you choose.",
    description: "A home for your own bots. One small server and a database run on your machine, and the browser is the app, on desktop and phone. Each bot gets its own look, instructions, model and tools, and talks to a local model server, an API key, or a ChatGPT, Grok or Vercel account. The core stays small: bots, their chats and their files. Skills and MCP servers are add-ons today; plugins that change the app itself, memories, and bots that message each other are next.",
    resources: ["Runs on one machine of your own", "Used every day in the Lab"],
    link: { label: "Explore fxbot on GitHub", url: "https://github.com/iammrduncan/fxbot" },
    links: [{ label: "Visit fxbot.sh", url: "https://fxbot.sh/" }],
  },
  {
    id: "tensorless", group: "gpu", name: "tensorless", stage: "v0.1.0 released",
    featured: "A custom engine and quantization that make a ~$100 GPU from 2016 run a modern 27B model.",
    description: "Custom inference for the Tesla P100, a 16 GB data-centre GPU from 2016 that sells for about $100. One command pulls a model tuned for the card and the exact engine it was tuned with, checks both, and starts an OpenAI-compatible server. The first release runs Qwen3.8-27B in PN3, the Lab's own 3-bit format for the P100, at 30 tokens per second, measured on a real P100. It grew out of the Lab's P100 engine and PN3/PN4 quantization research, and Thermite campaigns put PN3 into the engine and made it fast.",
    resources: ["Tesla P100 16 GB", "Thermite's P100 research lanes", "DGX Spark for quantization"],
    target: "The original goal still stands: at least 31 tokens per second without speculation and 40–60 with it, at 32K and 65K context. PN3's long-context speeds are not measured yet.",
    link: { label: "Explore tensorless on GitHub", url: "https://github.com/iammrduncan/tensorless" },
    links: [{ label: "Visit tensorless.dev", url: "https://tensorless.dev/" }],
  },
  {
    id: "sma", group: "gpu", name: "Small Model Arena", stage: "In development",
    featured: "Small models, measured the way people really run them. Every quant against its full-precision original.",
    description: "A benchmark launcher for small models. Give it one Hugging Face checkpoint in the quantization you name; it picks the engine people would really use, plans memory, serves the model and measures it: determinism, perplexity and drift from a full-precision reference, quality suites, GPU kernel writing and deep-research tasks, then speed, while it logs the GPU's clocks, power and temperature. Every run is a resumable record of what someone gets running that model that way.",
    resources: ["DGX Spark", "4 × V100 in the GPU server", "Lab machines for grading and code tasks"],
    link: { label: "Explore Small Model Arena on GitHub", url: "https://github.com/iammrduncan/sma" },
  },
  {
    id: "gpu-bench", group: "gpu", name: "Practical Small Model Usage", stage: "Active research",
    description: "Getting useful, high-quality results from small models on memory-constrained systems. The research also explores mixtures of models and swarms of task-specific 500M-parameter models.",
    resources: ["DGX Spark", "GPU bench"],
    target: "Run 2B–30B-parameter models well on systems with 16 GB of memory or less. These are research goals, not published benchmarks.",
  },
  {
    id: "fpga-inference", group: "hardware", name: "FPGA model inference", stage: "Exploratory research",
    description: "Testing FPGA approaches to encoding model weights and tensor operations directly in hardware.",
    resources: ["Microbench / FPGA platforms"],
    target: "Explore whether a single card could eventually run a 12B-parameter model at around 13,000 tokens per second. This is a long-term ambition, not an achieved result.",
  },
  {
    id: "wrist-pet", group: "hardware", name: "A tiny pet on your wrist", stage: "In development",
    description: "A Tamagotchi-style watch or wristband game Shannon is building with his daughter. She is designing it and working with Claude Code and an ESP32-S3 touchscreen. The separate wrist-agent idea has been folded into this project.",
    resources: ["Microbench", "ESP32-S3 with touchscreen"],
    lead: "Shannon’s Daughter",
  },
  {
    id: "learning-hub", group: "books", name: "Learning Hub", stage: "Live, growing",
    description: "Free books and short animated lessons at hackersintheloop.org/learn. It starts with From Models to Custom Silicon, a six-book series that goes from how modern AI models work to building hardware for them. Every chapter can be read on the web, downloaded as a PDF, or watched as short videos with Dabble the duck and Flit the moth.",
    resources: ["Lab experiments as real examples", "Writing, voice and animation pipeline"],
    target: "Book I, How Modern AI Models Work, has 3 of its 23 chapters published.",
    link: { label: "Visit the Learning Hub", url: "/learn/" },
  },
];

export const completedProjects: LabProject[] = [
  {
    id: "magnesium", group: "oss", name: "Magnesium", stage: "Retired",
    description: "One place to run and watch coding agents across a small fleet of machines: a web app for desktop and phone, backed by a server on each machine that ran agents. It reached its first goal, Claude Code and Codex threads with supervised approvals, then grew too big and unwieldy and was retired in October 2026. The work moved to fxbot, which starts small and grows only by add-ons.",
    resources: ["Agent machines across the Lab"],
    link: { label: "Explore Magnesium on GitHub (archived)", url: "https://github.com/iammrduncan/magnesium" },
  },
  {
    id: "p100-engine", group: "gpu", name: "P100 engine", stage: "Became tensorless",
    description: "Custom kernels to run Qwen3.8-27B, a modern 27-billion-parameter model, on one Tesla P100. The engine is now part of tensorless, which ships it with tuned models and a one-command launcher.",
    resources: ["Tesla P100", "DGX Spark pair for the research agents"],
    link: { label: "Explore tensorless on GitHub", url: "https://github.com/iammrduncan/tensorless" },
  },
  {
    id: "p100-pn-quant", group: "gpu", name: "P100 PN3/PN4 quantization", stage: "Became tensorless",
    description: "Quantization formats built for the P100, made from Qwen3.8-27B's original weights and checked against a full-precision baseline so smaller never quietly means worse. PN3 is now tensorless's first model.",
    resources: ["DGX Spark", "Tesla P100"],
    link: { label: "Explore tensorless on GitHub", url: "https://github.com/iammrduncan/tensorless" },
  },
  {
    id: "agent-blade", group: "hardware", name: "Agent Blade", stage: "Retired",
    description: "A clusterable board for swarms of agents. Autonomous agents and very small local models ran on ESP32 prototypes; the first prototype put 6 ESP32-S3 and 3 ESP32-P4 chips on one PCB. Later experiments tried small SoCs, low-power GPUs behind the blades, and older Android phones as inference accelerators. The project is retired.",
    resources: ["Microbench", "First prototype: 6 × ESP32-S3 + 3 × ESP32-P4 on one PCB"],
  },
  {
    id: "cluster-monitoring", group: "cluster", name: "Cluster monitoring & HUD", stage: "Completed",
    description: "Metrics, logs and dashboards for the whole Lab, with status screens on the rack.",
    resources: ["Lab controller", "Rack status displays"],
  },
  {
    id: "provisioning", group: "cluster", name: "Cluster provisioning", stage: "Completed",
    description: "Repeatable setup for the Lab's machines, virtual machines and Kubernetes clusters, with the isolation needed to run other people's work safely.",
    resources: ["Cluster network, VM hosts and attached hardware"],
  },
  {
    id: "litellm-gateway", group: "cluster", name: "LiteLLM gateway", stage: "Completed",
    description: "One gateway in front of every model the Lab serves, from the DGX Sparks and the GPU server, alongside cloud models. Each key sees only the models it is allowed to use.",
    resources: ["Cluster model-serving resources"],
  },
  {
    id: "eight-gb-model-testing", group: "gpu", name: "8 GB model testing", stage: "Completed research",
    description: "Tested a quantized Ternary Bonsai 2 27B on memory-constrained hardware: whether it fits, how fast it decodes, and how good its output stays.",
    resources: ["BC-160", "GPU bench"],
    links: [
      { label: "Model files", url: "https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf" },
      { label: "Model announcement", url: "https://prismml.com/news/bonsai-2-27b" },
    ],
  },
  {
    id: "gpu-bench-server", group: "gpu", name: "Updated GPU Bench", stage: "Completed build",
    description: "A 4U GPU server now holds eight data-centre GPUs, four V100s and four P100s, with 192 GB of GPU memory between them. It is the Lab's main GPU machine, and its P100s are Thermite's research lanes.",
    resources: ["4U GPU server", "4 × V100 32 GB", "4 × P100 16 GB"],
  },
  {
    id: "zd-web-server", group: "oss", name: "ZD Web Server", stage: "Abandoned",
    description: "Serving the ZD harness and editor over the web, with a headless way to work with agent projects across the cluster. Development stopped.",
    resources: ["N150"],
  },
  {
    id: "fxclaw", group: "oss", name: "fxClaw", stage: "Abandoned",
    description: "An agent system in the vein of OpenClaw, Hermes, PicoClaw and NanoClaw, built in Zig with fx.sh as its foundation. Development stopped.",
    resources: ["MS-A2"],
  },
  {
    id: "pod-pi", group: "oss", name: "pod-pi", stage: "Completed",
    description: "Named, persistent Pi coding workspaces in rootless Podman containers. They can connect to a configured model provider, including models hosted on the DGX Sparks; pod-pi does not host a model server.",
    resources: ["Linux hosts", "Configured model provider, including DGX Sparks"],
    link: { label: "Explore pod-pi on GitHub", url: "https://github.com/Hackers-in-the-Loop/pod-pi" },
  },
  {
    id: "esp32-fx", group: "oss", name: "esp32-fx", stage: "Completed prototype",
    description: "Runs the fx coding agent on native Linux on an ESP32-S3. WAMR runs the fx WebAssembly core, and a Seeed reTerminal E1001 e-paper display shows the agent’s response. Model inference uses a remote provider.",
    resources: ["Microbench", "Seeed reTerminal E1001 with ESP32-S3"],
    link: { label: "Explore the esp32-fx source on GitHub", url: "https://github.com/iammrduncan/esp32-fx" },
  },
  {
    id: "esp32-needle-3", group: "oss", name: "ESP32 Needle 3", stage: "Completed prototype",
    description: "A Needle 3 agent running on ESP32 hardware. The separate decode-speed research phase has also been completed.",
    resources: ["Microbench"],
    link: { label: "Explore ESP32 Needle 3 on GitHub", url: "https://github.com/iammrduncan/esp32-needle-3" },
  },
  {
    id: "deepseek-flash", group: "gpu", name: "DeepSeek Flash 4.1", stage: "Completed research",
    description: "The research phase using a pair of DGX Sparks is complete. Performance results have not been supplied for publication here.",
    resources: ["2 × DGX Spark"],
  },
  {
    id: "gpu-cooling", group: "cluster", name: "GPU cooling shrouds", stage: "Completed build",
    description: "Cooling shrouds for the Lab's P100, P4, and V100 cards are complete. Installation and measured cooling results have not been documented here.",
    resources: ["P100, P4, and V100 GPU cards"],
  },
  {
    id: "esp32-needle-research", group: "oss", name: "ESP32 Needle 3 decode research", stage: "Completed research",
    description: "A follow-on phase explored faster decode while retaining eight layers and checking output quality. The work is complete; performance findings have not been supplied for publication here.",
    resources: ["Microbench", "pod-pi", "pi-autoresearch"],
    link: { label: "Explore the ESP32 Needle 3 repository", url: "https://github.com/iammrduncan/esp32-needle-3" },
  },
  {
    id: "typesafe-ai-benchmark", group: "oss", name: "TypeSafe AI Benchmark", stage: "Completed",
    description: "A completed benchmark project comparing structured-output approaches and model behavior.",
    resources: ["MacBook"],
    link: { label: "Explore the benchmark on GitHub", url: "https://github.com/iammrduncan/typesafe-ai-benchmark" },
  },
  {
    id: "freeinferencing", group: "oss", name: "freeinferencing.com", stage: "Completed",
    description: "The freeinferencing.com project and its related work are complete.",
    resources: ["MS-A2"],
    link: { label: "Visit freeinferencing.com", url: "http://freeinferencing.com" },
  },
  {
    id: "microwasm", group: "oss", name: "microWASM", stage: "Abandoned",
    description: "Development stopped. Existing WebAssembly runtimes such as Wasmer, Wasmtime, nodewasm, and wasmCloud are better options for this work.",
    resources: ["MS-A2"],
  },
  {
    id: "threaded", group: "oss", name: "threaded", stage: "Abandoned",
    description: "Development stopped in favor of Google's agent-substrate project.",
    resources: ["MS-A2"],
  },
  {
    id: "wrist-agent", group: "hardware", name: "An agent on your wrist", stage: "Merged into another project",
    description: "The standalone wrist-agent idea was folded into A tiny pet on your wrist, which continues as an active project led by Shannon's daughter.",
    resources: ["K15", "ESP32-S3 wearable"],
  },
];
