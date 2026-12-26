import { redirect } from 'next/navigation'
import { legacyHref } from '@/features/user/practice/question-bank/utils/filters'

/** Old hierarchy link: open the single Question Bank list with these levels selected. */
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<Record<string, string>>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  redirect(legacyHref(await params, await searchParams))
}
