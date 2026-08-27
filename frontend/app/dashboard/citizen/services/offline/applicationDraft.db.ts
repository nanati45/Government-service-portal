import type { ApplicationRequest } from "@/services/application/types/application.types";

import { getDatabase } from "./db";

export interface ApplicationDraft {
  id: string;
  form: ApplicationRequest;
  files: string[];
  step: number;
  updatedAt: string;
}

const STORE_NAME = "application-drafts";

const debug = (message: string, data?: unknown) => {
  console.log(
    `%c[Application Drafts] ${message}`,
    "color: #0F6B4C; font-weight: bold;",
    data ?? "",
  );
};

export async function saveApplicationDraft(
  draft: ApplicationDraft,
): Promise<void> {
  debug(`SAVE → Draft ${draft.id} (step ${draft.step})`, draft);

  const db = await getDatabase();

  const record: ApplicationDraft = {
    ...draft,
    updatedAt: new Date().toISOString(),
  };

  await db.put(STORE_NAME, record);

  debug(`SAVE → Draft ${draft.id} saved to INDEXEDDB`, record);
}

export async function getApplicationDraft(
  id: string,
): Promise<ApplicationDraft | undefined> {
  debug(`GET → Looking for draft ${id}`);

  const db = await getDatabase();

  const draft = await db.get(STORE_NAME, id);

  if (draft) {
    debug(`GET → Draft ${id} FOUND`, draft);
  } else {
    debug(`GET → Draft ${id} NOT FOUND`);
  }

  return draft;
}

export async function getAllApplicationDrafts(): Promise<
  ApplicationDraft[]
> {
  debug("GET ALL → Reading all drafts");

  const db = await getDatabase();

  const drafts = await db.getAll(STORE_NAME);

  debug(`GET ALL → Found ${drafts.length} draft(s)`, drafts);

  return drafts;
}

export async function deleteApplicationDraft(
  id: string,
): Promise<void> {
  debug(`DELETE → Removing draft ${id}`);

  const db = await getDatabase();

  await db.delete(STORE_NAME, id);

  debug(`DELETE → Draft ${id} removed`);
}

export { getDatabase };
