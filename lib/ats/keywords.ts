/**
 * ATS Keyword Extraction
 * Extracts relevant keywords from job descriptions for ATS matching
 */

// Common stop words to filter out
const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
  "has", "he", "in", "is", "it", "its", "of", "on", "that", "the",
  "to", "was", "were", "will", "with", "or", "but", "not", "this",
  "that", "these", "those", "we", "you", "your", "our", "their",
  "his", "her", "she", "him", "them", "us", "me", "my", "i", "am",
  "do", "does", "did", "have", "had", "having", "been", "being",
  "can", "could", "should", "would", "may", "might", "must",
  "shall", "will", "about", "above", "after", "again", "against",
  "all", "also", "any", "because", "before", "below", "between",
  "both", "each", "few", "more", "most", "other", "some", "such",
  "than", "too", "very", "just", "now", "then", "here", "there",
  "when", "where", "why", "how", "what", "which", "who", "whom",
  "whose", "if", "else", "so", "only", "own", "same", "such",
  "than", "too", "very", "s", "t", "don", "should", "now", "d",
  "ll", "m", "o", "re", "ve", "y", "ain", "aren", "couldn",
  "didn", "doesn", "hadn", "hasn", "haven", "isn", "ma", "mightn",
  "mustn", "needn", "shan", "shouldn", "wasn", "weren", "won",
  "wouldn", "rt", "et", "al", "etc", "eg", "ie", "vs"
]);

