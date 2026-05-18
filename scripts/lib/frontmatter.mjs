function unquote(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }

  return value;
}

function parseScalar(value) {
  const trimmed = value.trim();

  if (trimmed === "") {
    return "";
  }

  if (trimmed === "true") {
    return true;
  }

  if (trimmed === "false") {
    return false;
  }

  return unquote(trimmed);
}

function quoteYamlString(value) {
  return JSON.stringify(String(value ?? ""));
}

export function parseFrontmatter(markdown) {
  const normalized = markdown.replace(/^\uFEFF/u, "").replace(/\r\n/gu, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/u);

  if (!match) {
    return { data: {}, body: normalized };
  }

  const lines = match[1].split("\n");
  const data = {};

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const keyMatch = line.match(/^([A-Za-z0-9_]+):(?:\s*(.*))?$/u);

    if (!keyMatch) {
      continue;
    }

    const [, key, rawValue = ""] = keyMatch;

    if (rawValue.trim() !== "") {
      data[key] = parseScalar(rawValue);
      continue;
    }

    const arrayValues = [];

    while (index + 1 < lines.length) {
      const nextLine = lines[index + 1];
      const arrayMatch = nextLine.match(/^\s*-\s*(.*)$/u);

      if (!arrayMatch) {
        break;
      }

      index += 1;
      const value = parseScalar(arrayMatch[1]);
      if (value !== "") {
        arrayValues.push(value);
      }
    }

    data[key] = arrayValues.length > 0 ? arrayValues : "";
  }

  return { data, body: match[2] };
}

export function extractFirstHeading(body) {
  const match = body.match(/^\s*#\s+(.+?)\s*$/mu);
  return match ? match[1].trim() : "";
}

export function normalizeMarkdownBody(body) {
  return body
    .replace(/\r\n/gu, "\n")
    .replace(/^\[toc\]\n*/gimu, "")
    .replace(
      /\[!\[([^\]]*)\]\((?:[A-Za-z]:\\[^)]*)\)\]\((https?:\/\/[^)]+)\)/gu,
      "![$1]($2)",
    )
    .trimStart();
}

export function normalizeFrontmatter(input) {
  const title = String(input.title || "Untitled").trim() || "Untitled";
  const date = String(input.date || "2026-05-18T00:00:00+08:00").trim();
  const description = String(input.description || "").trim();
  const summary = String(input.summary || description || "").trim();
  const rawSlug = input.slug;
  const slug = rawSlug == null ? undefined : String(rawSlug).trim();
  const tags = Array.isArray(input.tags)
    ? input.tags.map((tag) => String(tag).trim()).filter(Boolean)
    : [];
  const categories = Array.isArray(input.categories)
    ? input.categories.map((category) => String(category).trim()).filter(Boolean)
    : [];

  return {
    title,
    ...(slug ? { slug } : {}),
    date,
    lastmod: String(input.lastmod || date).trim() || date,
    draft: false,
    summary,
    description,
    categories,
    tags,
    showToc: input.showToc ?? true,
    TocOpen: input.TocOpen ?? false,
  };
}

export function stringifyFrontmatter(data) {
  const lines = ["---"];

  for (const [key, value] of Object.entries(data)) {
    if (Array.isArray(value)) {
      if (value.length === 0) {
        lines.push(`${key}: []`);
        continue;
      }

      lines.push(`${key}:`);
      for (const item of value) {
        lines.push(`  - ${quoteYamlString(item)}`);
      }
      continue;
    }

    if (typeof value === "boolean") {
      lines.push(`${key}: ${value}`);
      continue;
    }

    lines.push(`${key}: ${quoteYamlString(value)}`);
  }

  lines.push("---");
  return `${lines.join("\n")}\n`;
}
