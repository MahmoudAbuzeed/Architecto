-- AlterEnum: Add IOS, ANDROID, MICROSERVICES, TESTING to LearnCategory
-- PostgreSQL requires one statement per new enum value
ALTER TYPE "LearnCategory" ADD VALUE 'IOS';
ALTER TYPE "LearnCategory" ADD VALUE 'ANDROID';
ALTER TYPE "LearnCategory" ADD VALUE 'MICROSERVICES';
ALTER TYPE "LearnCategory" ADD VALUE 'TESTING';
