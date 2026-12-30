# web-page-project-template

The template for small web pages, each one for one person, which run on a server at home and are used mostly on a phone. It is a working page with an example, the components that all of them share, and the documents and agents to build one.

- **To see the components**, with the names to describe a page, open the catalog: `http://homeserver/template/`.
- **To start a project from it**, follow [`new-project.md`](./docs/guides/new-project.md).
- **[`project/`](./project/)** has what the template does and why ([`spec.md`](./project/spec.md)), what was finished ([`status.md`](./project/status.md)), and what is left to do ([`pending.md`](./project/pending.md)). New ideas go there.
- **[`docs/`](./docs/README.md)** has the documents. [`workflow.md`](./docs/workflow.md) explains how a project is organized, and how it gets what is new here.

To run the page or its tests, follow [`testing.md`](./docs/technical/testing.md).

Real data must never be committed. `.gitignore` excludes the `data` folder.
