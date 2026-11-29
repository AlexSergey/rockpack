import { parsePackOutput } from './pack-output.js';

const result = {
  filename: 'rockpack-tsconfig-9.1.0.tgz',
  files: [{ path: 'package.json' }, { path: 'tsconfig.json' }],
  name: '@rockpack/tsconfig',
};

// npm 11 prints an array, npm 12 an object keyed by package name; both pretty-printed with two spaces.
const npm11 = JSON.stringify([result], null, 2);
const npm12 = JSON.stringify({ [result.name]: result }, null, 2);

describe('parsePackOutput', () => {
  describe('negative cases', () => {
    it('throws when the output holds no JSON', () => {
      expect(() => parsePackOutput('npm error code ENOENT\nnpm error path /tmp/package.json\n')).toThrow(
        'npm pack printed no JSON',
      );
    });

    it('does not start reading at a bracket inside a warning', () => {
      const output = `npm warn config [deprecated] the "foo" option\n${npm11}\n`;

      expect(parsePackOutput(output)).toEqual([result]);
    });
  });

  describe('positive cases', () => {
    it('reads the array that npm 11 prints', () => {
      expect(parsePackOutput(`${npm11}\n`)).toEqual([result]);
    });

    it('reads the object keyed by package name that npm 12 prints', () => {
      expect(parsePackOutput(`${npm12}\n`)).toEqual([result]);
    });

    it('skips npm notices before and after the JSON', () => {
      const output = `npm notice Tarball Contents\n${npm12}\nnpm notice New major version of npm available!\n`;

      expect(parsePackOutput(output)).toEqual([result]);
    });
  });
});
