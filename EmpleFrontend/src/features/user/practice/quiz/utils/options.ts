// What the attempt page keeps for a choice question: option ids when the server provides them,
// option text for attempts started before that.

type Choice = { options: string[]; optionIds?: string[] };

/**
 * Turns a stored or remembered selection into the page's values. Returns null when a remembered
 * text could mean either of two identical options: that is never guessed.
 */
export function toValues(question: Choice | undefined, texts: string[] = [], ids: string[] = []): string[] | null {
  const optionIds = question?.optionIds;
  if (!question || !optionIds) return texts;
  if (ids.length) return ids.filter((id) => optionIds.includes(id));

  const values: string[] = [];
  for (const item of texts) {
    if (optionIds.includes(item)) {
      values.push(item);
      continue;
    }
    const matches = optionIds.filter((_, index) => question.options[index].trim() === item.trim());
    if (matches.length !== 1) return null;
    values.push(matches[0]);
  }
  return values;
}

export function toPayload(question: Choice | undefined, values: string[]) {
  return question?.optionIds ? { selectedOptionIds: values } : { selectedOptions: values };
}
