// Existing education and certificate records belong to the psychotherapist.
export const educationSpecialists = {
  adult: { id: 1, label: "Психотерапевт", name: "Виталий Волков", path: "/psyhoterapevt" },
  child: { id: 2, label: "Детский психолог", name: "Алла Волкова", path: "/detskiy-psiholog" },
} as const;
export type EducationRole = keyof typeof educationSpecialists;
