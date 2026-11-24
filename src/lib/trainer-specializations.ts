export const TRAINER_SPECIALIZATION_OPTIONS = [
  { value: "FAT_LOSS", label: "Fat Loss & Weight Management" },
  { value: "MUSCLE_GAIN", label: "Muscle Gain & Bodybuilding" },
  { value: "STRENGTH", label: "Strength Training" },
  { value: "ENDURANCE", label: "Endurance & Conditioning" },
  { value: "REHABILITATION", label: "Functional Rehabilitation" },
] as const;

export function parseSpecializationCodes(value: string | null | undefined): string[] {
  return (value || "")
    .split(",")
    .map((code) => code.trim().toUpperCase())
    .filter((code) =>
      TRAINER_SPECIALIZATION_OPTIONS.some((option) => option.value === code),
    );
}

export function serializeSpecializationCodes(codes: string[]): string {
  return Array.from(new Set(codes)).join(",");
}

export function formatSpecialization(value: string | null | undefined): string {
  const labels = parseSpecializationCodes(value).map(
    (code) =>
      TRAINER_SPECIALIZATION_OPTIONS.find((option) => option.value === code)
        ?.label,
  );

  return labels.filter(Boolean).join(", ");
}
