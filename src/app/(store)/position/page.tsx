import { Eyebrow } from '@/components/ui';
import { storeContent } from '@/content/store';

export default function PositionPage() {
  const { position } = storeContent;

  return (
    <div className="mx-auto max-w-2xl px-6 py-20 md:py-28">
      <Eyebrow>{position.eyebrow}</Eyebrow>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-[-0.02em] text-ink md:text-5xl">
        {position.title}
      </h1>
      <div className="mt-10 flex flex-col gap-6">
        {position.paragraphs.map((p, i) => (
          <p
            key={p}
            className={
              i === 0
                ? 'font-serif text-2xl italic leading-snug text-ink'
                : 'text-lg leading-relaxed text-ink/85'
            }
          >
            {p}
          </p>
        ))}
      </div>
      <p className="mt-12 font-mono text-sm text-muted">{position.signoff}</p>
    </div>
  );
}
