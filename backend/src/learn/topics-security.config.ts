import type { TopicConfig } from './topics.config';

// ═══════════════════════════════════════════════════════════════════════
// SECURITY — BEGINNER: Security fundamentals every engineer must know.
// ═══════════════════════════════════════════════════════════════════════

const SECURITY_BEGINNER: TopicConfig[] = [
  {
    slug: 'sec-security-mindset',
    title: 'The Security Mindset',
    description:
      'Security starts with thinking like an attacker. Learn adversarial thinking, threat modeling basics, and why security must be built in — not bolted on.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Adopt an adversarial mindset: think about how systems can be abused',
      'Understand the CIA Triad: Confidentiality, Integrity, Availability',
      'Apply the principle of least privilege to access control decisions',
      'Explain defense in depth and why no single control is sufficient',
      'Identify the human element as often the weakest security link',
    ],
  },
  {
    slug: 'sec-owasp-top-10',
    title: 'OWASP Top 10 Web Vulnerabilities',
    description:
      "The OWASP Top 10 is the security industry's most referenced list of critical web application risks. Learn each vulnerability, how it's exploited, and how to prevent it.",
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain Broken Access Control and implement object-level authorization checks',
      'Understand Injection attacks (SQL, OS, LDAP) and prevent them with parameterized queries',
      'Describe XSS types (reflected, stored, DOM) and apply output encoding',
      'Identify Insecure Design and apply secure-by-default design patterns',
      'Recognize Security Misconfiguration and apply hardening checklists',
    ],
  },
  {
    slug: 'sec-authentication-best-practices',
    title: 'Authentication Best Practices',
    description:
      'Authentication is the front door of your system. Learn password policies, hashing, MFA, session management, and how to prevent credential attacks.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Hash passwords with bcrypt (cost factor 12+) and understand why MD5/SHA1 fail',
      'Implement Multi-Factor Authentication (TOTP, SMS, hardware keys)',
      'Apply session management: secure, HttpOnly, SameSite cookie attributes',
      'Protect against brute force with account lockout and rate limiting',
      'Implement "Have I Been Pwned" API integration to block breached passwords',
    ],
  },
  {
    slug: 'sec-https-tls',
    title: 'HTTPS & TLS',
    description:
      'HTTPS protects data in transit. Learn TLS handshake mechanics, certificate chains, certificate pinning, HSTS, and how to configure servers for A+ SSL ratings.',
    level: 'BEGINNER',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Explain the TLS handshake: ClientHello, ServerHello, certificate verification',
      'Understand certificate chains: leaf, intermediate, and root certificates',
      'Configure HSTS to enforce HTTPS and prevent downgrade attacks',
      "Obtain free certificates with Let's Encrypt and configure auto-renewal",
      'Test TLS configuration with SSL Labs and fix common misconfigurations',
    ],
  },
  {
    slug: 'sec-sql-injection',
    title: 'SQL Injection Prevention',
    description:
      'SQL injection is still the most common critical vulnerability. Learn how it works, how to test for it, and multiple layers of defense with parameterized queries and ORMs.',
    level: 'BEGINNER',
    order: 5,
    estimatedMinutes: 30,
    learningObjectives: [
      'Exploit a basic SQL injection to understand how attackers think',
      'Prevent SQLi with parameterized queries and prepared statements',
      'Use ORMs (Prisma, SQLAlchemy) safely and identify risky raw query patterns',
      'Apply least-privilege database users to limit injection blast radius',
      'Test for SQLi with sqlmap and identify vulnerable endpoints',
    ],
  },
  {
    slug: 'sec-xss-csrf',
    title: 'XSS & CSRF Attacks',
    description:
      'Learn the two most common browser-based attacks. Understand how XSS steals sessions and CSRF forces actions, and apply CSP, token validation, and SameSite cookies.',
    level: 'BEGINNER',
    order: 6,
    estimatedMinutes: 30,
    learningObjectives: [
      'Demonstrate a stored XSS attack and understand the cookie theft vector',
      'Prevent XSS with output encoding, innerHTML alternatives, and DOMPurify',
      'Configure Content Security Policy (CSP) to block inline script injection',
      'Explain CSRF and why SameSite=Lax cookies dramatically reduce risk',
      "Implement CSRF tokens for APIs that can't rely on SameSite cookies",
    ],
  },
  {
    slug: 'sec-secure-coding',
    title: 'Secure Coding Principles',
    description:
      'Security starts in the editor. Learn secure coding principles: input validation, output encoding, error handling, logging, and avoiding common implementation mistakes.',
    level: 'BEGINNER',
    order: 7,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply input validation: whitelist allowed values, reject everything else',
      'Encode output appropriately for the context (HTML, JS, URL, SQL)',
      'Handle errors without leaking sensitive information to clients',
      'Log security events (auth failures, permission denials) for audit trails',
      'Avoid common pitfalls: hardcoded credentials, weak crypto, and timing attacks',
    ],
  },
  {
    slug: 'sec-secrets-management-basics',
    title: 'Secrets & Credential Management',
    description:
      'Exposed credentials cause the most damaging breaches. Learn how to handle API keys, database passwords, and tokens securely throughout the development lifecycle.',
    level: 'BEGINNER',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain why credentials in code are a critical vulnerability',
      'Use environment variables and secret managers (Vault, AWS Secrets Manager)',
      'Detect leaked credentials with git-secrets and GitHub secret scanning',
      'Rotate exposed credentials immediately and assess blast radius',
      'Implement the principle of least privilege for all credential access',
    ],
  },
  {
    slug: 'sec-network-security-basics',
    title: 'Network Security Basics',
    description:
      'Secure your infrastructure network. Learn firewalls, network segmentation, VPNs, DMZ architecture, and how to apply defense in depth at the network layer.',
    level: 'BEGINNER',
    order: 9,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure firewall rules with the principle of least privilege',
      'Design a DMZ architecture to isolate public-facing services',
      'Implement network segmentation to limit lateral movement',
      'Set up a VPN for secure remote access to internal resources',
      'Monitor network traffic for anomalies with security information (SIEM)',
    ],
  },
  {
    slug: 'sec-vulnerability-management',
    title: 'Vulnerability Management',
    description:
      'Vulnerabilities are found every day. Learn how to track CVEs, prioritize patching, manage SLAs, and build a vulnerability management program.',
    level: 'BEGINNER',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain CVE, CVSS scoring, and how to prioritize vulnerabilities',
      'Scan infrastructure and dependencies for known vulnerabilities',
      'Define patching SLAs based on CVSS severity (critical: 24h, high: 7d)',
      'Track vulnerability remediation with a vulnerability management platform',
      'Integrate vulnerability scanning into CI/CD for continuous assessment',
    ],
  },
  {
    slug: 'sec-social-engineering',
    title: 'Social Engineering & Phishing',
    description:
      'The most sophisticated technical security fails when humans are tricked. Learn phishing techniques, spear phishing, pretexting, and how to build security awareness.',
    level: 'BEGINNER',
    order: 11,
    estimatedMinutes: 20,
    learningObjectives: [
      'Identify phishing tactics: lookalike domains, urgency cues, and authority spoofing',
      "Distinguish spear phishing from bulk phishing and explain why it's harder to detect",
      'Design security awareness training that actually changes behavior',
      'Implement anti-phishing technical controls: DMARC, SPF, DKIM',
      'Simulate phishing campaigns to measure and improve user susceptibility',
    ],
  },
  {
    slug: 'sec-compliance-basics',
    title: 'Security Compliance Basics',
    description:
      'Many industries require security compliance. Learn the basics of GDPR, SOC 2, ISO 27001, HIPAA, and PCI-DSS and how they affect software engineering.',
    level: 'BEGINNER',
    order: 12,
    estimatedMinutes: 25,
    learningObjectives: [
      'Summarize GDPR requirements relevant to software engineers: data minimization, breach notification',
      'Explain what SOC 2 Type II compliance means for SaaS companies',
      'Identify PCI-DSS requirements that affect payment processing applications',
      "Understand HIPAA's impact on applications handling health data",
      'Map ISO 27001 controls to engineering practices',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// SECURITY — INTERMEDIATE
// ═══════════════════════════════════════════════════════════════════════

const SECURITY_INTERMEDIATE: TopicConfig[] = [
  {
    slug: 'sec-threat-modeling',
    title: 'Threat Modeling',
    description:
      "Systematically identify threats before they're exploited. Learn STRIDE, PASTA, and MITRE ATT&CK to enumerate threats and design countermeasures.",
    level: 'INTERMEDIATE',
    order: 13,
    estimatedMinutes: 40,
    learningObjectives: [
      'Apply STRIDE to enumerate threats: Spoofing, Tampering, Repudiation, Information Disclosure, DoS, Elevation of Privilege',
      'Draw data flow diagrams (DFDs) as the foundation of threat modeling',
      'Use MITRE ATT&CK framework to map real adversary techniques',
      'Prioritize threats by likelihood and impact using risk scoring',
      'Integrate threat modeling into the design phase of your SDLC',
    ],
  },
  {
    slug: 'sec-penetration-testing',
    title: 'Web Application Penetration Testing',
    description:
      'Find vulnerabilities before attackers do. Learn the penetration testing methodology, Burp Suite, OWASP WSTG, and how to write professional security assessment reports.',
    level: 'INTERMEDIATE',
    order: 14,
    estimatedMinutes: 45,
    learningObjectives: [
      'Follow the pentest methodology: reconnaissance, scanning, exploitation, reporting',
      'Use Burp Suite for intercepting, modifying, and replaying HTTP requests',
      'Test for OWASP Top 10 vulnerabilities using the WSTG checklist',
      'Exploit a broken access control vulnerability and document the finding',
      'Write a professional penetration testing report with CVSS scores and remediation',
    ],
  },
  {
    slug: 'sec-cryptography',
    title: 'Cryptography for Engineers',
    description:
      'Cryptography protects data at rest and in transit. Learn symmetric and asymmetric encryption, hashing, digital signatures, PKI, and how to use cryptography correctly.',
    level: 'INTERMEDIATE',
    order: 15,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain symmetric (AES-GCM) and asymmetric (RSA, ECC) encryption with use cases',
      'Use cryptographic hashing (SHA-256, SHA-3) correctly vs password hashing (Argon2)',
      'Implement digital signatures with RSA or ECDSA for message integrity',
      'Understand PKI: certificate authorities, chains of trust, and revocation',
      'Apply envelope encryption for encrypting large data with KMS-managed keys',
    ],
  },
  {
    slug: 'sec-oauth-oidc',
    title: 'OAuth 2.0 & OpenID Connect',
    description:
      'Modern identity and access delegation. Learn OAuth 2.0 flows, OIDC, JWTs, PKCE, and how to implement secure authentication with third-party identity providers.',
    level: 'INTERMEDIATE',
    order: 16,
    estimatedMinutes: 40,
    learningObjectives: [
      'Explain OAuth 2.0 authorization code flow with PKCE',
      'Differentiate authentication (OIDC) from authorization (OAuth 2.0)',
      'Validate JWT access tokens: signature, expiry, audience, and issuer',
      'Implement OAuth 2.0 with Okta, Auth0, or Keycloak',
      'Avoid OAuth 2.0 implementation pitfalls: state parameter, redirect URI validation',
    ],
  },
  {
    slug: 'sec-zero-trust',
    title: 'Zero Trust Architecture',
    description:
      'Never trust, always verify. Learn Zero Trust principles, microsegmentation, identity-based access, and how companies like Google implemented BeyondCorp.',
    level: 'INTERMEDIATE',
    order: 17,
    estimatedMinutes: 35,
    learningObjectives: [
      'Explain Zero Trust: why perimeter security fails and why identity is the new perimeter',
      'Implement microsegmentation to limit lateral movement after a breach',
      'Apply continuous verification: authenticate and authorize every request',
      'Design a Zero Trust network access (ZTNA) solution for remote workers',
      'Migrate from VPN-based access to a Zero Trust model',
    ],
  },
  {
    slug: 'sec-api-security',
    title: 'API Security Testing',
    description:
      'APIs are the most targeted attack surface. Learn OWASP API Top 10, API fuzzing, authentication bypass, mass assignment, and security testing with specialized tools.',
    level: 'INTERMEDIATE',
    order: 18,
    estimatedMinutes: 40,
    learningObjectives: [
      'Test for OWASP API Security Top 10: BOLA, BFLA, mass assignment, and SSRF',
      'Use FFUF or Postman for API fuzzing and parameter tampering',
      'Test GraphQL APIs for introspection exposure and batching attacks',
      'Bypass JWT authentication with algorithm confusion attacks',
      'Document API security findings and map to remediation priorities',
    ],
  },
  {
    slug: 'sec-cloud-security',
    title: 'Cloud Security',
    description:
      'Cloud misconfigurations are a leading cause of breaches. Learn AWS/GCP/Azure IAM hardening, S3 bucket security, VPC security groups, and cloud security monitoring.',
    level: 'INTERMEDIATE',
    order: 19,
    estimatedMinutes: 40,
    learningObjectives: [
      'Audit AWS IAM for overly permissive roles and unused credentials',
      'Secure S3 buckets: block public access, enable encryption, and access logging',
      'Configure VPC security groups and NACLs with least-privilege network access',
      'Use AWS Security Hub, GuardDuty, and Config for continuous compliance monitoring',
      'Implement CloudTrail for API audit logging and investigate suspicious activity',
    ],
  },
  {
    slug: 'sec-incident-response',
    title: 'Incident Response',
    description:
      "When you're breached, response speed matters. Learn the incident response lifecycle, forensics, containment strategies, and how to conduct a security postmortem.",
    level: 'INTERMEDIATE',
    order: 20,
    estimatedMinutes: 35,
    learningObjectives: [
      'Execute an incident response plan: detect, contain, eradicate, recover, learn',
      'Perform initial triage to determine incident scope and severity',
      'Collect and preserve forensic evidence without destroying it',
      'Isolate compromised systems to prevent lateral movement',
      'Conduct a blameless security postmortem and implement lasting fixes',
    ],
  },
  {
    slug: 'sec-sast-dast',
    title: 'SAST, DAST & Security Testing',
    description:
      'Integrate security testing into the SDLC. Learn Static Application Security Testing, Dynamic Application Security Testing, and how to shift security left.',
    level: 'INTERMEDIATE',
    order: 21,
    estimatedMinutes: 35,
    learningObjectives: [
      'Configure Semgrep or SonarQube for SAST scanning in CI/CD',
      'Run OWASP ZAP for automated DAST against staging environments',
      'Triage SAST findings: suppress false positives and prioritize true positives',
      'Implement security unit tests for authentication and authorization logic',
      'Build a security champion program to scale security across engineering teams',
    ],
  },
  {
    slug: 'sec-supply-chain',
    title: 'Software Supply Chain Security',
    description:
      'The SolarWinds and Log4Shell attacks exposed supply chain risks. Learn dependency security, SBOM, code signing, artifact verification, and secure build pipelines.',
    level: 'INTERMEDIATE',
    order: 22,
    estimatedMinutes: 35,
    learningObjectives: [
      'Generate a Software Bill of Materials (SBOM) with Syft',
      'Scan SBOMs for known vulnerabilities with Grype',
      'Sign release artifacts with Sigstore/cosign for supply chain integrity',
      'Implement dependency pinning and automated PR security updates with Dependabot',
      'Design a secure build pipeline that produces verifiable artifacts',
    ],
  },
  {
    slug: 'sec-container-security',
    title: 'Container & Kubernetes Security',
    description:
      'Containerized environments need specialized security. Learn image scanning, pod security, network policies, RBAC, and runtime threat detection.',
    level: 'INTERMEDIATE',
    order: 23,
    estimatedMinutes: 40,
    learningObjectives: [
      'Scan container images for CVEs with Trivy and enforce image policies',
      'Apply Pod Security Standards to restrict privileged containers',
      'Configure Kubernetes RBAC with minimal permissions for service accounts',
      'Implement NetworkPolicies to enforce pod-level network isolation',
      'Detect runtime threats with Falco rules for anomalous container behavior',
    ],
  },
  {
    slug: 'sec-data-protection',
    title: 'Data Protection & Encryption at Rest',
    description:
      'Protect sensitive data even if storage is compromised. Learn encryption at rest, key management, database encryption, and data classification frameworks.',
    level: 'INTERMEDIATE',
    order: 24,
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply a data classification framework to identify sensitive data',
      'Encrypt sensitive database fields with application-layer encryption',
      'Use AWS KMS, GCP KMS, or HashiCorp Vault for key management',
      'Implement field-level encryption for PII in multi-tenant systems',
      'Apply data masking and tokenization for compliance environments',
    ],
  },
];

