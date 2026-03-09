import { PrismaClient, LearnCategory, LearnerLevel } from '@prisma/client';
import { SYSTEM_DESIGN_TOPICS } from '../src/learn/topics.config';
import { PROBLEM_SOLVING_TOPICS } from '../src/learn/topics-problem-solving.config';
import { DATA_STRUCTURES_TOPICS } from '../src/learn/topics-data-structures.config';
import { DESIGN_PATTERNS_TOPICS } from '../src/learn/topics-design-patterns.config';
import { DEVOPS_TOPICS } from '../src/learn/topics-devops.config';
import { FRONTEND_TOPICS } from '../src/learn/topics-frontend.config';
import { BACKEND_TOPICS } from '../src/learn/topics-backend.config';
import { MOBILE_TOPICS } from '../src/learn/topics-mobile.config';
import { AI_ML_TOPICS } from '../src/learn/topics-ai-ml.config';
import { SECURITY_TOPICS } from '../src/learn/topics-security.config';
import { DATA_ENGINEERING_TOPICS } from '../src/learn/topics-data-engineering.config';
import { IOS_TOPICS } from '../src/learn/topics-ios.config';
import { ANDROID_TOPICS } from '../src/learn/topics-android.config';
import { MICROSERVICES_TOPICS } from '../src/learn/topics-microservices.config';
import { TESTING_TOPICS } from '../src/learn/topics-testing.config';
import { CROSS_PLATFORM_TOPICS } from '../src/learn/topics-cross-platform.config';
// Fundamentals branch
import { ALGORITHMS_TOPICS } from '../src/learn/topics-algorithms.config';
import { OOP_TOPICS } from '../src/learn/topics-oop.config';
import { FUNCTIONAL_PROGRAMMING_TOPICS } from '../src/learn/topics-functional-programming.config';
import { CONCURRENCY_TOPICS } from '../src/learn/topics-concurrency.config';
import { DATABASES_FUNDAMENTALS_TOPICS } from '../src/learn/topics-databases-fundamentals.config';
import { CLEAN_CODE_TOPICS } from '../src/learn/topics-clean-code.config';
import { SOFTWARE_ENGINEERING_TOPICS } from '../src/learn/topics-software-engineering.config';
import { COMPUTER_NETWORKS_TOPICS } from '../src/learn/topics-computer-networks.config';
// Web Development branch
import { WEB_PERFORMANCE_TOPICS } from '../src/learn/topics-web-performance.config';
import { ACCESSIBILITY_TOPICS } from '../src/learn/topics-accessibility.config';
import { GRAPHQL_TOPICS } from '../src/learn/topics-graphql.config';
import { FULLSTACK_TOPICS } from '../src/learn/topics-fullstack.config';
import { PWA_TOPICS } from '../src/learn/topics-pwa.config';
import { TYPESCRIPT_TOPICS } from '../src/learn/topics-typescript.config';
import { CSS_ARCHITECTURE_TOPICS } from '../src/learn/topics-css-architecture.config';
import { REACT_ECOSYSTEM_TOPICS } from '../src/learn/topics-react-ecosystem.config';
import { REALTIME_WEB_TOPICS } from '../src/learn/topics-realtime-web.config';
// Mobile Development branch
import { FLUTTER_TOPICS } from '../src/learn/topics-flutter.config';
import { MOBILE_PERFORMANCE_TOPICS } from '../src/learn/topics-mobile-performance.config';
import { AR_VR_TOPICS } from '../src/learn/topics-ar-vr.config';
import { REACT_NATIVE_TOPICS } from '../src/learn/topics-react-native.config';
import { KOTLIN_MULTIPLATFORM_TOPICS } from '../src/learn/topics-kotlin-multiplatform.config';
import { MOBILE_ARCHITECTURE_TOPICS } from '../src/learn/topics-mobile-architecture.config';
import { MOBILE_CI_CD_TOPICS } from '../src/learn/topics-mobile-ci-cd.config';
// Architecture branch
import { DISTRIBUTED_SYSTEMS_TOPICS } from '../src/learn/topics-distributed-systems.config';
import { EVENT_DRIVEN_TOPICS } from '../src/learn/topics-event-driven.config';
import { CLOUD_ARCHITECTURE_TOPICS } from '../src/learn/topics-cloud-architecture.config';
import { DDD_TOPICS } from '../src/learn/topics-ddd.config';
import { API_DESIGN_TOPICS } from '../src/learn/topics-api-design.config';
import { DATABASE_DESIGN_TOPICS } from '../src/learn/topics-database-design.config';
import { MESSAGING_SYSTEMS_TOPICS } from '../src/learn/topics-messaging-systems.config';
import { SERVERLESS_TOPICS } from '../src/learn/topics-serverless.config';
import { CACHING_STRATEGIES_TOPICS } from '../src/learn/topics-caching-strategies.config';
// Data & AI branch
import { NLP_TOPICS } from '../src/learn/topics-nlp.config';
import { COMPUTER_VISION_TOPICS } from '../src/learn/topics-computer-vision.config';
import { MLOPS_TOPICS } from '../src/learn/topics-mlops.config';
import { BIG_DATA_TOPICS } from '../src/learn/topics-big-data.config';
import { DEEP_LEARNING_TOPICS } from '../src/learn/topics-deep-learning.config';
import { GENERATIVE_AI_TOPICS } from '../src/learn/topics-generative-ai.config';
import { DATA_SCIENCE_TOPICS } from '../src/learn/topics-data-science.config';
import { DATA_VISUALIZATION_TOPICS } from '../src/learn/topics-data-visualization.config';
import { RECOMMENDER_SYSTEMS_TOPICS } from '../src/learn/topics-recommender-systems.config';
// Infrastructure branch
import { KUBERNETES_TOPICS } from '../src/learn/topics-kubernetes.config';
import { CLOUD_PLATFORMS_TOPICS } from '../src/learn/topics-cloud-platforms.config';
import { NETWORKING_TOPICS } from '../src/learn/topics-networking.config';
import { OBSERVABILITY_TOPICS } from '../src/learn/topics-observability.config';
import { SRE_TOPICS } from '../src/learn/topics-sre.config';
import { TERRAFORM_TOPICS } from '../src/learn/topics-terraform.config';
import { DOCKER_TOPICS } from '../src/learn/topics-docker.config';
import { LINUX_TOPICS } from '../src/learn/topics-linux.config';
import { SERVICE_MESH_TOPICS } from '../src/learn/topics-service-mesh.config';
// Quality & Testing branch
import { MANUAL_TESTING_TOPICS } from '../src/learn/topics-manual-testing.config';
import { AUTOMATION_TOPICS } from '../src/learn/topics-automation.config';
import { API_TESTING_TOPICS } from '../src/learn/topics-api-testing.config';
import { PERFORMANCE_TESTING_TOPICS } from '../src/learn/topics-performance-testing.config';
import { MOBILE_QA_TOPICS } from '../src/learn/topics-mobile-qa.config';
import { TDD_TOPICS } from '../src/learn/topics-tdd.config';
import { CI_CD_TOPICS } from '../src/learn/topics-ci-cd.config';
import { SECURITY_TESTING_TOPICS } from '../src/learn/topics-security-testing.config';
import { ACCESSIBILITY_TESTING_TOPICS } from '../src/learn/topics-accessibility-testing.config';
import { TEST_MANAGEMENT_TOPICS } from '../src/learn/topics-test-management.config';
import { DATABASE_TESTING_TOPICS } from '../src/learn/topics-database-testing.config';
// Agile & Process branch
import { SCRUM_MASTER_TOPICS } from '../src/learn/topics-scrum-master.config';
import { PRODUCT_OWNER_TOPICS } from '../src/learn/topics-product-owner.config';
import { AGILE_COACHING_TOPICS } from '../src/learn/topics-agile-coaching.config';
import { KANBAN_TOPICS } from '../src/learn/topics-kanban.config';
import { LEAN_TOPICS } from '../src/learn/topics-lean.config';
import { PROJECT_MANAGEMENT_TOPICS } from '../src/learn/topics-project-management.config';
// Product Management branch
import { UX_RESEARCH_TOPICS } from '../src/learn/topics-ux-research.config';
import { PRODUCT_ANALYTICS_TOPICS } from '../src/learn/topics-product-analytics.config';
import { GROWTH_TOPICS } from '../src/learn/topics-growth.config';
// UX & Design branch
import { UI_DESIGN_TOPICS } from '../src/learn/topics-ui-design.config';
import { INTERACTION_DESIGN_TOPICS } from '../src/learn/topics-interaction-design.config';
import { UX_DESIGN_TOPICS } from '../src/learn/topics-ux-design.config';
import { DESIGN_SYSTEMS_TOPICS } from '../src/learn/topics-design-systems.config';
// Agile & Process (expanded)
import { SAFE_TOPICS } from '../src/learn/topics-safe.config';
import { SPRINT_PLANNING_TOPICS } from '../src/learn/topics-sprint-planning.config';
import { RETROSPECTIVES_TOPICS } from '../src/learn/topics-retrospectives.config';
import { AGILE_METRICS_TOPICS } from '../src/learn/topics-agile-metrics.config';
import { RELEASE_MANAGEMENT_TOPICS } from '../src/learn/topics-release-management.config';
import { STAKEHOLDER_MANAGEMENT_TOPICS } from '../src/learn/topics-stakeholder-management.config';
// Product Management (expanded)
import { PRODUCT_STRATEGY_TOPICS } from '../src/learn/topics-product-strategy.config';
import { PRODUCT_DISCOVERY_TOPICS } from '../src/learn/topics-product-discovery.config';
import { ROADMAPPING_TOPICS } from '../src/learn/topics-roadmapping.config';
import { USER_STORY_MAPPING_TOPICS } from '../src/learn/topics-user-story-mapping.config';
import { PRIORITIZATION_TOPICS } from '../src/learn/topics-prioritization.config';
import { AB_TESTING_TOPICS } from '../src/learn/topics-ab-testing.config';
import { PRODUCT_LED_GROWTH_TOPICS } from '../src/learn/topics-product-led-growth.config';
import { MARKET_RESEARCH_TOPICS } from '../src/learn/topics-market-research.config';
// UX & Design (expanded)
import { USER_TESTING_TOPICS } from '../src/learn/topics-user-testing.config';
import { INFORMATION_ARCHITECTURE_TOPICS } from '../src/learn/topics-information-architecture.config';
import { ACCESSIBILITY_DESIGN_TOPICS } from '../src/learn/topics-accessibility-design.config';
import { MOTION_DESIGN_TOPICS } from '../src/learn/topics-motion-design.config';
import { DESIGN_THINKING_TOPICS } from '../src/learn/topics-design-thinking.config';
import { CONTENT_STRATEGY_TOPICS } from '../src/learn/topics-content-strategy.config';

