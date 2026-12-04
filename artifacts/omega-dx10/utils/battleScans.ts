export function collectBattleScans(
  encountered: readonly string[],
  progress: Readonly<Record<string, number>>,
  scannable: ReadonlySet<string>,
  character: (id: string) => { name: string; rarity: string } | null | undefined,
) {
  const earned = new Map<string, { id: string; name: string; amount: number }>();
  for (const id of encountered) {
    const digimon = character(id);
    if (!digimon || (digimon.rarity !== 'ROOKIE' && !scannable.has(id))) continue;
    const amount = Math.min(100 - (progress[id] ?? 0), (earned.get(id)?.amount ?? 0) + 5);
    if (amount > 0) earned.set(id, { id, name: digimon.name, amount });
  }
  return Array.from(earned.values());
}
