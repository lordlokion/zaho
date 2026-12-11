import { QuizBuilder } from "@/components/QuizBuilder";

export default function WhoKnowsMe() {
  return (
    <QuizBuilder
      kind="wkm"
      accent="#38bdf8"
      title="Build a quiz about yourself"
      subtitle="Three questions is enough to separate the real friends from the people who just react to your stories. Edit the examples, add your own, send the link."
      cta="Create my quiz link"
    />
  );
}
