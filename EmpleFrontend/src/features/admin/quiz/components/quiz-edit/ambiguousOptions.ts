// The same rule the server applies: options that read the same cannot be marked apart.
type Editable = { type: string; options: { text: string }[] }

export function hasAmbiguousOptions(question: Editable) {
  if (question.type === 'NAT') return false
  const texts = question.options.map((option) => option.text.normalize('NFC').replace(/\s+/g, ' ').trim()).filter(Boolean)
  return new Set(texts).size !== texts.length
}
