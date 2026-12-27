import type { Language } from "@/features/visualizer/lib/topics";
import type { PipelineStage, TopicContent, TopicVariant } from "@/features/visualizer/lib/content-types";

/** Maps each 1-indexed line number in `code` to its new number once blank lines are removed. */
function buildLineMap(code: string): Map<number, number> {
  const lines = code.split("\n");
  const map = new Map<number, number>();
  let newNo = 0;
  lines.forEach((line, idx) => {
    if (line.trim().length > 0) {
      newNo++;
      map.set(idx + 1, newNo);
    }
  });
  return map;
}

function stripCode(code: string): string {
  return code
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .join("\n");
}

function remapStages(stages: PipelineStage[], map: Map<number, number>): PipelineStage[] {
  return stages.map((s) => ({ ...s, line: map.get(s.line) ?? s.line }));
}

function stripLanguageMaps(
  code: Record<Language, string>,
  pipeline: Record<Language, PipelineStage[]>
): { code: Record<Language, string>; pipeline: Record<Language, PipelineStage[]> } {
  const newCode = {} as Record<Language, string>;
  const newPipeline = {} as Record<Language, PipelineStage[]>;
  (Object.keys(code) as Language[]).forEach((lang) => {
    const map = buildLineMap(code[lang]);
    newCode[lang] = stripCode(code[lang]);
    newPipeline[lang] = remapStages(pipeline[lang], map);
  });
  return { code: newCode, pipeline: newPipeline };
}

/**
 * Removes blank lines from a topic's code (and every variant's code), remapping each
 * pipeline stage's highlighted line number so it still points at the same source line.
 */
export function stripBlankLinesFromTopicContent(content: TopicContent): TopicContent {
  const { code, pipeline } = stripLanguageMaps(content.code, content.pipeline);
  const variants: TopicVariant[] | undefined = content.variants?.map((v) => {
    const stripped = stripLanguageMaps(v.code, v.pipeline);
    return { ...v, code: stripped.code, pipeline: stripped.pipeline };
  });
  return { ...content, code, pipeline, ...(variants ? { variants } : {}) };
}
