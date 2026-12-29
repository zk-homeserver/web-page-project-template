# Web page project template

What the template does today, and why it is like that. [`workflow.md`](../docs/workflow.md#specmd) says how this document is kept. A project replaces all of it with its own.

## Purpose

To start each small web page of the owner from something that already works: pages for one person, used every day on a phone, which run on a server at home. The template has what all of them share, so that they look and work the same, and the documents and agents to build one.

## Words

- **Template:** this repository.
- **Project:** a page made from it, in a repository of its own.
- **Update:** bringing to a project what is new in the template.
- **Component:** a part of a page that has a function, such as a dropdown or a dialog.
- **Example:** the pages, tables and tests that a project replaces. They are marked with `EXAMPLE`.

## Pages

They are the example, except "Styles", which every project has.

- **Main page:** tiles with a summary, and the items with a checkbox.
- **Entries:** a value for each day, to add, change and delete.
- **Items**, in the admin menu: a list to put in order.
- **Styles**, in the admin menu: most of the components, with made-up data. It saves nothing.

## Data

The example has two tables: `entry`, with one value for each day, and `item`, with a list that has an order. All of it is made up.

## Decisions

- **Every file belongs to the template or to the project** (Dec 29, 2026). A project was a copy without the history, so each change of the template had to be compared and brought by hand. Now it is a clone, and Git does it.
- **A clone, and not a fork** (Dec 29, 2026). GitHub would offer to send the pull requests of a fork to the template.
- **One document says what a project does, and it describes the present** (Dec 29, 2026). With a section for each version, nobody would know which sentences are still true. Git already has the old ones.
- **A project keeps every component and document**, also what it does not use (Dec 28, 2026). It has more changes after it is deployed, and may need them then.
- **The documents are separated by who reads them** (Dec 28, 2026): `docs/guides/` for the owner, `docs/styles/` for everybody, and `docs/technical/` mostly for who builds.
- **Nothing in the template is about another project** (Dec 28, 2026), so that it is useful for any of them. Only `CLAUDE.md` and the technical documents mention the repositories of nginx and PostgreSQL, because a deployment needs them.
