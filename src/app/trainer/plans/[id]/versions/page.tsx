import { redirect } from "next/navigation";

export default async function TrainerPlanVersionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/trainer/lesson-plans/${id}/versions`);
}
