import { redirect } from "next/navigation";

export default async function TrainerPlanPublishPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/trainer/lesson-plans/${id}`);
}
