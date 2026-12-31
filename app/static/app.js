import { addEntry, showEntries } from "./entries.js";
import { addItem, showItems } from "./items.js";
import { showOverview } from "./overview.js";
import { createIconButton } from "./shared/dom.js";
import { startPages } from "./shared/pages.js";

/** The main button of a page that has a "+". */
const createAdd = (label, add) => (reload) =>
  createIconButton("add", label, () => add(reload), "main");

// EXAMPLE: replace with the title and the pages of this project. shared/pages.js explains them.
startPages({
  mainTitle: "Project Name",
  main: { title: "Overview", show: showOverview },
  pages: [
    {
      name: "entries",
      title: "Entries",
      note: "A value for each day",
      show: showEntries,
      action: createAdd("New entry", addEntry),
    },
    {
      name: "items",
      title: "Items",
      note: "What the overview shows, and its order",
      show: showItems,
      action: createAdd("New item", addItem),
    },
  ],
});
