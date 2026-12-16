import { useRef, useState } from "react";
import { RoiCalculatorCard } from "@/components/roi/RoiCalculatorCard";
import { RoiProjectionCard } from "@/components/roi/RoiProjectionCard";
import { parseRoiDeposits, totalRoiPrincipal, weightedAverageRate, type RoiDepositRow } from "@/lib/roi";

export function RoiPage() {
  const nextId = useRef(2);
  const [deposits, setDeposits] = useState<RoiDepositRow[]>([{ id: 1, amount: "", rate: "" }]);

  function updateDeposit(id: number, field: "amount" | "rate", value: string) {
    setDeposits((rows) => rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  }

  function addDeposit() {
    const id = nextId.current++;
    setDeposits((rows) => [...rows, { id, amount: "", rate: "" }]);
  }

  function removeDeposit(id: number) {
    setDeposits((rows) => (rows.length > 1 ? rows.filter((row) => row.id !== id) : rows));
  }

  const parsed = parseRoiDeposits(deposits);
  const hasInputs = parsed.length > 0;
  const totalAmount = totalRoiPrincipal(parsed);
  const averageRate = weightedAverageRate(parsed);

  return (
    <div className="space-y-5">
      <RoiCalculatorCard
        deposits={deposits}
        onDepositChange={updateDeposit}
        onAddDeposit={addDeposit}
        onRemoveDeposit={removeDeposit}
        totalAmount={totalAmount}
        weightedRate={averageRate}
      />

      {hasInputs && <RoiProjectionCard deposits={parsed} />}
    </div>
  );
}
