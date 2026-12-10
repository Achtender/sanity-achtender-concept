import Link from 'next/link'
import React from 'react'

import { PAGINATION_SEGMENT, toHref } from '@/lib/paths'
import { cn } from '@/lib/utils'

type Props = {
  basePath: string
  currentPage: number
  totalPages: number
}

const pageHref = (basePath: string, page: number) =>
  page <= 1 ? toHref(basePath) : toHref(`${basePath}/${PAGINATION_SEGMENT}/${page}`)

/** Numbered pagination with path segments, e.g. /aktuelles/blog/page/2/ */
export function Pagination({ basePath, currentPage, totalPages }: Props) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Seitennummerierung" className="flex flex-row flex-wrap items-center gap-2">
      {currentPage > 1 ? (
        <Link
          href={pageHref(basePath, currentPage - 1)}
          rel="prev"
          className="wp-link-button px-2 hover:text-primary"
        >
          <span aria-hidden>←</span>
          <span className="sr-only">Vorherige Seite</span>
        </Link>
      ) : null}

      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
        <Link
          key={page}
          href={pageHref(basePath, page)}
          aria-current={page === currentPage ? 'page' : undefined}
          className={cn(
            'inline-flex size-10 items-center justify-center rounded-full text-lg font-strong',
            page === currentPage ? 'bg-black text-white' : 'hover:text-primary',
          )}
        >
          <span className="sr-only">Seite </span>
          {page}
        </Link>
      ))}

      {currentPage < totalPages ? (
        <Link
          href={pageHref(basePath, currentPage + 1)}
          rel="next"
          className="wp-link-button px-2 hover:text-primary"
        >
          <span aria-hidden>→</span>
          <span className="sr-only">Nächste Seite</span>
        </Link>
      ) : null}
    </nav>
  )
}
