/**
 * @jest-environment jsdom
 * @jest-environment-options {"url": "https://192.168.0.5:4000/"}
 */

const loadReloader = (): void => {
  jest.isolateModules(() => {
    jest.requireActual('./ssr.js');
  });
};

const getScripts = (): HTMLScriptElement[] => Array.from(document.querySelectorAll('#rockpack-livereload'));

describe('ssr live reload client on HTTPS', () => {
  const originalPort = process.env['LIVE_RELOAD_PORT'];
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    document.head.innerHTML = '';
    process.env['LIVE_RELOAD_PORT'] = '35729';
    delete (window as unknown as Record<string, unknown>)['LiveReloadPluginRockpackSsr'];
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalPort === undefined) {
      delete process.env['LIVE_RELOAD_PORT'];
    } else {
      process.env['LIVE_RELOAD_PORT'] = originalPort;
    }
  });

  describe('negative cases', () => {
    it('does not append the livereload script on an HTTPS page', () => {
      loadReloader();

      expect(getScripts()).toHaveLength(0);
    });

    it('does not register the server restart plugin on an HTTPS page', () => {
      loadReloader();

      const plugin = (window as unknown as Record<string, unknown>)['LiveReloadPluginRockpackSsr'];

      expect(plugin).toBeUndefined();
    });
  });

  describe('positive cases', () => {
    it('warns in the console that live reload is only supported over HTTP', () => {
      loadReloader();

      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy).toHaveBeenCalledWith(
        '[rockpack] SSR live reload is disabled on HTTPS pages because the live reload server only supports HTTP.',
      );
    });
  });
});
