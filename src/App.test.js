import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";

const openPage = (path) => {
  window.history.pushState({}, "", path);
  return render(<App />);
};

beforeEach(() => {
  window.scrollTo = jest.fn();
});

test.each([
  ["/", /l’ia, ça se comprend/i],
  ["/association", /des étudiants qui ouvrent l’ia à tous/i],
  ["/projets", /mission 2125/i],
  ["/contact", /écrivez-nous/i],
  ["/inconnue", /cette page n’existe pas/i],
])("la page %s affiche son titre", (path, title) => {
  openPage(path);
  expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
});

test("choisir un mot complète le titre de l’accueil", () => {
  openPage("/");
  fireEvent.click(screen.getByRole("button", { name: /^joue/ }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("L’IA, ça se joue.");
});

test("le quiz compte les bonnes réponses", () => {
  openPage("/");
  ["Vrai", "Faux", "Vrai", "Vrai"].forEach((reply) => {
    fireEvent.click(screen.getByRole("button", { name: reply }));
    fireEvent.click(screen.getByRole("button", { name: /question suivante|voir mon score/i }));
  });
  expect(screen.getByText("3 sur 4")).toBeInTheDocument();
});

test("le menu mobile s’ouvre et contient toutes les pages", () => {
  openPage("/");
  const toggle = screen.getByRole("button", { name: "Menu" });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  const menu = screen.getByRole("navigation", { name: "Navigation principale" });
  expect(within(menu).getAllByRole("link")).toHaveLength(4);
});

test("le bouton vers le jeu est seulement sur la page Projets", () => {
  ["/", "/association", "/contact"].forEach((path) => {
    const { unmount } = openPage(path);
    expect(screen.queryByRole("link", { name: /jouer/i })).not.toBeInTheDocument();
    unmount();
  });
  openPage("/projets");
  expect(screen.getByRole("link", { name: /jouer/i })).toHaveAttribute(
    "href",
    "/escape-game/index.html"
  );
});