// Common technical/skill keywords that are valuable for ATS
const TECH_KEYWORDS = new Set([
  // Programming languages
  "javascript", "typescript", "python", "java", "c++", "c#", "go", "rust",
  "ruby", "php", "swift", "kotlin", "scala", "r", "matlab", "sql", "html",
  "css", "bash", "powershell", "perl", "lua", "dart", "elixir", "clojure",
  "haskell", "f#", "vb.net", "assembly", "cobol", "fortran", "pascal",
  "objective-c", "groovy", "julia", "crystal", "nim", "zig", "v",
  // Frameworks & Libraries
  "react", "vue", "angular", "svelte", "next.js", "nuxt", "remix", "gatsby",
  "express", "fastapi", "django", "flask", "spring", "spring boot", "asp.net",
  "laravel", "rails", "node.js", "deno", "bun", "nestjs", "koa", "hapi",
  "gin", "echo", "fiber", "actix", "rocket", "warp", "axum", "tokio",
  "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy",
  "jax", "hugging face", "transformers", "langchain", "llamaindex",
  // Databases
  "postgresql", "mysql", "mongodb", "redis", "sqlite", "oracle", "sql server",
  "cassandra", "dynamodb", "firebase", "supabase", "planetscale", "neon",
  "mariadb", "cockroachdb", "timescaledb", "clickhouse", "elasticsearch",
  "opensearch", "solr", "meilisearch", "typesense",
  // Cloud & DevOps
  "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "k8s",
  "terraform", "ansible", "helm", "argocd", "flux", "jenkins", "gitlab ci",
  "github actions", "circleci", "travis", "teamcity", "bamboo", "drone",
  "prometheus", "grafana", "datadog", "new relic", "splunk", "elk",
  "istio", "linkerd", "consul", "vault", "nomad", "packer", "vagrant",
  // Tools & Platforms
  "git", "github", "gitlab", "bitbucket", "jira", "confluence", "notion",
  "slack", "teams", "discord", "figma", "sketch", "adobe xd", "zeplin",
  "postman", "insomnia", "swagger", "openapi", "graphql", "rest", "grpc",
  "protobuf", "messagepack", "avro", "kafka", "rabbitmq", "nats", "pulsar",
  "redis", "memcached", "varnish", "nginx", "apache", "caddy", "traefik",
  "envoy", "haproxy", "keepalived", "corosync", "pacemaker",
  // Concepts
  "microservices", "monolith", "serverless", "faas", "baas", "event-driven",
  "cqrs", "event sourcing", "domain-driven design", "ddd", "clean architecture",
  "hexagonal architecture", "onion architecture", "tdd", "bdd", "ci/cd",
  "continuous integration", "continuous deployment", "continuous delivery",
  "gitops", "devops", "sre", "platform engineering", "observability",
  "monitoring", "logging", "tracing", "profiling", "load testing",
  "performance optimization", "caching", "sharding", "replication",
  "high availability", "disaster recovery", "backup", "restore",
  "security", "authentication", "authorization", "oauth", "oidc", "saml",
  "jwt", "api gateway", "service mesh", "sidecar", "ambassador",
  "data structures", "algorithms", "design patterns", "solid principles",
  "oop", "functional programming", "reactive programming", "async await",
  "promises", "observables", "streams", "event loop", "concurrency",
  "parallelism", "multithreading", "multiprocessing", "distributed systems",
  "consensus", "raft", "paxos", "cap theorem", "acid", "base",
  "sql", "nosql", "newsql", "orm", "odm", "query builder", "migrations",
  "indexing", "query optimization", "execution plan", "normalization",
  "denormalization", "etl", "elt", "data pipeline", "data warehouse",
  "data lake", "lakehouse", "olap", "oltp", "bi", "analytics", "reporting",
  "dashboard", "visualization", "charting", "ml", "ai", "deep learning",
  "nlp", "computer vision", "reinforcement learning", "generative ai",
  "llm", "rag", "fine-tuning", "prompt engineering", "vector database",
  "embeddings", "semantic search", "hybrid search", "retrieval",
  "ranking", "reranking", "agent", "workflow", "orchestration",
  // Soft skills / Business
  "leadership", "management", "mentoring", "coaching", "communication",
  "collaboration", "teamwork", "problem solving", "critical thinking",
  "analytical", "creative", "innovative", "adaptable", "flexible",
  "organized", "detail-oriented", "time management", "prioritization",
  "agile", "scrum", "kanban", "waterfall", "lean", "six sigma",
  "project management", "product management", "stakeholder management",
  "requirements gathering", "specification", "documentation",
  "technical writing", "presentation", "public speaking", "negotiation",
  "conflict resolution", "decision making", "strategic planning",
  "roadmap", "okrs", "kpis", "metrics", "data-driven", "customer-focused",
  "user experience", "ux", "ui", "design thinking", "user research",
  "usability testing", "a/b testing", "experimentation", "growth",
  "marketing", "sales", "business development", "partnerships",
  "finance", "budgeting", "forecasting", "revenue", "profit", "roi",
  "cost optimization", "resource allocation", "capacity planning"
]);

export interface ExtractedKeywords {
  technical: string[];
  soft: string[];
  all: string[];
  frequency: Map<string, number>;
}

function normalizeToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]/g, "")
    .trim();
}

function isLikelySkill(token: string): boolean {
  const normalized = normalizeToken(token);
  if (normalized.length < 2) return false;
  if (STOP_WORDS.has(normalized)) return false;
  if (/^\d+$/.test(normalized)) return false;
  return TECH_KEYWORDS.has(normalized) || /^[a-z][a-z0-9+#.-]*[a-z0-9]$/.test(normalized);
}

function extractNgrams(text: string, n: number): string[] {
  const tokens = text
    .toLowerCase()
    .split(/[\s,;:()[\]{}|\\\/]+/)
    .map(normalizeToken)
    .filter(t => t.length > 0);

  const ngrams: string[] = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    const ngram = tokens.slice(i, i + n).join(" ");
    if (isLikelySkill(ngram)) {
      ngrams.push(ngram);
    }
  }
  return ngrams;
}

