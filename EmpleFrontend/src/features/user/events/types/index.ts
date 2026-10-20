export type EventType = 'hackathon' | 'techfest' | 'our-hackathon' | 'research-conference'

export interface EventLink {
  label: string
  url: string
}

export interface Event {
  _id: string
  title: string
  description: string
  type: EventType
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