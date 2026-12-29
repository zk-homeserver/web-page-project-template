import { addEntry, showEntries } from "./entries.js";
import { addItem, showItems } from "./items.js";
import { showOverview } from "./overview.js";
import { iconButton } from "./shared/dom.js";
import { startPages } from "./shared/pages.js";
import { showStyles } from "./shared/styles.js";

/** The main button of a page that has a "+". */
const createAdd = (label, add) => (reload) =>
  iconButton("add", label, () => add(reload), "primary");

// EXAMPLE: replace with the title and the pages of this project. shared/pages.js explains them.
startPages({
  title: "Project Name",
  main: { show: showOverview },
  tabs: [
    {
      name: "entries",
      text: "Entries",
      show: showEntries,
      action: createAdd("New entry", addEntry),
    },
  ],
  admin: [
    { name: "items", text: "Items", show: showItems, action: createAdd("New item", addItem) },
    { name: "styles", text: "Styles", show: showStyles },
  ],
});
