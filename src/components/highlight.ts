/**
 * A small line-by-line tokenizer for diffs. A diff shows pieces of a file, so it cannot parse:
 * it colours what is recognisable from one line plus whatever comment or string is still open.
 */
export type Kind =
  | "comment"
  | "string"
  | "keyword"
  | "number"
  | "type"
  | "function"
  | "tag"
  | "property";

export const kinds: Kind[] = [
  "comment",
  "string",
  "keyword",
  "number",
  "type",
  "function",
  "tag",
  "property",
];

export type Token = { start: number; end: number; kind: Kind };

/** The comment or string left open at the end of a line: what closes it, and its colour. */
export type Open = { close: string; kind: "comment" | "string" } | null;

type Rule = [Kind, RegExp];
type Block = { open: RegExp; close: string; kind: "comment" | "string" };

type Language = {
  rules: Rule[];
  blocks?: Block[];
  keywords?: Set<string>;
  /** Lines starting "* " are most likely the middle of a block comment. */
  docComments?: boolean;
  /** SQL keywords are written in either case. */
  anyCase?: boolean;
};

const words = (list: string) => new Set(list.split(" "));

const doubleQuoted: Rule = ["string", /"(?:\\.|[^"\\])*"?/y];
// A closing quote that no letter follows, so apostrophes and Rust lifetimes stay plain.
const singleQuoted: Rule = ["string", /'(?:\\.|[^'\\])*'(?!\w)/y];
// Only where a value can start, so division stays plain.
const regexLiteral: Rule = [
  "string",
  /\/(?![*/])(?<=(?:^|[=(,:;!&|?{}[]|return)\s*\/)(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\[])+\/[a-z]*/y,
];
const number: Rule = ["number", /\b(?:0x[\da-f_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)[a-z]{0,3}\b/iy];
const call: Rule = ["function", /[A-Za-z_$][\w$]*(?=\s*(?:<[\w\s,.?[\]]*>)?\()/y];
const pascal: Rule = ["type", /\b[A-Z](?:[A-Z\d]*[a-z]\w*)\b/y];
const lineComment: Rule = ["comment", /\/\/.*/y];
const hashComment: Rule = ["comment", /(?<=^|\s)#.*/y];

const slashBlock: Block = { open: /\/\*/y, close: "*/", kind: "comment" };
const template: Block = { open: /`/y, close: "`", kind: "string" };

const cLike = (keywords: string, blocks: Block[] = [slashBlock]): Language => ({
  rules: [lineComment, doubleQuoted, singleQuoted, number, call, pascal],
  docComments: true,
  blocks,
  keywords: words(keywords),
});

const csharp = cLike(
  "abstract as async await base bool break byte case catch char checked class const continue " +
    "decimal default delegate do double else enum event explicit extern false finally fixed " +
    "float for foreach goto if implicit in int interface internal is lock long nameof namespace " +
    "new null object operator out override params private protected public readonly record ref " +
    "return sbyte sealed short sizeof stackalloc static string struct switch this throw true try " +
    "typeof uint ulong unchecked unsafe ushort using var virtual void volatile when where while " +
    "with yield get set init required global partial dynamic value",
  // Raw strings first: """ also starts like a verbatim or plain string.
  [
    slashBlock,
    { open: /\$*"""/y, close: '"""', kind: "string" },
    { open: /(?:\$@|@\$|@)"/y, close: '"', kind: "string" },
  ],
);

const scriptBase = cLike(
  "abstract any as asserts async await boolean break case catch class const continue debugger " +
    "declare default delete do else enum export extends false finally for from function get if " +
    "implements import in infer instanceof interface is keyof let module namespace never new " +
    "null number object of private protected public readonly return satisfies set static string " +
    "super switch symbol this throw true try type typeof undefined unknown var void while with " +
    "yield",
  [slashBlock, template],
);

const script: Language = { ...scriptBase, rules: [regexLiteral, ...scriptBase.rules] };

const generic = cLike(
  "abstract and as async await break case catch chan class const continue crate def default " +
    "defer do else enum extends false final finally fn for func go goto if impl import in " +
    "instanceof interface let loop map match mod mut namespace new nil null override package " +
    "private protected pub public range return select self static struct super switch this " +
    "throw throws trait true try type typedef union unsafe use val var virtual void volatile " +
    "when where while yield int long float double char bool byte short unsigned signed " +
    "include define ifdef ifndef endif",
  [slashBlock, template],
);

const python: Language = {
  rules: [hashComment, doubleQuoted, singleQuoted, number, call, pascal],
  blocks: [
    { open: /[rbf]{0,2}"""/iy, close: '"""', kind: "string" },
    { open: /[rbf]{0,2}'''/iy, close: "'''", kind: "string" },
  ],
  keywords: words(
    "and as assert async await break class continue def del elif else except False finally for " +
      "from global if import in is lambda None nonlocal not or pass raise return self True try " +
      "while with yield match case",
  ),
};

const shell: Language = {
  rules: [hashComment, doubleQuoted, singleQuoted, ["property", /\$\{?[\w:]+\}?/y], number, call],
  blocks: [{ open: /<#/y, close: "#>", kind: "comment" }],
  keywords: words(
    "if then else elif fi for in do done while until case esac function return local export " +
      "readonly set source exit break continue foreach param begin process end switch try catch " +
      "finally throw FROM RUN COPY ADD CMD ENTRYPOINT ENV ARG EXPOSE WORKDIR USER VOLUME LABEL AS",
  ),
};

/** YAML, TOML, .env, .editorconfig and friends: keys, values and comments. */
const config: Language = {
  rules: [
    ["comment", /(?<=^|\s)[#;].*/y],
    ["tag", /(?<=^\s*)\[[^\]]*\](?=\s*$)/y],
    ["property", /(?<=^\s*(?:-\s+)?)[\w.$/-]+(?=\s*[:=](?:\s|$|[^/]))/y],
    ["string", /"(?:\\.|[^"\\])*"?/y],
    singleQuoted,
    number,
  ],
  keywords: words("true false null none yes no on off True False"),
};

const json: Language = {
  rules: [
    lineComment,
    ["property", /"(?:\\.|[^"\\])*"(?=\s*:)/y],
    doubleQuoted,
    ["number", /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/iy],
  ],
  blocks: [slashBlock],
  keywords: words("true false null"),
};

const markup: Language = {
  rules: [
    ["tag", /<\/?[A-Za-z][\w:.-]*|\/?>|<[?!][\w-]*/y],
    ["property", /[\w:.-]+(?=\s*=\s*["'{])/y],
    doubleQuoted,
    ["string", /(?<!\w)'[^']*'/y],
  ],
  blocks: [{ open: /<!--/y, close: "-->", kind: "comment" }],
};

const css: Language = {
  rules: [
    lineComment,
    doubleQuoted,
    singleQuoted,
    ["property", /(?<=^\s*|[;{]\s*)-{0,2}[\w-]+(?=\s*:[^:{]*(?:;|$))/y],
    ["number", /#[\da-f]{3,8}\b(?=\s*(?:[;,)!]|$))/iy],
    ["tag", /[.#&][A-Za-z_][\w-]*/y],
    ["keyword", /@[\w-]+|!important/y],
    ["number", /#[\da-f]{3,8}\b|-?\b\d*\.?\d+(?:%|[a-z]+\b)?/iy],
    call,
  ],
  blocks: [slashBlock],
};

const sql: Language = {
  rules: [["comment", /--.*/y], singleQuoted, doubleQuoted, number, call],
  blocks: [slashBlock],
  anyCase: true,
  keywords: words(
    "add all alter and as asc begin between by cascade case check column commit constraint " +
      "create cross declare default delete desc distinct drop else end exec exists foreign from " +
      "full function group having if in index inner insert into is join key left like limit not " +
      "null on or order outer primary procedure references returns right rollback select set " +
      "table then top transaction trigger union unique update values view when where with int " +
      "bigint varchar nvarchar text boolean bit uuid timestamp datetime decimal numeric",
  ),
};

const markdown: Language = {
  rules: [
    ["keyword", /(?<=^\s*)#{1,6}\s.*/y],
    ["comment", /(?<=^\s*)>.*/y],
    ["string", /`[^`]*`/y],
    ["function", /\[[^\]]*\]\([^)]*\)/y],
    ["number", /(?<=^\s*)(?:[-*+]|\d+\.)(?=\s)/y],
  ],
  blocks: [{ open: /<!--/y, close: "-->", kind: "comment" }],
};

const languages: [Language, string][] = [
  [csharp, "cs csx cake"],
  [script, "ts tsx js jsx mjs cjs mts cts vue svelte"],
  [generic, "java go rs kt kts swift c h cpp cc hpp php scala dart proto groovy gradle bicep"],
  [python, "py pyi"],
  [shell, "sh bash zsh ps1 psm1 psd1 dockerfile makefile mk tf tfvars hcl r rb"],
  [config, "yml yaml toml ini env editorconfig conf properties gitignore gitattributes"],
  [config, "dockerignore npmrc sln"],
  [json, "json jsonc json5"],
  [markup, "xml html htm xhtml svg csproj vbproj fsproj props targets config nuspec resx xaml"],
  [markup, "cshtml razor plist slnx"],
  [css, "css scss less sass"],
  [sql, "sql"],
  [markdown, "md mdx markdown"],
];

const byExtension = new Map(
  languages.flatMap(([language, list]) => list.split(" ").map((ext) => [ext, language] as const)),
);

/** The part after the last dot, or the whole name for Dockerfile, .env.local and the like. */
function extensionOf(file: string): string {
  const name = file.slice(file.lastIndexOf("/") + 1).toLowerCase();
  if (name.startsWith("dockerfile")) return "dockerfile";
  if (name.startsWith(".env")) return "env";
  return name.slice(name.lastIndexOf(".") + 1);
}

export function supports(file: string): boolean {
  return byExtension.has(extensionOf(file));
}

const identifier = /[A-Za-z_$][\w$-]*/y;

/** Longer lines are minified or data: not worth colouring, and slow enough to freeze the page. */
const longest = 2000;

function matchAt(pattern: RegExp, line: string, at: number): string | null {
  pattern.lastIndex = at;
  return pattern.exec(line)?.[0] ?? null;
}

export function tokenize(
  line: string,
  file: string,
  open: Open = null,
): { tokens: Token[]; open: Open } {
  const language = byExtension.get(extensionOf(file));
  const tokens: Token[] = [];
  if (!language) return { tokens, open: null };
  if (line.length > longest) return { tokens, open };

  const add = (start: number, end: number, kind: Kind) => {
    if (end > start) tokens.push({ start, end, kind });
  };

  let at = 0;
  if (open) {
    const found = line.indexOf(open.close);
    const end = found < 0 ? line.length : found + open.close.length;
    add(0, end, open.kind);
    if (found < 0) return { tokens, open };
    at = end;
  } else if (language.docComments && /^\s*\*(?:\/|$|\s(?!.*[;{}=]\s*$))/.test(line)) {
    // The middle of a block comment whose start this hunk does not show.
    add(0, line.length, "comment");
    return { tokens, open: null };
  }

  scan: while (at < line.length) {
    for (const block of language.blocks ?? []) {
      const opened = matchAt(block.open, line, at);
      if (opened === null) continue;
      const found = line.indexOf(block.close, at + opened.length);
      if (found < 0) {
        add(at, line.length, block.kind);
        return { tokens, open: { close: block.close, kind: block.kind } };
      }
      add(at, found + block.close.length, block.kind);
      at = found + block.close.length;
      continue scan;
    }

    // Keywords win over the "name(" and PascalCase rules: if(, None, SELECT(.
    const word = matchAt(identifier, line, at);
    if (word && language.keywords?.has(language.anyCase ? word.toLowerCase() : word)) {
      // A keyword used as a key or member name is not a keyword.
      const member = line[at - 1] === "." && line[at - 2] !== ".";
      const key = language === config && /^\s*[:=]/.test(line.slice(at + word.length));
      if (!member && !key) {
        add(at, at + word.length, "keyword");
        at += word.length;
        continue;
      }
    }

    for (const [kind, pattern] of language.rules) {
      const matched = matchAt(pattern, line, at);
      if (!matched) continue;
      add(at, at + matched.length, kind);
      at += matched.length;
      continue scan;
    }

    // Nothing matched: skip the whole word, so rules never start inside one.
    at += word?.length ?? 1;
  }
  return { tokens, open: null };
}