export function extractKeywords(jobDescription: string): ExtractedKeywords {
  if (!jobDescription || jobDescription.trim().length === 0) {
    return {
      technical: [],
      soft: [],
      all: [],
      frequency: new Map(),
    };
  }

  const frequency = new Map<string, number>();

  // Extract unigrams, bigrams, and trigrams
  const allNgrams = [
    ...extractNgrams(jobDescription, 1),
    ...extractNgrams(jobDescription, 2),
    ...extractNgrams(jobDescription, 3),
  ];

  // Count frequencies
  for (const ngram of allNgrams) {
    frequency.set(ngram, (frequency.get(ngram) || 0) + 1);
  }

  // Sort by frequency
  const sortedKeywords = Array.from(frequency.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([keyword]) => keyword);

  // Separate technical vs soft (heuristic)
  const technical = sortedKeywords.filter(k => TECH_KEYWORDS.has(normalizeToken(k)));
  const soft = sortedKeywords.filter(k => !TECH_KEYWORDS.has(normalizeToken(k)));

  return {
    technical,
    soft,
    all: sortedKeywords,
    frequency,
  };
}

export function getTopKeywords(jobDescription: string, limit: number = 30): string[] {
  const { all } = extractKeywords(jobDescription);
  return all.slice(0, limit);
}

export function matchKeywords(resumeText: string, jobKeywords: string[]): {
  matched: string[];
  missing: string[];
  matchPercentage: number;
} {
  const resumeLower = resumeText.toLowerCase();
  const matched = jobKeywords.filter(kw => resumeLower.includes(kw.toLowerCase()));
  const missing = jobKeywords.filter(kw => !resumeLower.includes(kw.toLowerCase()));
  const matchPercentage = jobKeywords.length > 0
    ? Math.round((matched.length / jobKeywords.length) * 100)
    : 0;

  return { matched, missing, matchPercentage };
}

// Generate resume text for keyword matching
export function generateResumeText(sections: any[]): string {
  const texts: string[] = [];

  for (const section of sections) {
    if (!section.visible) continue;

    switch (section.type) {
      case "personal":
        texts.push(section.fullName, section.headline, section.email, section.phone, section.location);
        if (section.linkedin) texts.push(section.linkedin);
        if (section.github) texts.push(section.github);
        if (section.portfolio) texts.push(section.portfolio);
        for (const link of section.otherLinks || []) {
          texts.push(link.label, link.url);
        }
        break;
      case "summary":
        texts.push(section.content);
        break;
      case "education":
        for (const entry of section.entries || []) {
          texts.push(entry.institution, entry.degree, entry.field, entry.location, entry.coursework, entry.honors);
          if (entry.cgpa) texts.push(entry.cgpa);
          if (entry.percentage) texts.push(entry.percentage);
        }
        break;
      case "experience":
        for (const entry of section.entries || []) {
          texts.push(entry.role, entry.company, entry.location);
          for (const bullet of entry.bullets || []) {
            texts.push(bullet);
          }
        }
        break;
      case "projects":
        for (const entry of section.entries || []) {
          texts.push(entry.name);
          for (const tech of entry.techStack || []) {
            texts.push(tech);
          }
          if (entry.link) texts.push(entry.link);
          for (const bullet of entry.bullets || []) {
            texts.push(bullet);
          }
        }
        break;
      case "skills":
        for (const group of section.groups || []) {
          texts.push(group.name);
          for (const skill of group.skills || []) {
            texts.push(skill);
          }
        }
        break;
      case "certifications":
        for (const entry of section.entries || []) {
          texts.push(entry.name, entry.issuer);
          if (entry.link) texts.push(entry.link);
        }
        break;
      case "achievements":
        for (const entry of section.entries || []) {
          texts.push(entry.title, entry.description);
        }
        break;
      case "languages":
        for (const entry of section.entries || []) {
          texts.push(entry.language, entry.proficiency);
        }
        break;
      case "extracurriculars":
        for (const entry of section.entries || []) {
          texts.push(entry.role, entry.organization, entry.description);
        }
        break;
      case "custom":
        for (const entry of section.entries || []) {
          texts.push(entry.content);
        }
        break;
    }
  }

  return texts.join(" ");
}