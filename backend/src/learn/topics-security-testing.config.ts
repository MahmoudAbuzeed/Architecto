import type { TopicConfig } from './topics.config';

export const SECURITY_TESTING_TOPICS: TopicConfig[] = [
  {
    slug: 'sectst-fundamentals',
    title: 'Application Security Fundamentals',
    description:
      "Understand the OWASP Top 10 and the attacker's mindset for security testing.",
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Understand the OWASP Top 10 vulnerabilities',
      'Explain the CIA triad: Confidentiality, Integrity, Availability',
      'Distinguish vulnerability vs threat vs risk',
      'Understand the attacker lifecycle: recon → exploit → persist',
      'Explain the difference between penetration testing and security testing',
    ],
  },
  {
    slug: 'sectst-sast',
    title: 'Static Analysis Security Testing (SAST)',
    description:
      'Find security vulnerabilities in source code with SAST tools — Semgrep, SonarQube, and CodeQL.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up Semgrep for security rule scanning',
      'Use CodeQL for GitHub security code scanning',
      'Configure SonarQube with security rules',
      'Interpret SAST findings and eliminate false positives',
      'Integrate SAST into CI to block vulnerable code',
    ],
  },
  {
    slug: 'sectst-sql-injection',
    title: 'SQL Injection Testing',
    description:
      'Test and prevent SQL injection — the most dangerous web vulnerability.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Identify SQL injection points manually and with SQLMap',
      'Understand error-based, blind, and time-based SQL injection',
      'Test for SQL injection in form fields and URL parameters',
      'Apply parameterized queries as prevention',
      'Use ORMs correctly to avoid injection',
    ],
  },
  {
    slug: 'sectst-xss',
    title: 'Cross-Site Scripting (XSS) Testing',
    description:
      'Test for and prevent reflected, stored, and DOM-based XSS vulnerabilities.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain reflected, stored, and DOM-based XSS',
      'Test for XSS with payloads in input fields and URL parameters',
      'Use OWASP ZAP for automated XSS scanning',
      'Apply Content Security Policy (CSP) as XSS mitigation',
      'Test CSP implementation for bypasses',
    ],
  },
  {
    slug: 'sectst-auth-testing',
    title: 'Authentication & Authorization Testing',
    description:
      'Test authentication controls — broken auth, session management, and privilege escalation.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Test login for brute force protection',
      'Verify JWT token security: algorithm, signature, expiry',
      'Test for horizontal and vertical privilege escalation',
      'Verify session invalidation on logout',
      'Test OAuth 2.0 and OpenID Connect implementations',
    ],
  },
  {
    slug: 'sectst-api-security',
    title: 'API Security Testing',
    description:
      'Test REST and GraphQL APIs for OWASP API Security Top 10 vulnerabilities.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Test for broken object-level authorization (BOLA/IDOR)',
      'Verify API authentication and rate limiting',
      'Test for excessive data exposure in API responses',
      'Apply OWASP API Security Top 10 systematically',
      'Use Burp Suite for API security testing',
    ],
  },
  {
    slug: 'sectst-dast',
    title: 'Dynamic Analysis Security Testing (DAST)',
    description:
      'Test running applications for vulnerabilities with DAST tools — OWASP ZAP and Burp Suite.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure OWASP ZAP for automated scanning',
      'Use Burp Suite Proxy to intercept and modify traffic',
      'Run ZAP API scan against an OpenAPI spec',
      'Integrate ZAP in CI for automated security regression',
      'Triage DAST findings and eliminate false positives',
    ],
  },
  {
    slug: 'sectst-penetration-testing',
    title: 'Penetration Testing Basics',
    description:
      'Conduct ethical penetration tests — reconnaissance, exploitation, and reporting.',
    level: 'INTERMEDIATE',
    order: 8,
    estimatedMinutes: 30,
    learningObjectives: [
      'Follow a penetration testing methodology (PTES, OWASP)',
      'Conduct passive and active reconnaissance',
      'Use Kali Linux tools: nmap, nikto, hydra, metasploit',
      'Document findings in a professional pentest report',
      'Understand legal requirements: scope agreement and rules of engagement',
    ],
  },
  {
    slug: 'sectst-secrets-scanning',
    title: 'Secrets Detection & Supply Chain Security',
    description:
      'Detect leaked credentials in code and packages, and secure the software supply chain.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Scan code repositories for secrets with TruffleHog and GitGuardian',
      'Prevent secrets from reaching Git with pre-commit hooks',
      'Audit third-party dependencies with Dependabot and Snyk',
      'Apply SLSA for supply chain security attestation',
      'Implement SBOMs (Software Bill of Materials)',
    ],
  },
  {
    slug: 'sectst-threat-modeling',
    title: 'Threat Modeling',
    description:
      'Proactively identify and mitigate threats with structured threat modeling — STRIDE and PASTA.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply the STRIDE threat model (Spoofing, Tampering, Repudiation, Info Disclosure, DoS, Elevation)',
      'Create data flow diagrams for threat modeling',
      'Apply the PASTA (Process for Attack Simulation) methodology',
      'Prioritize threats by likelihood and impact',
      'Integrate threat modeling into the SDLC for new features',
    ],
  },
  {
    slug: 'sectst-fuzzing',
    title: 'Fuzz Testing for Security',
    description:
      'Discover memory-corruption and parsing bugs by feeding malformed input with coverage-guided fuzzers.',
    level: 'ADVANCED',
    order: 11,
    estimatedMinutes: 30,
    learningObjectives: [
      'Distinguish mutation-based, generation-based, and coverage-guided fuzzing strategies',
      'Instrument a target with AFL++ or libFuzzer and write an effective fuzz harness',
      'Combine fuzzing with AddressSanitizer to surface use-after-free and buffer overflows',
      'Build and minimize a seed corpus and apply structure-aware fuzzing for typed protocols',
      'Triage crashes by deduplicating stack traces and reproducing minimized test cases',
    ],
  },
  {
    slug: 'sectst-ssrf',
    title: 'SSRF Testing & Cloud Metadata Exploitation',
    description:
      'Test for server-side request forgery and the cloud metadata escalation paths it unlocks.',
    level: 'ADVANCED',
    order: 12,
    estimatedMinutes: 28,
    learningObjectives: [
      'Identify SSRF sinks in URL fetchers, webhooks, PDF renderers, and image proxies',
      'Exploit SSRF to reach IMDSv1 cloud metadata endpoints and harvest temporary credentials',
      'Bypass naive allowlists using DNS rebinding, redirects, and IPv6/decimal IP encodings',
      'Explain why IMDSv2 hop-limit and token requirements mitigate metadata theft',
      'Mitigate SSRF with egress firewalls, metadata blocking, and post-resolution IP validation',
    ],
  },
  {
    slug: 'sectst-container-iac-scanning',
    title: 'Container & Infrastructure-as-Code Scanning',
    description:
      'Scan container images and IaC definitions for vulnerable layers and insecure cloud configuration.',
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 27,
    learningObjectives: [
      'Scan container images for CVEs and OS package vulnerabilities with Trivy and Grype',
      'Detect insecure Terraform and Kubernetes manifests using Checkov and tfsec',
      'Enforce least-privilege Dockerfiles: non-root users, pinned digests, and minimal base images',
      'Gate CI pipelines on severity thresholds while suppressing accepted-risk findings',
      'Sign and verify image provenance with cosign to defend against tampered artifacts',
    ],
  },
];
