---
type: Document
title: "Local SEO schema: local business markup"
description: "Sir Khurram Malik's Local SEO class: which schema types a local business site needs, what @type and @id mean, and generating accurate JSON-LD with AI."
status: stable
order: 36.098
added: 2026-12-09T11:00:00Z
generated: { by: human:ahmedraza, at: 2026-12-09T13:00:00Z }
ksor:
  audience: [public]
  owner: human:ahmedraza
  approval: { by: human:ahmedraza, at: 2026-12-09T13:00:00Z }
sources:
  - id: local-seo-schema-khurram
    title: "Local SEO module: Local SEO Schema"
    resource: "Local SEO Schema class notes, taught by Sir Khurram Malik, supplied by human:ahmedraza on 2026-12-09"
---

*This chapter records the Local SEO module's Schema class, taught by Sir
Khurram Malik.*

## What schema is

Schema is special code that tells Google what a website's content and the
website itself actually are, as **entities**.[^local-seo-schema-khurram]

## The schema types a local business site uses

- **Organization schema**: tells Google this is an organization that
  operates, such as a local business.
- **Local Business** schema.
- **Website** schema: applied to the website itself.
- **Webpage** schema: the specific page the schema is implemented on.
- **HowTo** schema: describes the business's own process, how it works.
  Skip this one if the page doesn't actually describe a
  process.[^local-seo-schema-khurram]
- **FAQ schema**: carries the questions already added to the page.
  Optional.[^local-seo-schema-khurram]
- **Aggregate** and **Review** schema: these two are essentially the
  same, pulling out client reviews. Both are optional, and only belong on
  a page that actually has reviews.[^local-seo-schema-khurram]

Between them, these schemas carry: postal address, coordinates, phone
number, business name, URL, logo, service areas, services, place,
opening/closing hours, offers, pricing, and social
links.[^local-seo-schema-khurram]

## Reading the schema fields

- **`@type`**: what this entity actually is — Organization, Business, and
  so on.[^local-seo-schema-khurram]
- **`@id`**: the identifiers — coordinates, postal code, name, and
  similar.[^local-seo-schema-khurram]

`ImageObject`, `VideoObject`, `Recipe`, and the rest are all schema types
too, all built with the help of schema.org.[^local-seo-schema-khurram]
Combining multiple schemas together produces a **nested
schema**.[^local-seo-schema-khurram]

> [!IMPORTANT]
> Never misuse schema. Only add schema for what the website actually has,
> and it must match the page's real content
> exactly.[^local-seo-schema-khurram]

## Breadcrumbs

Breadcrumbs show which page of the site you're currently on. This has
fallen out of use and is considered outdated now. Breadcrumbs is also its
own schema type, used in e-commerce, not on a services-based
website.[^local-seo-schema-khurram]

Keep schema **to the point**: not overly detailed.[^local-seo-schema-khurram]

## Generating the schema with AI

1. Open the website and copy the whole page content (header and footer
   included).
2. Give it to AI, along with the SEO title, description, and the logo's
   URL.
3. If anything isn't already mentioned in that content, such as services
   or service areas, pick those out separately and give them too, along
   with the GMB URL and the business's reviews and rating.
4. Give the AI a schema template, and ask it to fill it in in full detail,
   including `sameAs` (the GMB and social media
   URLs).[^local-seo-schema-khurram]

Schema itself is written in **JSON-LD** format.[^local-seo-schema-khurram]

## Checking the schema

Check the finished schema in Google's **Rich Results Test** tool. If it
passes, add the script to the website.[^local-seo-schema-khurram]

[^local-seo-schema-khurram]: Local SEO module: Local SEO Schema, taught by
    Sir Khurram Malik, supplied by the record's owner on 2026-12-09.

## Class infographic

![Infographic: Local SEO schema, the local business schema types, @type and @id, and generating JSON-LD with AI](local-seo-schema-local-business-markup-infographic.webp)