const prisma = new PrismaClient();

const CATEGORY_TOPIC_MAP: { category: LearnCategory; topics: typeof SYSTEM_DESIGN_TOPICS }[] = [
  { category: 'SYSTEM_DESIGN', topics: SYSTEM_DESIGN_TOPICS },
  { category: 'PROBLEM_SOLVING', topics: PROBLEM_SOLVING_TOPICS },
  { category: 'DATA_STRUCTURES', topics: DATA_STRUCTURES_TOPICS },
  { category: 'DESIGN_PATTERNS', topics: DESIGN_PATTERNS_TOPICS },
  { category: 'DEVOPS', topics: DEVOPS_TOPICS },
  { category: 'FRONTEND', topics: FRONTEND_TOPICS },
  { category: 'BACKEND', topics: BACKEND_TOPICS },
  { category: 'MOBILE', topics: MOBILE_TOPICS },
  { category: 'AI_ML', topics: AI_ML_TOPICS },
  { category: 'SECURITY', topics: SECURITY_TOPICS },
  { category: 'DATA_ENGINEERING', topics: DATA_ENGINEERING_TOPICS },
  { category: 'IOS', topics: IOS_TOPICS },
  { category: 'ANDROID', topics: ANDROID_TOPICS },
  { category: 'MICROSERVICES', topics: MICROSERVICES_TOPICS },
  { category: 'TESTING', topics: TESTING_TOPICS },
  { category: 'CROSS_PLATFORM', topics: CROSS_PLATFORM_TOPICS },
  // Fundamentals branch
  { category: 'ALGORITHMS', topics: ALGORITHMS_TOPICS },
  { category: 'OOP', topics: OOP_TOPICS },
  { category: 'FUNCTIONAL_PROGRAMMING', topics: FUNCTIONAL_PROGRAMMING_TOPICS },
  { category: 'CONCURRENCY', topics: CONCURRENCY_TOPICS },
  { category: 'DATABASES_FUNDAMENTALS', topics: DATABASES_FUNDAMENTALS_TOPICS },
  { category: 'CLEAN_CODE', topics: CLEAN_CODE_TOPICS },
  { category: 'SOFTWARE_ENGINEERING', topics: SOFTWARE_ENGINEERING_TOPICS },
  { category: 'COMPUTER_NETWORKS', topics: COMPUTER_NETWORKS_TOPICS },
  // Web Development branch
  { category: 'WEB_PERFORMANCE', topics: WEB_PERFORMANCE_TOPICS },
  { category: 'ACCESSIBILITY', topics: ACCESSIBILITY_TOPICS },
  { category: 'GRAPHQL', topics: GRAPHQL_TOPICS },
  { category: 'FULLSTACK', topics: FULLSTACK_TOPICS },
  { category: 'PWA', topics: PWA_TOPICS },
  { category: 'TYPESCRIPT', topics: TYPESCRIPT_TOPICS },
  { category: 'CSS_ARCHITECTURE', topics: CSS_ARCHITECTURE_TOPICS },
  { category: 'REACT_ECOSYSTEM', topics: REACT_ECOSYSTEM_TOPICS },
  { category: 'REALTIME_WEB', topics: REALTIME_WEB_TOPICS },
  // Mobile Development branch
  { category: 'FLUTTER', topics: FLUTTER_TOPICS },
  { category: 'MOBILE_PERFORMANCE', topics: MOBILE_PERFORMANCE_TOPICS },
  { category: 'AR_VR', topics: AR_VR_TOPICS },
  { category: 'REACT_NATIVE', topics: REACT_NATIVE_TOPICS },
  { category: 'KOTLIN_MULTIPLATFORM', topics: KOTLIN_MULTIPLATFORM_TOPICS },
  { category: 'MOBILE_ARCHITECTURE', topics: MOBILE_ARCHITECTURE_TOPICS },
  { category: 'MOBILE_CI_CD', topics: MOBILE_CI_CD_TOPICS },
  // Architecture branch
  { category: 'DISTRIBUTED_SYSTEMS', topics: DISTRIBUTED_SYSTEMS_TOPICS },
  { category: 'EVENT_DRIVEN', topics: EVENT_DRIVEN_TOPICS },
  { category: 'CLOUD_ARCHITECTURE', topics: CLOUD_ARCHITECTURE_TOPICS },
  { category: 'DDD', topics: DDD_TOPICS },
  { category: 'API_DESIGN', topics: API_DESIGN_TOPICS },
  { category: 'DATABASE_DESIGN', topics: DATABASE_DESIGN_TOPICS },
  { category: 'MESSAGING_SYSTEMS', topics: MESSAGING_SYSTEMS_TOPICS },
  { category: 'SERVERLESS', topics: SERVERLESS_TOPICS },
  { category: 'CACHING_STRATEGIES', topics: CACHING_STRATEGIES_TOPICS },
  // Data & AI branch
  { category: 'NLP', topics: NLP_TOPICS },
  { category: 'COMPUTER_VISION', topics: COMPUTER_VISION_TOPICS },
  { category: 'MLOPS', topics: MLOPS_TOPICS },
  { category: 'BIG_DATA', topics: BIG_DATA_TOPICS },
  { category: 'DEEP_LEARNING', topics: DEEP_LEARNING_TOPICS },
  { category: 'GENERATIVE_AI', topics: GENERATIVE_AI_TOPICS },
  { category: 'DATA_SCIENCE', topics: DATA_SCIENCE_TOPICS },
  { category: 'DATA_VISUALIZATION', topics: DATA_VISUALIZATION_TOPICS },
  { category: 'RECOMMENDER_SYSTEMS', topics: RECOMMENDER_SYSTEMS_TOPICS },
  // Infrastructure branch
  { category: 'KUBERNETES', topics: KUBERNETES_TOPICS },
  { category: 'CLOUD_PLATFORMS', topics: CLOUD_PLATFORMS_TOPICS },
  { category: 'NETWORKING', topics: NETWORKING_TOPICS },
  { category: 'OBSERVABILITY', topics: OBSERVABILITY_TOPICS },
  { category: 'SRE', topics: SRE_TOPICS },
  { category: 'TERRAFORM', topics: TERRAFORM_TOPICS },
  { category: 'DOCKER', topics: DOCKER_TOPICS },
  { category: 'LINUX', topics: LINUX_TOPICS },
  { category: 'SERVICE_MESH', topics: SERVICE_MESH_TOPICS },
  // Quality & Testing branch
  { category: 'MANUAL_TESTING', topics: MANUAL_TESTING_TOPICS },
  { category: 'AUTOMATION', topics: AUTOMATION_TOPICS },
  { category: 'API_TESTING', topics: API_TESTING_TOPICS },
  { category: 'PERFORMANCE_TESTING', topics: PERFORMANCE_TESTING_TOPICS },
  { category: 'MOBILE_QA', topics: MOBILE_QA_TOPICS },
  { category: 'TDD', topics: TDD_TOPICS },
  { category: 'CI_CD', topics: CI_CD_TOPICS },
  { category: 'SECURITY_TESTING', topics: SECURITY_TESTING_TOPICS },
  { category: 'ACCESSIBILITY_TESTING', topics: ACCESSIBILITY_TESTING_TOPICS },
  { category: 'TEST_MANAGEMENT', topics: TEST_MANAGEMENT_TOPICS },
  { category: 'DATABASE_TESTING', topics: DATABASE_TESTING_TOPICS },
  // Agile & Process branch
  { category: 'SCRUM_MASTER', topics: SCRUM_MASTER_TOPICS },
  { category: 'PRODUCT_OWNER', topics: PRODUCT_OWNER_TOPICS },
  { category: 'AGILE_COACHING', topics: AGILE_COACHING_TOPICS },
  { category: 'KANBAN', topics: KANBAN_TOPICS },
  { category: 'LEAN', topics: LEAN_TOPICS },
  { category: 'PROJECT_MANAGEMENT', topics: PROJECT_MANAGEMENT_TOPICS },
  // Product Management branch
  { category: 'UX_RESEARCH', topics: UX_RESEARCH_TOPICS },
  { category: 'PRODUCT_ANALYTICS', topics: PRODUCT_ANALYTICS_TOPICS },
  { category: 'GROWTH', topics: GROWTH_TOPICS },
  // UX & Design branch
  { category: 'UI_DESIGN', topics: UI_DESIGN_TOPICS },
  { category: 'INTERACTION_DESIGN', topics: INTERACTION_DESIGN_TOPICS },
  { category: 'UX_DESIGN', topics: UX_DESIGN_TOPICS },
  { category: 'DESIGN_SYSTEMS', topics: DESIGN_SYSTEMS_TOPICS },
  // Agile & Process (expanded)
  { category: 'SAFE', topics: SAFE_TOPICS },
  { category: 'SPRINT_PLANNING', topics: SPRINT_PLANNING_TOPICS },
  { category: 'RETROSPECTIVES', topics: RETROSPECTIVES_TOPICS },
  { category: 'AGILE_METRICS', topics: AGILE_METRICS_TOPICS },
  { category: 'RELEASE_MANAGEMENT', topics: RELEASE_MANAGEMENT_TOPICS },
  { category: 'STAKEHOLDER_MANAGEMENT', topics: STAKEHOLDER_MANAGEMENT_TOPICS },
  // Product Management (expanded)
  { category: 'PRODUCT_STRATEGY', topics: PRODUCT_STRATEGY_TOPICS },
  { category: 'PRODUCT_DISCOVERY', topics: PRODUCT_DISCOVERY_TOPICS },
  { category: 'ROADMAPPING', topics: ROADMAPPING_TOPICS },
  { category: 'USER_STORY_MAPPING', topics: USER_STORY_MAPPING_TOPICS },
  { category: 'PRIORITIZATION', topics: PRIORITIZATION_TOPICS },
  { category: 'AB_TESTING', topics: AB_TESTING_TOPICS },
  { category: 'PRODUCT_LED_GROWTH', topics: PRODUCT_LED_GROWTH_TOPICS },
  { category: 'MARKET_RESEARCH', topics: MARKET_RESEARCH_TOPICS },
  // UX & Design (expanded)
  { category: 'USER_TESTING', topics: USER_TESTING_TOPICS },
  { category: 'INFORMATION_ARCHITECTURE', topics: INFORMATION_ARCHITECTURE_TOPICS },
  { category: 'ACCESSIBILITY_DESIGN', topics: ACCESSIBILITY_DESIGN_TOPICS },
  { category: 'MOTION_DESIGN', topics: MOTION_DESIGN_TOPICS },
  { category: 'DESIGN_THINKING', topics: DESIGN_THINKING_TOPICS },
  { category: 'CONTENT_STRATEGY', topics: CONTENT_STRATEGY_TOPICS },
];

