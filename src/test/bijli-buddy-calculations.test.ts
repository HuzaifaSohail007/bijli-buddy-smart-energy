import { describe, expect, it } from "vitest";

import { getApplianceCost, getDailyUnits, getMonthlyUnits, getTotalUnits, type Appliance } from "@/lib/bijli-buddy";

const sampleAppliance: Appliance = {
  id: "test-ac",
  name: "Test air conditioner",
  category: "Cooling",
  wattage: 1500,
  quantity: 1,
  dailyHours: 8,
  monthlyDays: 30,
};

describe("Bijli Buddy electricity estimates", () => {
  it("calculates monthly units using watts × quantity × hours × days ÷ 1,000", () => {
    expect(getMonthlyUnits(sampleAppliance)).toBe(360);
  });

  it("calculates daily units using watts × quantity × hours ÷ 1,000", () => {
    expect(getDailyUnits(sampleAppliance)).toBe(12);
  });

  it("estimates cost by multiplying monthly units by the editable per-unit rate", () => {
    expect(getApplianceCost(sampleAppliance, 65)).toBe(23400);
  });

  it("adds appliance usage to a household total", () => {
    expect(getTotalUnits([sampleAppliance, { ...sampleAppliance, id: "test-fan", wattage: 75, quantity: 2, dailyHours: 10, monthlyDays: 30 }])).toBe(405);
  });
});