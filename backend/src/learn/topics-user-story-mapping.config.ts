import type { TopicConfig } from './topics.config';

export const USER_STORY_MAPPING_TOPICS: TopicConfig[] = [
  {
    slug: 'usm-backbone-and-activities',
    title: 'Story Map Backbone & User Activities',
    description:
      'Learn the fundamentals of Jeff Patton\'s User Story Mapping technique. Understand how to lay out the narrative backbone of user activities and tasks that form the top-level structure of a story map, providing a shared understanding of the user journey.',
    level: 'BEGINNER',
    order: 1,
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the purpose of a user story map and how it differs from a flat product backlog',
      'Identify user activities (big goals) and decompose them into sequential user tasks',
      'Arrange tasks left-to-right in narrative flow to form the story map backbone',
      'Add user story details beneath each task to represent specific interactions and variations',
      'Facilitate a collaborative story mapping workshop with cross-functional team members',
    ],
  },
  {
    slug: 'usm-walking-skeleton',
    title: 'Walking Skeleton & Minimum Viable Slice',
    description:
      'Learn how to use story maps to identify the thinnest possible end-to-end slice of functionality: the walking skeleton. Understand how this concept enables early validation, architectural risk reduction, and faster feedback loops.',
    level: 'INTERMEDIATE',
    order: 2,
    estimatedMinutes: 30,
    learningObjectives: [
      'Define a walking skeleton as the thinnest end-to-end implementation that exercises all architectural layers',
      'Draw a horizontal slice across the story map that represents the minimum viable product experience',
      'Evaluate trade-offs between scope, learning, and technical risk when selecting the walking skeleton',
      'Use the walking skeleton to validate architectural decisions and integration points early in development',
      'Iterate on the walking skeleton by progressively adding slices informed by user feedback and discovery',
    ],
  },
  {
    slug: 'usm-release-slicing',
    title: 'Release Slicing & Incremental Delivery',
    description:
      'Master the art of slicing a story map into meaningful, deliverable releases. Learn strategies for grouping stories into release slices that maximize user value, manage risk, and enable continuous delivery with each increment building on the last.',
    level: 'ADVANCED',
    order: 3,
    estimatedMinutes: 35,
    learningObjectives: [
      'Slice a story map into multiple horizontal release lines based on user outcome and business value',
      'Apply the "necessary vs. nice-to-have" lens to determine which stories belong in each release',
      'Balance release slices across technical feasibility, user value, and learning objectives',
      'Communicate release plans derived from story maps to stakeholders with clear value propositions per slice',
      'Integrate story map release slicing with continuous delivery pipelines and sprint planning cycles',
    ],
  },
];
