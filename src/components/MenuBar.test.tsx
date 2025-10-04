import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MenuBar } from "./MenuBar";

describe("MenuBar", () => {
  it("invokes callbacks when selecting menu items", () => {
    const onAction = vi.fn();
    render(
      <MenuBar
        selectedDifficulty="beginner"
        soundEnabled
        questionMarksEnabled
        onAction={onAction}
      />,
    );

    const gameButton = screen.getByRole("button", { name: "Game" });
    fireEvent.click(gameButton);
    const newItem = screen.getByRole("menuitem", { name: /New/ });
    fireEvent.click(newItem);

    expect(onAction).toHaveBeenCalledWith({ type: "new" });
  });
});
