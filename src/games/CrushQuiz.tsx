import { QuizBuilder } from "@/components/QuizBuilder";

export default function CrushQuiz() {
  return (
    <QuizBuilder
      kind="crush"
      accent="#38bdf8"
      title="Build a quiz about your crush"
      subtitle="How well do your friends actually know your crush? Write a few questions, mark the right answers, and let the group chat expose itself."
      cta="Create the crush quiz"
    />
  );
}
