export interface StepHandle {
  getSubmission: () => Promise<unknown> | unknown;
  hasContent: () => boolean;
}
