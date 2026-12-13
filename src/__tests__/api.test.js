import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPincode } from "../lib/api";
import { checkDelivery } from "../lib/server";

const reply = (body, ok = true) => vi.fn().mockResolvedValue({ ok, status: ok ? 200 : 500, json: async () => body });
const found = [{ Status: "Success", PostOffice: [{ District: "Panipat", State: "Haryana" }] }];
const notFound = [{ Status: "Error", PostOffice: null }];

afterEach(() => vi.unstubAllGlobals());

describe("pincode REST API", () => {
  it("returns district and state", async () => {
    vi.stubGlobal("fetch", reply(found));
    expect(await fetchPincode("132103")).toEqual({ district: "Panipat", state: "Haryana" });
  });

  it("returns null when there is no post office", async () => {
    vi.stubGlobal("fetch", reply(notFound));
    expect(await fetchPincode("999999")).toBeNull();
  });

  it("shows the place in the delivery message", async () => {
    vi.stubGlobal("fetch", reply(found));
    expect(await checkDelivery("132103", 5000)).toMatch(/Panipat, Haryana .*Free shipping/);
  });

  it("rejects a badly formed pincode without calling the API", async () => {
    const fetch = reply(found);
    vi.stubGlobal("fetch", fetch);
    await expect(checkDelivery("12", 100)).rejects.toThrow("valid 6-digit");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("gives a friendly error when the server fails", async () => {
    vi.stubGlobal("fetch", reply(null, false));
    await expect(checkDelivery("132103", 100)).rejects.toThrow("Could not check delivery");
  });
});
