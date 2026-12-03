import { customDigimonsTable, db } from "@workspace/db";
import { sql } from "drizzle-orm";

const catalogueAdditions = {
  ROOKIE: {
    stats: [105, 98, 68, 58, 62, 66],
    names: ["Metabee", "Muchomon", "Rokusho"],
  },
  CHAMPION: {
    stats: [165, 150, 105, 92, 95, 98],
    names: ["Jazardmon", "Lavorvomon", "Omekamon", "Tuskmon"],
  },
  ULTIMATE: {
    stats: [240, 225, 155, 135, 145, 140],
    names: ["BlackWarGrowlmon", "MegaKabuterimonBlue", "Mephistomon", "Mihiramon", "Orochimon", "Sandiramon", "Vajramon", "Vikaralamon"],
  },
  MEGA: {
    stats: [300, 285, 200, 175, 185, 180],
    names: ["BanchoGolemon", "Gulfmon", "Metallicdramon", "SamudramonFierceBladeMode", "Titamon", "Volcanicdramon"],
  },
};

const catalogueAliases = new Map([["megakabuterimonblue", "atlurkabuterimonblue"]]);
const normalizeName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

export async function seedModelCatalogue(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(628941, 338)`);
    const rows = await tx.select({ name: customDigimonsTable.name }).from(customDigimonsTable);
    const existing = new Set(rows.map((row) => normalizeName(row.name)));
    const additions: (typeof customDigimonsTable.$inferInsert)[] = [];

    for (const [rarity, { stats, names }] of Object.entries(catalogueAdditions)) {
      const [hp, mp, atk, def, spt, spd] = stats;
      for (const name of names) {
        const key = normalizeName(name);
        if (existing.has(key) || existing.has(catalogueAliases.get(key) ?? key)) continue;
        additions.push({
          name, rarity, attribute: "DA", element: "NULL", hp, mp, atk, def, spt, spd,
          description: "Digimon do universo digital.",
          attackName: "Ataque Digital", attackElement: "NULL",
          spiritName: "Espírito Digital", spiritElement: "NULL",
          isBaseForm: false, scannable: false,
        });
      }
    }

    if (additions.length > 0) await tx.insert(customDigimonsTable).values(additions);
  });
}
