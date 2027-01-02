# Docs

Write a document and check what it shows: Markdown, LaTeX, Mermaid diagrams, and links, with a live preview beside the source.

[Open Docs](https://docs.montymi.com)

## Try a diagram

Add a Mermaid code block to a document:

````markdown
```mermaid
graph LR
  Idea --> Draft
  Draft --> Check
  Check --> Share
```
````

Preview the result and run the document checks. Guests can use the preview; sign in through [Styx](https://styx.montymi.com) to keep documents. An assistant can reach the same checks through the Docs language and Connect.

## Beyond the preview

Share a document with people by name as viewer, commenter, or editor, or by link. Anyone who may comment can suggest edits to be accepted or rejected. Every document keeps its versions, and drafts merge back as branches do. Search looks through every line of every document as you type. A document can be styled as an article, report, letter, or résumé, with citations, and saved as Word, PDF, or LaTeX. A whiteboard is a document too.

## Two different documentation projects

[ClearDocs](/projects/cleardocs) generates READMEs and scaffolds documentation sites. Docs is an editor for working on a document and validating its contents.

## Source

The [Docs repository](https://github.com/montymi/docs) is private. This public overview records the current source build rather than claiming a tagged release. The app uses [Authkit](/projects/authkit) and [Langkit](/projects/langkit).
