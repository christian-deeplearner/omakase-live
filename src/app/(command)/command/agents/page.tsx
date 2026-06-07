import type { Metadata } from 'next';
import { commandContent } from '@/content/command';
import type { BadgeTone } from '@/components/ui';
import { Badge, Card, Display, Eyebrow, Prose } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Agents · Command · Omakase',
};

/** Calm, on-voice statuses for the standing floor notes. Read-only chrome. */
const STATUS: readonly { label: string; tone: BadgeTone }[] = [
  { label: 'Watching', tone: 'positive' },
  { label: 'Watching', tone: 'positive' },
  { label: 'Watching', tone: 'positive' },
];

/** The floor automations the house keeps running. Static, read-only, on-voice. */
export default function AgentsPage() {
  const { agents } = commandContent;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Eyebrow>{agents.title}</Eyebrow>
        <Display as="h1" size="md">
          Agents
        </Display>
        <Prose className="text-muted">
          <p>{agents.description}</p>
        </Prose>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {agents.items.map((item, i) => {
          const status = STATUS[i] ?? STATUS[0]!;
          return (
            <Card key={item.name} className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-sans text-base font-semibold tracking-[-0.01em] text-ink">
                  {item.name}
                </h2>
                <Badge tone={status.tone}>{status.label}</Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted">{item.note}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
