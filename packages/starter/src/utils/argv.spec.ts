import type * as ArgvModule from './argv.js';

const originalArgv = process.argv;

// A fresh module per call: getArgv keeps the parsed arguments.
const parseArgv = (...args: string[]): Record<string, unknown> => {
  process.argv = ['node', 'rockpack', ...args];
  let parsed: Record<string, unknown> | undefined;
  jest.isolateModules(() => {
    parsed = jest.requireActual<typeof ArgvModule>('./argv.js').getArgv();
  });
  if (!parsed) {
    throw new Error('./argv was not loaded');
  }

  return parsed;
};

describe('getArgv', () => {
  afterEach(() => {
    process.argv = originalArgv;
  });

  describe('negative cases', () => {
    it.each(['--folder', '--folder='])('reads %s without a value as an empty string', (flag) => {
      expect(parseArgv('my-app', flag)['folder']).toBe('');
    });

    it('reads a repeated --folder as an array', () => {
      expect(parseArgv('my-app', '--folder=a', '--folder=b')['folder']).toEqual(['a', 'b']);
    });

    it('reads --no-folder as false', () => {
      expect(parseArgv('my-app', '--no-folder')['folder']).toBe(false);
    });

    it('leaves folder undefined without the flag', () => {
      expect(parseArgv('my-app')['folder']).toBeUndefined();
    });
  });

  describe('positive cases', () => {
    it.each(['2024', '0x10', '1e3', '007', 'projects'])('keeps --folder=%s as typed', (folder) => {
      expect(parseArgv('my-app', `--folder=${folder}`)['folder']).toBe(folder);
    });

    it('keeps a numeric folder name after a space as typed', () => {
      const argv = parseArgv('my-app', '--folder', '2024');

      expect(argv['folder']).toBe('2024');
      expect(argv['_']).toEqual(['my-app']);
    });
  });
});