// ═══════════════════════════════════════════════════════════════════════
// SECURITY — ADVANCED
// ═══════════════════════════════════════════════════════════════════════

const SECURITY_ADVANCED: TopicConfig[] = [
  {
    slug: 'sec-red-team',
    title: 'Red Team Operations',
    description:
      'Think and act like an advanced adversary. Learn red team methodology, C2 frameworks, lateral movement, persistence, and how to run realistic adversarial simulations.',
    level: 'ADVANCED',
    order: 25,
    estimatedMinutes: 55,
    learningObjectives: [
      'Plan and execute a full red team engagement: scope, rules of engagement, reporting',
      'Set up a C2 (Command & Control) framework like Cobalt Strike or Sliver',
      'Perform lateral movement: pass-the-hash, Kerberoasting, and privilege escalation',
      'Establish persistence mechanisms while avoiding EDR detection',
      'Write a red team report with attack narrative and blue team recommendations',
    ],
  },
  {
    slug: 'sec-advanced-crypto',
    title: 'Advanced Cryptography',
    description:
      'Cryptography at the frontier: post-quantum algorithms, homomorphic encryption, zero-knowledge proofs, and secure multi-party computation.',
    level: 'ADVANCED',
    order: 26,
    estimatedMinutes: 55,
    learningObjectives: [
      'Explain the threat quantum computing poses to current cryptography',
      'Describe NIST post-quantum cryptography standards: CRYSTALS-Kyber and Dilithium',
      'Apply zero-knowledge proofs for authentication without revealing secrets',
      'Explain homomorphic encryption and its applications for privacy-preserving computation',
      'Migrate a system from RSA-2048 to elliptic curve and post-quantum algorithms',
    ],
  },
  {
    slug: 'sec-secure-sdlc',
    title: 'Secure Software Development Lifecycle',
    description:
      'Build security into every phase of software development. Design a comprehensive SSDLC with threat modeling, security requirements, code review, and security testing gates.',
    level: 'ADVANCED',
    order: 27,
    estimatedMinutes: 50,
    learningObjectives: [
      'Design a Secure SDLC with security activities at every phase',
      'Write security requirements from threat model findings',
      'Conduct security-focused code reviews using a structured checklist',
      'Implement security testing gates in CI/CD with failure thresholds',
      'Measure SSDLC maturity using the OWASP SAMM or BSIMM frameworks',
    ],
  },
  {
    slug: 'sec-malware-analysis',
    title: 'Malware Analysis',
    description:
      'Understand what malware does to defend against it. Learn static analysis, dynamic analysis in sandboxes, reverse engineering with Ghidra, and indicator extraction.',
    level: 'ADVANCED',
    order: 28,
    estimatedMinutes: 55,
    learningObjectives: [
      'Perform static malware analysis: strings, imports, entropy, and file structure',
      'Run malware safely in an isolated sandbox and capture behavioral indicators',
      'Disassemble and analyze malware with Ghidra or IDA Free',
      'Extract indicators of compromise (IOCs) for threat intelligence sharing',
      'Classify malware families by behavioral and code signatures',
    ],
  },
  {
    slug: 'sec-security-architecture',
    title: 'Security Architecture Design',
    description:
      'Design security into complex systems from the ground up. Learn security architecture patterns, defense-in-depth design, and how to produce security architecture documents.',
    level: 'ADVANCED',
    order: 29,
    estimatedMinutes: 50,
    learningObjectives: [
      'Apply security architecture patterns: defense-in-depth, bulkhead, and security gateway',
      'Design a security architecture for a multi-tenant SaaS application',
      'Create security architecture documentation using SABSA or TOGAF frameworks',
      'Review a proposed architecture and identify security risks and compensating controls',
      'Balance security controls against performance, usability, and cost',
    ],
  },
  {
    slug: 'sec-soc-operations',
    title: 'Security Operations Center (SOC)',
    description:
      'Run a world-class security operations function. Learn SIEM, SOAR, threat hunting, detection engineering, and how to build a high-fidelity alert pipeline.',
    level: 'ADVANCED',
    order: 30,
    estimatedMinutes: 50,
    learningObjectives: [
      'Architect a SIEM pipeline: log sources, parsing, correlation, and alerting',
      'Write Sigma detection rules for adversary techniques from MITRE ATT&CK',
      'Build a SOAR playbook to automate incident response actions',
      'Conduct proactive threat hunting using behavioral analytics',
      'Measure SOC effectiveness with MTTD, MTTR, and false positive rates',
    ],
  },
  {
    slug: 'sec-application-security-program',
    title: 'Building an Application Security Program',
    description:
      'Scale security across an engineering organization. Learn how to build an AppSec program: security champions, bug bounty, security testing, and measuring maturity.',
    level: 'ADVANCED',
    order: 31,
    estimatedMinutes: 45,
    learningObjectives: [
      'Design an application security program with clear ownership and objectives',
      'Launch a security champions program that embeds security in engineering teams',
      'Set up a responsible disclosure and bug bounty program',
      'Measure security program maturity with BSIMM or OWASP SAMM',
      'Present security program ROI to executive stakeholders',
    ],
  },
  {
    slug: 'sec-privacy-engineering',
    title: 'Privacy Engineering',
    description:
      'Privacy by design is a regulatory requirement and competitive advantage. Learn privacy engineering principles, GDPR technical requirements, and PIA frameworks.',
    level: 'ADVANCED',
    order: 32,
    estimatedMinutes: 45,
    learningObjectives: [
      'Apply Privacy by Design principles: data minimization, purpose limitation, storage limits',
      'Conduct a Privacy Impact Assessment (PIA) for a new product feature',
      'Implement data subject rights: access, deletion, portability, and correction',
      'Apply pseudonymization and anonymization techniques to protect PII',
      'Design a consent management platform compliant with GDPR and CCPA',
    ],
  },
  {
    slug: 'sec-hardware-security',
    title: 'Hardware & Physical Security',
    description:
      'Digital security depends on physical security. Learn hardware security modules (HSMs), secure enclaves (SGX, TrustZone), physical attacks, and supply chain integrity.',
    level: 'ADVANCED',
    order: 33,
    estimatedMinutes: 45,
    learningObjectives: [
      'Use Hardware Security Modules (HSMs) for cryptographic key protection',
      'Implement Intel SGX or AMD SEV for secure enclave computation',
      'Understand physical attacks: cold boot, side-channel, and fault injection',
      'Apply physical security controls: badge access, CCTV, and data center security',
      'Verify hardware supply chain integrity with firmware attestation',
    ],
  },
  {
    slug: 'sec-threat-intelligence',
    title: 'Threat Intelligence',
    description:
      'Know your adversaries before they attack. Learn threat intelligence lifecycle, STIX/TAXII, APT tracking, and how to operationalize intelligence in your defenses.',
    level: 'ADVANCED',
    order: 34,
    estimatedMinutes: 45,
    learningObjectives: [
      'Define tactical, operational, and strategic threat intelligence',
      'Collect and parse threat intelligence from OSINT, ISACs, and commercial feeds',
      'Represent and share intelligence with STIX 2.1 and TAXII',
      'Track advanced persistent threats (APTs) with the Diamond Model',
      'Integrate threat intelligence into SIEM rules and incident response playbooks',
    ],
  },
  {
    slug: 'sec-ai-security',
    title: 'AI & LLM Security',
    description:
      'AI systems introduce new attack surfaces. Learn prompt injection, model theft, adversarial attacks, and how to build and operate AI systems securely.',
    level: 'ADVANCED',
    order: 35,
    estimatedMinutes: 50,
    learningObjectives: [
      'Exploit prompt injection vulnerabilities in LLM-powered applications',
      'Defend against indirect prompt injection from untrusted data sources',
      'Apply adversarial robustness techniques to prevent model evasion',
      'Protect ML models from model extraction and membership inference attacks',
      'Design security controls for AI agents with tool use capabilities',
    ],
  },
  {
    slug: 'sec-security-case-study',
    title: 'Security Architecture Case Study',
    description:
      'Design end-to-end security for a high-stakes application. Synthesize threat modeling, secure architecture, detection, and response into a comprehensive security design.',
    level: 'ADVANCED',
    order: 36,
    estimatedMinutes: 55,
    learningObjectives: [
      'Conduct a full threat model for a financial trading platform',
      'Design security controls for each identified threat with cost-benefit analysis',
      'Create a detection and response plan with specific SIEM rules and playbooks',
      'Specify a security testing plan covering SAST, DAST, pentest, and red team',
      'Present the security architecture to a simulated CISO and board audience',
    ],
  },
];

export const SECURITY_TOPICS: TopicConfig[] = [
  ...SECURITY_BEGINNER,
  ...SECURITY_INTERMEDIATE,
  ...SECURITY_ADVANCED,
];
