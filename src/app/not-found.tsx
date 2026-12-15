import { PageHero, Button } from "@/components/ui";
export default function NotFound() {
  return (
    <PageHero
      eyebrow="404 / A SMALL DETOUR"
      title={"WRONG TURN.\nSAME AMBITION."}
      description="This page isn’t here. Let’s get you back on track."
    >
      <div className="flex flex-wrap gap-3">
        <Button href="/">Back to Home</Button>
        <Button href="/services" secondary>
          Explore Coaching
        </Button>
      </div>
    </PageHero>
  );
}
