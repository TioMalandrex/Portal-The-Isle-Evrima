import { RscEntryLexicalCell } from '@payloadcms/richtext-lexical/rsc'
import { RscEntryLexicalField } from '@payloadcms/richtext-lexical/rsc'
import { LexicalDiffComponent } from '@payloadcms/richtext-lexical/rsc'
import { InlineToolbarFeatureClient } from '@payloadcms/richtext-lexical/client'
import { HorizontalRuleFeatureClient } from '@payloadcms/richtext-lexical/client'
import { UploadFeatureClient } from '@payloadcms/richtext-lexical/client'
import { BlockquoteFeatureClient } from '@payloadcms/richtext-lexical/client'
import { RelationshipFeatureClient } from '@payloadcms/richtext-lexical/client'
import { LinkFeatureClient } from '@payloadcms/richtext-lexical/client'
import { ChecklistFeatureClient } from '@payloadcms/richtext-lexical/client'
import { OrderedListFeatureClient } from '@payloadcms/richtext-lexical/client'
import { UnorderedListFeatureClient } from '@payloadcms/richtext-lexical/client'
import { IndentFeatureClient } from '@payloadcms/richtext-lexical/client'
import { AlignFeatureClient } from '@payloadcms/richtext-lexical/client'
import { HeadingFeatureClient } from '@payloadcms/richtext-lexical/client'
import { ParagraphFeatureClient } from '@payloadcms/richtext-lexical/client'
import { InlineCodeFeatureClient } from '@payloadcms/richtext-lexical/client'
import { SuperscriptFeatureClient } from '@payloadcms/richtext-lexical/client'
import { SubscriptFeatureClient } from '@payloadcms/richtext-lexical/client'
import { StrikethroughFeatureClient } from '@payloadcms/richtext-lexical/client'
import { UnderlineFeatureClient } from '@payloadcms/richtext-lexical/client'
import { BoldFeatureClient } from '@payloadcms/richtext-lexical/client'
import { ItalicFeatureClient } from '@payloadcms/richtext-lexical/client'
import { CollectionCards } from '@payloadcms/next/rsc'
import { DashboardView } from '@/app/(payload)/admin/views/DashboardView'
import { Logo, Icon } from '@/app/(payload)/admin/components/Logo'
import { StyleProvider } from '@/app/(payload)/admin/components/StyleProvider'
import type { ImportMap } from 'payload'

export const importMap: ImportMap = {
  '@payloadcms/richtext-lexical/rsc#RscEntryLexicalCell': RscEntryLexicalCell,
  '@payloadcms/richtext-lexical/rsc#RscEntryLexicalField': RscEntryLexicalField,
  '@payloadcms/richtext-lexical/rsc#LexicalDiffComponent': LexicalDiffComponent,
  '@payloadcms/richtext-lexical/client#InlineToolbarFeatureClient': InlineToolbarFeatureClient,
  '@payloadcms/richtext-lexical/client#HorizontalRuleFeatureClient': HorizontalRuleFeatureClient,
  '@payloadcms/richtext-lexical/client#UploadFeatureClient': UploadFeatureClient,
  '@payloadcms/richtext-lexical/client#BlockquoteFeatureClient': BlockquoteFeatureClient,
  '@payloadcms/richtext-lexical/client#RelationshipFeatureClient': RelationshipFeatureClient,
  '@payloadcms/richtext-lexical/client#LinkFeatureClient': LinkFeatureClient,
  '@payloadcms/richtext-lexical/client#ChecklistFeatureClient': ChecklistFeatureClient,
  '@payloadcms/richtext-lexical/client#OrderedListFeatureClient': OrderedListFeatureClient,
  '@payloadcms/richtext-lexical/client#UnorderedListFeatureClient': UnorderedListFeatureClient,
  '@payloadcms/richtext-lexical/client#IndentFeatureClient': IndentFeatureClient,
  '@payloadcms/richtext-lexical/client#AlignFeatureClient': AlignFeatureClient,
  '@payloadcms/richtext-lexical/client#HeadingFeatureClient': HeadingFeatureClient,
  '@payloadcms/richtext-lexical/client#ParagraphFeatureClient': ParagraphFeatureClient,
  '@payloadcms/richtext-lexical/client#InlineCodeFeatureClient': InlineCodeFeatureClient,
  '@payloadcms/richtext-lexical/client#SuperscriptFeatureClient': SuperscriptFeatureClient,
  '@payloadcms/richtext-lexical/client#SubscriptFeatureClient': SubscriptFeatureClient,
  '@payloadcms/richtext-lexical/client#StrikethroughFeatureClient': StrikethroughFeatureClient,
  '@payloadcms/richtext-lexical/client#UnderlineFeatureClient': UnderlineFeatureClient,
  '@payloadcms/richtext-lexical/client#BoldFeatureClient': BoldFeatureClient,
  '@payloadcms/richtext-lexical/client#ItalicFeatureClient': ItalicFeatureClient,
  '@payloadcms/next/rsc#CollectionCards': CollectionCards,
  '@/app/(payload)/admin/views/DashboardView#DashboardView': DashboardView,
  '@/app/(payload)/admin/components/Logo#Logo': Logo,
  '@/app/(payload)/admin/components/Logo#Icon': Icon,
  '@/app/(payload)/admin/components/StyleProvider#StyleProvider': StyleProvider,
}
