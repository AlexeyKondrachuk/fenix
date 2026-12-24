import { cache } from "react";
import { join } from "node:path";
import { uploadRoot } from "./article-storage";
import { db } from "./db";
import { educationSpecialists, type EducationRole } from "./education-specialists";
import { defaultCertificates, validCertificates, type Certificates } from "./certificates-data";
export const certificateDirectory = join(uploadRoot, "certificates");
export const licensesContentId = 3;
export type CertificateRole = EducationRole | "licenses";
export const getCertificates = cache(async (role: CertificateRole): Promise<Certificates> => {
  const saved = await db().certificatesContent.findUnique({ where: { id: role === "licenses" ? licensesContentId : educationSpecialists[role].id } });
  if (saved && validCertificates(saved.content)) return saved.content;
  if (role === "licenses") return { title: "Лицензии", items: [] };
  return role === "adult" ? defaultCertificates : { title: "Дипломы и сертификаты", items: [] };
});
