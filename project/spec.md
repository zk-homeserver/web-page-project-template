# Web page project template

What the template does today, and why it is like that. [`workflow.md`](../docs/workflow.md#specmd) says how this document is kept. A project replaces all of it with its own.

## Purpose

To start each small web page of the owner from something that already works: pages for one person, used every day on a phone, which run on a server at home. The template has what all of them share, so that each one starts from parts that already work and look alike, and builds around them what it needs of its own. It also has the documents and agents to build one.

## Words

- **Template:** this repository.
- **Project:** a page made from it, in a repository of its own.
- **Update:** bringing to a project what is new in the template.
- **Component:** a part of a page that has a name and a function, such as a Dropdown or a Dialog.
- **Catalog:** a page with every component, working, with its name and its variants.
- **Example:** the pages, tables and tests that a project replaces. They are marked with `EXAMPLE`.

## Pages

The example, which a project replaces:

- **Overview**, the main page: Cards with a summary, and the items with a checkbox.
- **Entries:** a value for each day, to add, change and delete, with "Load more".
- **Items:** a list to put in order.

The catalog, at `http://homeserver/catalog/`, which is the only thing of the template on the server:

- **Main page:** the name of every component and what it is for, in a Section for each group, with a search. A tap opens it.
- **A page for each group of components**, with every variant of each one. Everything can be tried, and nothing is saved.
- **Light and dark:** on a computer, always both side by side, which move together. On a phone, the mode of the device, as in every project.

## Data

The example has two tables: `entry`, with one value for each day, and `item`, with a list that has an order. All of it is made up.

## Decisions

- **Each component has one name** (Dec 29, 2026), the same in the catalog, the documents, the function and the class. The owner describes a page with it, and an agent knows which part it is.
- **A project considers the template first, and then builds around it** (Dec 31, 2026). Before, it could only have something of its own if the template could not do it at all, which was too strict. Now it is enough that the project is better with it, or that the owner prefers it. The files of the template still do not change in a project, or its updates would have conflicts.
- **The texts of the catalog are the names of the parts** (Dec 29, 2026), such as "Label" or "Note", and not made-up data about a topic, so that the owner learns them.
- **The catalog is on the server, in a container of its own** (Dec 29, 2026). The owner wanted commands to open it from the development PC, but on the server it can be opened at any moment, also on the phone. The application of the template is not deployed, because it needs a database. The nginx of the server does not have the files, because it only has what is in its own repository.
- **The owner updates the catalog by hand** (Dec 29, 2026). The repository of the template stays public, so the runner of the server does not run its workflows.
- **The styles are checked by a test, which also runs before an agent finishes** (Dec 29, 2026). A document alone is only an instruction. What needs judgment is for the `checker` agent.
- **The test does not limit what a project adds** (Dec 31, 2026), such as its sizes and colors. What replaces a part of the template has to be named in its `spec.md`, which is how the test knows that the template was considered.
- **A page on a computer has the size of a phone** (Dec 29, 2026). It is used on a phone, so there is only one look to design and check.
- **A long List to read has "Load more"** (Dec 31, 2026). It was left out two days before, because no page of the template had it, but three projects did. A List to look for something has a Search bar.
- **A period is chosen with a Dropdown, or with two Date fields for any other one** (Dec 31, 2026). Four projects had it, made in three ways.
- **There are guidelines for charts, and no component** (Dec 31, 2026). Each chart shows something different, so what they share is how they look and work. They come from the chart that the owner likes, which has no library.
- **The pages are in the Main menu, and the Tabs are only the parts of a page** (Dec 29, 2026). Before, the Tabs were the pages that are used often, and a menu had the others. Now all the pages are the same, and each one has a Title. The order is always the Title and then the Tabs.
- **The Title is always at the top, and the Title bar comes back after scrolling up** (Dec 30, 2026). In a long page, its name and its main button are always there, and the Main menu is one swipe away.
- **The Main menu opens below its button, and is as large as its texts need** (Dec 31, 2026). It was a bar at the left, as high as the screen, for only a few pages. The names are bold, because they looked too much like their notes, so the open page is known by its fill.
- **The home icon is in the Main menu** (Dec 30, 2026), with everything that goes to another place, so the Title bar has only one button.
- **The Date picker is with the Date field** (Dec 31, 2026), because it can also be of a Section, and not only of a page.
- **A few components do what others did too** (Dec 29, 2026). To choose something there is only the Dropdown, the Cycle button and the Week planner, and what is read is in a List or in Cards. There is no list of values without a surface, no list of inputs, and no surface for anything else.
- **There is only one List** (Dec 30, 2026). Before, there were three: one with actions, one to put in order, and a table. Now each item says what it can do, and the List if its items are together or apart.
- **A List that is being edited has no values** (Dec 30, 2026). A menu, a Checkbox or a handle in its items mean that it is being edited, and a value is only to read.
- **An item of a List has only one button** (Dec 29, 2026), which opens a menu with edit, swap and delete.
- **What only a few projects would use is not in the template** (Dec 30, 2026), such as a bar for a goal, or a mark for a warning or a favorite. A project that needs one has it in its own files.
- **Every file belongs to the template or to the project** (Dec 29, 2026). A project was a copy without the history, so each change of the template had to be compared and brought by hand. Now it is a clone, and Git does it.
- **A clone, and not a fork** (Dec 29, 2026). GitHub would offer to send the pull requests of a fork to the template.
- **One document says what a project does, and it describes the present** (Dec 29, 2026). With a section for each version, nobody would know which sentences are still true. Git already has the old ones.
- **A project keeps every component and document**, also what it does not use (Dec 28, 2026). It has more changes after it is deployed, and may need them then.
- **The documents are separated by who reads them** (Dec 28, 2026): `docs/guides/` for the owner, `docs/styles/` for everybody, and `docs/technical/` mostly for who builds.
- **Nothing in the template is about another project** (Dec 28, 2026), so that it is useful for any of them. Only `CLAUDE.md` and the technical documents mention the repositories of nginx and PostgreSQL, because a deployment needs them.
