export type EventType = 'hackathon' | 'techfest' | 'our-hackathon'

// Independent of EventType. '' / undefined = uncategorized (all pre-existing events).
export type EventCategory = 'accessories'
export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = { accessories: 'Accessories' }

export interface EventLink {
  label: string
  url: string
}

export interface Event {
  _id: string
  title: string
  description: string
  type: EventType
  category?: EventCategory | ''
  date: string
  startDate: string
  endDate: string
  registrationLink: string
  registrationOpen: boolean
  organiser: string
  banner: string
  eligibility?: string
  rulesAndGuidelines?: string
  teamSizeMin?: number
  teamSizeMax?: number
  problemStatement?: string
  solutionReveal?: string
  solutionRevealLink?: string
  // our-hackathon only
  solutionLink?: string
  links?: EventLink[]
  rewards?: string
}