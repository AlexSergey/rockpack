export type PackResult = {
  readonly filename: string;
  readonly files: readonly { readonly path: string }[];
};

// Reads the output of `npm pack --json`: an array up to npm 11, an object keyed by package name since npm 12.
// run() merges stderr into the output, so npm's warnings and notices can surround the JSON; it is read from
// its first line to its last.
export const parsePackOutput = (output: string): PackResult[] => {
  const lines = output.split('\n');
  const start = lines.findIndex((line) => line.startsWith('[') || line.startsWith('{'));
  const end = lines.findLastIndex((line) => line.startsWith(']') || line.startsWith('}'));
  if (start === -1 || end < start) {
    throw new Error(`npm pack printed no JSON\n${output}`);
  }
  const parsed = JSON.parse(lines.slice(start, end + 1).join('\n')) as PackResult[] | Record<string, PackResult>;

  return Array.isArray(parsed) ? parsed : Object.values(parsed);
};