async function main() {
  console.log('Seeding LearnTopic table...');

  let created = 0;
  let updated = 0;

  for (const { category, topics } of CATEGORY_TOPIC_MAP) {
    for (const topic of topics) {
      const level = topic.level as LearnerLevel;

      await prisma.learnTopic.upsert({
        where: { slug: topic.slug },
        create: {
          slug: topic.slug,
          title: topic.title,
          description: topic.description,
          category,
          level,
          order: topic.order,
          estimatedMinutes: topic.estimatedMinutes,
          learningObjectives: topic.learningObjectives,
          isActive: true,
        },
        update: {
          title: topic.title,
          description: topic.description,
          category,
          level,
          order: topic.order,
          estimatedMinutes: topic.estimatedMinutes,
          learningObjectives: topic.learningObjectives,
        },
      });

      const existing = await prisma.learnTopic.findUnique({ where: { slug: topic.slug } });
      if (existing) {
        updated++;
      } else {
        created++;
      }
    }
  }

  const total = await prisma.learnTopic.count();
  console.log(`Done! Total topics in DB: ${total} (seeded ${CATEGORY_TOPIC_MAP.reduce((n, c) => n + c.topics.length, 0)} topics)`);
}

main()
  .catch((e) => {
    console.error('Error seeding topics:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
