#!/usr/bin/env ts-node
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Script to add a new interview question to the database.
 * 
 * Usage:
 * npx ts-node prisma/add-question.ts
 * 
 * Then follow the prompts or edit the questionData object below.
 */

const questionData = {
  slug: 'new-question-slug', // CHANGE: unique identifier (kebab-case)
  title: 'Design X System', // CHANGE: question title
  description: 'Design a system that...', // CHANGE: detailed description
  difficulty: 'medium', // CHANGE: 'easy' | 'medium' | 'hard'
  category: 'Web Services', // CHANGE: category name
  estimatedMinutes: 45, // CHANGE: estimated interview duration
  keyTopics: ['Topic 1', 'Topic 2', 'Topic 3'], // CHANGE: key concepts to cover
  interviewerNotes: 'Probe for: ...', // CHANGE: guidance for AI interviewer
};

async function addQuestion() {
  console.log('➕ Adding new interview question...');
  console.log('📝 Question:', questionData.title);

  try {
    const question = await prisma.interviewQuestion.create({
      data: {
        slug: questionData.slug,
        title: questionData.title,
        description: questionData.description,
        difficulty: questionData.difficulty,
        category: questionData.category,
        estimatedMinutes: questionData.estimatedMinutes,
        keyTopics: questionData.keyTopics,
        interviewerNotes: questionData.interviewerNotes,
        isActive: true,
      },
    });

    console.log('✅ Question added successfully!');
    console.log('   ID:', question.id);
    console.log('   Slug:', question.slug);
    console.log('   Title:', question.title);
  } catch (error: any) {
    if (error.code === 'P2002') {
      console.error('❌ Error: A question with this slug already exists.');
      console.error('   Please use a unique slug.');
    } else {
      console.error('❌ Error adding question:', error.message);
    }
    process.exit(1);
  }
}

async function main() {
  // Validate required fields
  if (questionData.slug === 'new-question-slug') {
    console.error('❌ Please edit the questionData object with your question details.');
    console.error('   Open prisma/add-question.ts and update the values.');
    process.exit(1);
  }

  await addQuestion();
}

main()
  .catch((e) => {
    console.error('❌ Script failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
