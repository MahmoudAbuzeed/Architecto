import type { TopicConfig } from './topics.config';

export const TERRAFORM_TOPICS: TopicConfig[] = [
  {
    slug: 'tf-fundamentals',
    title: 'Terraform Fundamentals',
    description:
      'Provision infrastructure as code with Terraform — providers, resources, and the plan/apply workflow.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 25,
    learningObjectives: [
      'Explain infrastructure as code and its benefits',
      'Initialize Terraform and configure providers (AWS, GCP, Azure)',
      'Write resource configurations in HCL',
      'Run terraform plan and apply safely',
      'Understand the Terraform state file and its importance',
    ],
  },
  {
    slug: 'tf-variables-outputs',
    title: 'Variables, Outputs & Data Sources',
    description:
      'Make Terraform configurations reusable and composable with variables, locals, and outputs.',
    level: 'BEGINNER',
    order: 2,
    estimatedMinutes: 20,
    learningObjectives: [
      'Define input variables with types and validation',
      'Use local values to avoid repetition',
      'Define outputs for module composition',
      'Use data sources to reference existing infrastructure',
      'Manage variable values with tfvars files and environment variables',
    ],
  },
  {
    slug: 'tf-state',
    title: 'Terraform State Management',
    description:
      'Understand Terraform state — remote backends, state locking, and state manipulation.',
    level: 'BEGINNER',
    order: 3,
    estimatedMinutes: 25,
    learningObjectives: [
      'Configure remote state with S3 + DynamoDB or Terraform Cloud',
      'Understand state locking and why it prevents concurrent modifications',
      'Use terraform state commands: list, show, mv, rm',
      'Import existing resources into Terraform state',
      'Handle state corruption and recovery',
    ],
  },
  {
    slug: 'tf-modules',
    title: 'Terraform Modules',
    description:
      'Build reusable, composable infrastructure components with Terraform modules.',
    level: 'INTERMEDIATE',
    order: 4,
    estimatedMinutes: 30,
    learningObjectives: [
      'Create and use child modules',
      'Design module interfaces: variables, outputs, and documentation',
      'Use the Terraform Registry for community modules',
      'Apply module versioning with Git tags',
      'Design a module library for your organization',
    ],
  },
  {
    slug: 'tf-workspaces',
    title: 'Workspaces & Multi-Environment',
    description:
      'Manage multiple environments (dev, staging, prod) with Terraform workspaces and directory structure.',
    level: 'INTERMEDIATE',
    order: 5,
    estimatedMinutes: 25,
    learningObjectives: [
      'Use Terraform workspaces for environment isolation',
      'Apply directory-based environment separation',
      'Use workspace-conditional logic in configurations',
      'Apply Terragrunt for DRY multi-environment Terraform',
      'Manage environment-specific variable overrides',
    ],
  },
  {
    slug: 'tf-ci-cd',
    title: 'Terraform in CI/CD',
    description:
      'Automate infrastructure deployments with Terraform in GitHub Actions, GitLab CI, and Atlantis.',
    level: 'INTERMEDIATE',
    order: 6,
    estimatedMinutes: 25,
    learningObjectives: [
      'Set up a GitHub Actions workflow for terraform plan + apply',
      'Use Atlantis for PR-based Terraform workflow',
      'Configure Terraform Cloud for remote runs and remote state',
      'Apply OPA/Sentinel for policy-as-code enforcement',
      'Implement Terraform in a GitOps workflow with environment promotion',
    ],
  },
  {
    slug: 'tf-testing',
    title: 'Testing Terraform',
    description:
      'Test infrastructure code with Terratest, tflint, and built-in Terraform tests.',
    level: 'INTERMEDIATE',
    order: 7,
    estimatedMinutes: 25,
    learningObjectives: [
      'Write Terratest integration tests for Terraform modules',
      'Apply tflint for static analysis and best practice checks',
      'Use checkov for security compliance scanning',
      'Write Terraform built-in tests (terraform test)',
      'Test modules in isolated environments',
    ],
  },
  {
    slug: 'tf-drift',
    title: 'Drift Detection & Remediation',
    description:
      'Detect and fix infrastructure drift — when real state diverges from the Terraform definition.',
    level: 'ADVANCED',
    order: 8,
    estimatedMinutes: 25,
    learningObjectives: [
      'Run terraform plan on a schedule to detect drift',
      'Use Driftctl for comprehensive drift detection',
      'Implement automated drift remediation with CI',
      'Handle manual changes safely: import vs re-create',
      'Prevent drift with policy enforcement and change control',
    ],
  },
  {
    slug: 'tf-advanced-patterns',
    title: 'Advanced Terraform Patterns',
    description:
      'Apply advanced Terraform patterns — dynamic blocks, for_each, count, and provider meta-arguments.',
    level: 'ADVANCED',
    order: 9,
    estimatedMinutes: 30,
    learningObjectives: [
      'Apply for_each for creating multiple similar resources',
      'Use dynamic blocks for conditional nested blocks',
      'Apply depends_on for explicit dependency ordering',
      'Use count with conditional resource creation',
      'Implement provider aliases for multi-region/account deployments',
    ],
  },
  {
    slug: 'tf-alternatives',
    title: 'IaC Alternatives: Pulumi & CDK',
    description:
      'Compare Terraform with Pulumi, AWS CDK, and CDK for Terraform — choose the right tool.',
    level: 'ADVANCED',
    order: 10,
    estimatedMinutes: 25,
    learningObjectives: [
      'Compare Terraform HCL vs Pulumi (TypeScript/Python) vs CDK',
      'Build the same infrastructure in Pulumi and compare the experience',
      'Use AWS CDK for strongly typed AWS infrastructure',
      'Apply CDK for Terraform (CDKTF) to use familiar languages with Terraform providers',
      'Choose IaC tool based on team skills and organizational context',
    ],
  },
];
