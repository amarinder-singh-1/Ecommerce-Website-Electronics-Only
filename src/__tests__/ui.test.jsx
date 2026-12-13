import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProductsGate from "../components/ProductsGate";
import Auth from "../pages/Auth";
import { StoreProvider } from "../context/StoreContext";

const reply = (body) => ({ ok: true, json: async () => body });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ProductsGate", () => {
  const gate = () => render(<ProductsGate><p>the shop</p></ProductsGate>);

  it("shows loading, then the app", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply([{ id: "a" }])));
    gate();
    expect(screen.getByLabelText("Loading products")).toBeTruthy();
    expect(await screen.findByText("the shop")).toBeTruthy();
  });

  it("shows the empty state", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply([])));
    gate();
    expect(await screen.findByText("No products yet")).toBeTruthy();
  });

  it("shows an error and can retry", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockRejectedValueOnce(new Error("Network down"))
      .mockResolvedValue(reply([{ id: "a" }])));
    gate();
    expect(await screen.findByText("Network down")).toBeTruthy();
    fireEvent.click(screen.getByText("Try again"));
    expect(await screen.findByText("the shop")).toBeTruthy();
  });
});

describe("sign up form", () => {
  it("rejects passwords that do not match", () => {
    render(<MemoryRouter><StoreProvider><Auth mode="signup" /></StoreProvider></MemoryRouter>);
    const type = (id, value) => fireEvent.change(document.getElementById(id), { target: { value } });
    type("firstName", "Test");
    type("lastName", "User");
    type("signupEmail", "test@example.com");
    type("signupPassword", "abcdefg1");
    type("confirmPassword", "abcdefg2");
    fireEvent.submit(document.getElementById("signup-form"));
    expect(screen.getByText("Passwords do not match.")).toBeTruthy();
  });
});
