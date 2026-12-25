import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react'
import { Link } from 'react-router'
import { Callout } from '@/components/callout'
import { Bench, Source, Terminal } from '@/components/code'
import { CompatTable } from '@/components/compat-table'
import { PmSupport } from '@/components/pm-support-table'
import { ColGlow, No, Yes } from '@/components/runner-table'
import { SectionHeading } from '@/components/section-heading'
import { ShimDemo } from '@/components/shim-demo'
import { TypesSetup } from '@/components/types-setup'

function MdxLink({ href, children, ...props }: ComponentPropsWithoutRef<'a'>) {
  if (href && href.startsWith('/')) {
    return (
      <Link to={href} {...props}>
        {children}
      </Link>
    )
  }
  if (href && href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  )
}

type HeadingProps = ComponentPropsWithoutRef<'h2'> & { as?: 'h1' | 'h2' | 'h3' | 'h4'; children?: ReactNode }

function Heading({ as = 'h2', ...props }: HeadingProps) {
  return <SectionHeading as={as} {...props} />
}

function H2(props: ComponentPropsWithoutRef<'h2'>) {
  return <SectionHeading as="h2" {...props} />
}

function H3(props: ComponentPropsWithoutRef<'h3'>) {
  return <SectionHeading as="h3" {...props} />
}

function H4(props: ComponentPropsWithoutRef<'h4'>) {
  return <SectionHeading as="h4" {...props} />
}

export const mdxComponents: Record<string, ComponentType<any>> = {
  Callout,
  Bench,
  Terminal,
  Source,
  PmSupport,
  CompatTable,
  TypesSetup,
  ShimDemo,
  ColGlow,
  Yes,
  No,
  h2: H2,
  h3: H3,
  h4: H4,
  a: MdxLink,
}

export { Heading }
