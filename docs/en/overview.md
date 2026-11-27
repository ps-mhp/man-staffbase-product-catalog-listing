# Product Catalog Listing

The widget displays a selection of V-codes along with a brief description, customer benefits,
description, technical specifications, and notes from the MAN product catalog. In the
editor, only the codes are selected; the names and content are retrieved from the
catalog when the page loads. This keeps the page up to date
without having to copy and paste text.

Until a direct connection to the product catalog is established, the widget reads an export
stored in the Staffbase media library (a collection containing `meta.json` and one file per code and
language).

## What Readers See

Depending on the design:

- **Catalog Browser**: a searchable list of codes on the left, the content
  of the selected code on the right. Above the content, users can filter by category.
- **Drop-down list**: one row per code; the content appears when expanded.
  Search and category filters are located above it. After the first few entries
  (default: 5), **Show n more entries** reveals the rest.

The content appears in the language that readers have set
in the app. Above each piece of content, on the right, there is always a link labeled **Open in Product Portfolio**;
it leads to the same topic in the Sales Truck Portal (login required).

In the top right corner, you can select the drive type (All, Diesel, Electric). The filter
takes precedence over the category and search and displays the appropriate version of the
catalog for each code. Images from the catalog do not appear yet; PDF downloads open the
Sales Truck Portal, where you’ll need to log in.

## What You See in the CMS Editor

The same as readers, plus notes on codes that the catalog does not
recognize. Editing takes place in the full-screen **Product Codes** window; its preview
loads actual catalog data.
