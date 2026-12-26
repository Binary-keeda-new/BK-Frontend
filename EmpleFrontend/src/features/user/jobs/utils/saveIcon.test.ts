import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const feat = path.join(__dirname, '../../..')
const read = (...p: string[]) => fs.readFileSync(path.join(feat, ...p), 'utf8')
const JOBS = ['board', 'details', 'gov'] as const
const files = { board: read('user/jobs/components/JobBoard.tsx'), details: read('user/jobs/components/JobDetails.tsx'), gov: read('user/jobs/components/GovernmentJobTable.tsx') }

describe('Jobs save control uses a Bookmark icon', () => {
  it('no heart icons or heart glyphs remain anywhere in the Jobs components', () => {
    for (const k of JOBS) {
      expect(files[k]).not.toMatch(/HiHeart|HiOutlineHeart|\bHeart\b|♥|♡/)
      expect(files[k]).toMatch(/\bBookmark\b/)
    }
  })
  it('saved state is filled in the Emple brand colour; unsaved is an outline', () => {
    expect(files.board).toMatch(/fill=\{isLiked \? 'currentColor' : 'none'\}/)
    expect(files.board).toMatch(/color: isLiked \? 'var\(--orange,#f15a22\)'/)
    expect(files.gov).toMatch(/fill="currentColor" className="text-\[var\(--orange,#f15a22\)\]"/)
    expect(files.details).toMatch(/fill=\{isSaved \? 'currentColor' : 'none'\}/)
  })
  it('every control has an accessible label and tooltip: Save Job / Remove from Saved Jobs', () => {
    expect(files.board).toMatch(/aria-label=\{isLiked \? 'Remove from Saved Jobs' : 'Save Job'\}/)
    expect(files.board).toMatch(/title=\{isLiked \? 'Remove from Saved Jobs' : 'Save Job'\}/)
    expect(files.details).toMatch(/aria-label=\{isSaved \? 'Remove from Saved Jobs' : 'Save Job'\}/)
    expect((files.gov.match(/aria-label=\{isLiked \? 'Remove from Saved Jobs' : 'Save Job'\}/g) || []).length).toBe(3)
    expect((files.gov.match(/title=\{isLiked \? 'Remove from Saved Jobs' : 'Save Job'\}/g) || []).length).toBe(3)
  })
  it('details page shows "Save Job" / "Saved" text next to the icon', () => {
    expect(files.details).toMatch(/\{isSaved \? 'Saved' : 'Save Job'\}/)
  })
  it('loading/disabled behaviour is preserved', () => {
    expect(files.board).toMatch(/disabled=\{likePending\}/)
    expect(files.details).toMatch(/disabled=\{savePending\}/)
    expect((files.gov.match(/disabled=\{pendingSaveIds\?\.has\(/g) || []).length).toBe(3)
  })
  it('Apply Now still has no arrow', () => {
    expect(files.board).not.toMatch(/Apply Now\s*→/)
  })
})

describe('unrelated modules keep their heart icons', () => {
  it('Tech Shop wishlist still uses the heart', () => {
    expect(read('user/tech-shop/components/ProductCard.tsx')).toMatch(/HiHeart/)
    expect(read('user/tech-shop/components/Filterbutton.tsx') + read('user/tech-shop/components/WishlistButton.tsx')).toMatch(/Heart/)
  })
})
