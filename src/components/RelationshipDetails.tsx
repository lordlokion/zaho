import { DetailCard, DetailGrid, DetailMeter, DetailSection, DetailTimeline } from "@/components/details";
import type { RelationshipDetails } from "@/lib/relationship";

export function RelationshipDetailsView({
  details,
  accent,
  people,
}: {
  details: RelationshipDetails;
  accent: string;
  people: [string, string];
}) {
  const labels = details.labels;

  return (
    <>
      <DetailSection
        emoji="🎨"
        eyebrow={labels.traits}
        title="Two very specific energies"
        note={labels.sectionNote}
      >
        <DetailGrid className="sm:grid-cols-2">
          {details.traits.map((trait, index) => (
            <DetailCard
              key={`${trait.title}-${index}`}
              emoji={trait.emoji}
              label={`${people[index] || (index === 0 ? "you" : "them")} · archetype ${index + 1}`}
              title={trait.title}
              accent={accent}
            >
              {trait.line}
            </DetailCard>
          ))}
        </DetailGrid>
      </DetailSection>

      <DetailSection
        emoji="📊"
        eyebrow="the numbers behind the number"
        title="What's actually powering this"
        note="Four signals, one reading. These are the stats the share card refuses to fit."
      >
        <DetailGrid className="sm:grid-cols-2">
          <DetailCard emoji="📈" label={labels.breakdown} accent={accent}>
            <div className="mt-1 space-y-2.5">
              {details.breakdown.map((stat) => (
                <DetailMeter key={stat.label} label={stat.label} value={stat.value} accent={accent} />
              ))}
            </div>
          </DetailCard>
          <DetailCard emoji="🎨" label={labels.color} title={details.luckyColor.name} accent={accent}>
            <div className="flex items-start gap-3">
              <span
                className="mt-0.5 size-9 shrink-0 rounded-full border border-ink/15"
                style={{ background: `linear-gradient(140deg, ${details.luckyColor.hex}, #fff)` }}
              />
              <span>{details.luckyColor.meaning}</span>
            </div>
          </DetailCard>
          <DetailCard emoji={details.luckyDay.emoji} label={labels.day} title={details.luckyDay.name} accent={accent}>
            {details.luckyDay.line}
          </DetailCard>
          <DetailCard emoji={details.symbol.emoji} label={labels.symbol} title={details.symbol.name} accent={accent}>
            {details.symbol.line}
          </DetailCard>
        </DetailGrid>
      </DetailSection>

      <DetailSection
        emoji="📅"
        eyebrow={labels.outlook}
        title="The long game"
        note="Softly optimistic with a side of realism. The algorithm is not a fortune teller, but it is dramatic."
      >
        <DetailGrid>
          {details.outlook.map((entry) => (
            <DetailCard key={entry.label} emoji={entry.emoji} label={entry.label} accent={accent}>
              {entry.line}
            </DetailCard>
          ))}
          <DetailCard
            emoji={details.meeting.emoji}
            label={labels.meeting}
            title={details.meeting.title}
            accent={accent}
          >
            {details.meeting.line}
          </DetailCard>
          <DetailCard
            emoji="🎉"
            label={labels.anniversary}
            title={details.anniversary.value}
            accent={accent}
          >
            {details.anniversary.line}
          </DetailCard>
          <DetailCard emoji={details.destination.emoji} label={labels.destination} title={details.destination.name} accent={accent}>
            {details.destination.line}
          </DetailCard>
          <DetailCard emoji={details.dateIdea.emoji} label={labels.dateIdea} title={details.dateIdea.title} accent={accent}>
            {details.dateIdea.line}
          </DetailCard>
          <DetailCard
            emoji={details.spiritAnimal.emoji}
            label={labels.animal}
            title={details.spiritAnimal.name}
            accent={accent}
          >
            {details.spiritAnimal.line}
          </DetailCard>
        </DetailGrid>
      </DetailSection>

      <DetailSection
        emoji="📈"
        eyebrow={labels.energy}
        title="The energy audit"
        note="Where the relationship spends its battery. No wrong answers, only patterns."
      >
        <div className="grid gap-3 lg:grid-cols-[1.1fr_.9fr]">
          <DetailCard emoji="🔋" label={labels.energy} accent={accent}>
            <div className="mt-1 space-y-3">
              {details.energy.map((stat) => (
                <DetailMeter key={stat.label} label={stat.label} value={stat.value} accent={accent} />
              ))}
            </div>
          </DetailCard>
          <DetailCard emoji="🗓️" label={labels.timeline} accent={accent}>
            <DetailTimeline items={details.timeline} accent={accent} />
          </DetailCard>
        </div>
      </DetailSection>
    </>
  );
}
