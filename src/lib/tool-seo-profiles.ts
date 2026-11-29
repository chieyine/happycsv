import { ANALYSIS_SECURITY_DEV_PROFILES } from './seo-profiles/analysis-security-dev';
import { CLEAN_AND_TRANSFORM_PROFILES } from './seo-profiles/clean-and-transform';
import { CONVERT_AND_CODE_PROFILES } from './seo-profiles/convert-and-code';
import { CORE_25_PROFILES } from './seo-profiles/core-25';
import type { ToolSeoProfile } from './seo-profiles/types';

export type { ToolSeoProfile };

export const TOOL_SEO_PROFILES: Record<string, ToolSeoProfile> = {
  ...CORE_25_PROFILES,
  ...CONVERT_AND_CODE_PROFILES,
  ...CLEAN_AND_TRANSFORM_PROFILES,
  ...ANALYSIS_SECURITY_DEV_PROFILES,
};
