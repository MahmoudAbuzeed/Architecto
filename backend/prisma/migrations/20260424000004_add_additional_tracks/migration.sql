-- AlterTable
ALTER TABLE "User" ADD COLUMN "additionalTracks" "LearningTrack"[] NOT NULL DEFAULT ARRAY[]::"LearningTrack"[];
