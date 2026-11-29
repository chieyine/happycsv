export interface ToolSeoProfile {
  seoTitle: string;
  h1Title: string;
  metaDescription: string;
  bestFor: string;
  workflowContext?: string;
  howToHeading: string;
  howToSteps: string[];
  whyPoints: string[];
  checklistTitle?: string;
  checklistItems?: string[];
  commonPitfalls?: Array<{ issue: string; fix: string }>;
  faqs: Array<{ question: string; answer: string }>;
}
