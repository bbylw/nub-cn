import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Callout } from 'fumadocs-ui/components/callout';
import { Bench, Terminal, Source } from '@/components/code';
import { PmSupport } from '@/components/pm-support-table';
import { CompatTable } from '@/components/compat-table';
import { TypesSetup } from '@/components/types-setup';
import { ShimDemo } from '@/components/shim-demo';
import { ColGlow, Yes, No } from '@/components/runner-table';
import { SectionHeading } from '@/components/section-heading';

export function useMDXComponents(components: Record<string, unknown>) {
  return {
    ...defaultMdxComponents,
    ...components,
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
    SectionHeading,
  };
}

export { useMDXComponents as getMDXComponents };
