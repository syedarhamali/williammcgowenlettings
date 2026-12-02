"use client";
import { useState } from "react";
import { gbp, holdingDeposit, tenancyDeposit, weeklyRent } from "@/lib/fees";

export function DepositCalc({ initial = 1250 }: { initial?: number }) {
  const [rent, setRent] = useState(String(initial));
  const m = Math.max(0, Number(rent) || 0);
  const six = m * 12 >= 50000;
  return (
    <div className="calc">
      <label className="calc-in">
        <span className="lbl">Monthly rent</span>
        <span className="calc-field">£<input inputMode="numeric" value={rent} aria-label="Monthly rent in pounds"
          onChange={(e) => setRent(e.target.value.replace(/[^\d]/g, "").slice(0, 6))} /></span>
      </label>
      <div className="calc-out">
        <div><span className="lbl">Weekly rent</span><b>{gbp(Math.floor(weeklyRent(m)))}</b></div>
        <div><span className="lbl">Holding deposit</span><b>{gbp(holdingDeposit(m))}</b></div>
        <div><span className="lbl">Tenancy deposit</span><b>{gbp(tenancyDeposit(m))}</b><small>{six ? "6 weeks' rent" : "5 weeks' rent"}</small></div>
      </div>
    </div>
  );
}
