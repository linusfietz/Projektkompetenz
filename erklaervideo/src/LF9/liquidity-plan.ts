const months = [
  { label: "Januar", opening: 530_000, inflow: 5_437_500, outflow: 5_823_000, expectedClosing: 144_500 },
  { label: "Februar", opening: 144_500, inflow: 5_421_300, outflow: 5_608_000, expectedClosing: -42_200 },
] as const;

export const liquidityPlan = months.map((month) => {
  const closing = month.opening + month.inflow - month.outflow;
  if (closing !== month.expectedClosing) {
    throw new Error(`Fehlerhafter Endbestand für ${month.label}: ${closing}`);
  }
  return { ...month, closing };
});

if (liquidityPlan[0].closing !== liquidityPlan[1].opening) {
  throw new Error("Der Januar-Endbestand muss dem Februar-Anfangsbestand entsprechen.");
}

const german = new Intl.NumberFormat("de-DE");
export const euros = (amount: number) =>
  `${amount < 0 ? "−" : ""}${german.format(Math.abs(amount))}\u00a0€`;
