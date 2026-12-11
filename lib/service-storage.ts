import { join } from "node:path";
import { uploadRoot } from "./article-storage";

export const serviceImageDirectory = join(uploadRoot, "services");
