import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { enLot } from "@/lib/lot";
import { dayLabel, shortWhen } from "@/components/admin/messagerie/dates";
import { aParis, depuisParis, minuitParis } from "@/lib/time";
import { formatDate, formatTime } from "@/lib/utils";

describe("une action sur plusieurs lignes", () => {
  const refus = (status: number) => Object.assign(Object.create(ApiError.prototype), { status });

  it("continue après un refus, et le dit dans le bilan", async () => {
    const geste = vi.fn(async (n: number) => {
      if (n === 2) throw refus(409);
    });
    const bilan = await enLot([1, 2, 3], geste);
    expect(bilan.faits).toEqual([1, 3]);
    expect(bilan.refus.map((r) => r.item)).toEqual([2]);
  });

  it("s’arrête quand la session est perdue : la suite échouerait pareil", async () => {
    const geste = vi.fn(async () => {
      throw refus(401);
    });
    const bilan = await enLot([1, 2, 3], geste);
    expect(geste).toHaveBeenCalledTimes(1);
    expect(bilan.refus).toHaveLength(3);
  });
});

describe("les dates de la console", () => {
  it("sont à l’heure de Paris, où que soit l’ordinateur", () => {
    expect(formatDate("2026-12-31T23:30:00.000Z")).toBe("1 janvier 2027");
    expect(formatTime("2027-01-12T08:05:00.000Z")).toBe("09:05");
    expect(formatDate("2026-05-03")).toBe("3 mai 2026");
  });

  it("un fil de messages se découpe en jours de Paris", () => {
    const now = new Date("2026-12-27T08:00:00.000Z");
    expect(dayLabel("2026-12-26T23:30:00.000Z", now)).toBe("Aujourd’hui");
    expect(shortWhen("2026-12-26T22:30:00.000Z", now)).toBe("hier");
  });

  it("une session déplacée à 9 h l’est à 9 h de Paris, été comme hiver", () => {
    expect(depuisParis(new Date("2027-01-12T09:00:00")).toISOString()).toBe("2027-01-12T08:00:00.000Z");
    expect(depuisParis(new Date("2027-07-12T09:00:00")).toISOString()).toBe("2027-07-12T07:00:00.000Z");
    expect(aParis("2027-01-12T08:00:00.000Z").getHours()).toBe(9);
    expect(aParis(minuitParis()).getHours()).toBe(0);
  });
});
