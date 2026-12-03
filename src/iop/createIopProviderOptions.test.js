import { IOP_COMPLIANCE_TITLE } from './constants';
import { createIopProviderOptions } from './createIopProviderOptions';

describe('createIopProviderOptions', () => {
  afterEach(() => {
    delete window.insights;
    Object.defineProperty(window, 'parent', {
      configurable: true,
      value: window,
    });
    jest.restoreAllMocks();
  });

  it('exposes chrome auth and RBAC helpers via Scalprum options', async () => {
    const compliancePermissions = [
      { permission: 'compliance:report:read', resourceDefinitions: [] },
      { permission: 'compliance:policy:read', resourceDefinitions: [] },
    ];
    const permissions = [
      ...compliancePermissions,
      { permission: 'inventory:hosts:read', resourceDefinitions: [] },
    ];

    const options = createIopProviderOptions({
      user: { identity: { user: { username: 'tester' } } },
      permissions,
    });

    const { chrome } = options.api;

    expect(chrome.auth.getUser).toBeDefined();
    expect(await chrome.auth.getUser()).toEqual({
      identity: { user: { username: 'tester' } },
    });

    const scoped = await chrome.getUserPermissions('compliance');
    expect(scoped).toEqual(compliancePermissions);
    expect(await chrome.auth.getUserPermissions('compliance')).toEqual(
      compliancePermissions,
    );

    expect(chrome.getApp()).toBe('compliance');

    expect(options.config.inventory).toEqual(
      expect.objectContaining({
        name: 'inventory',
        manifestLocation: expect.stringContaining(
          '/assets/apps/inventory/fed-mods.json',
        ),
      }),
    );
    expect(
      options.pluginSDKOptions.pluginLoaderOptions.transformPluginManifest,
    ).toEqual(expect.any(Function));
  });

  it('rewrites inventory fed-mods baseURL auto to the IoP cdn path', () => {
    const options = createIopProviderOptions();
    const { transformPluginManifest } =
      options.pluginSDKOptions.pluginLoaderOptions;

    const rewritten = transformPluginManifest({
      name: 'inventory',
      baseURL: 'auto',
      loadScripts: ['js/inventory.js'],
    });

    expect(rewritten.baseURL).toBe(
      `${window.location.origin}/assets/apps/inventory/`,
    );
    expect(rewritten.loadScripts).toEqual([
      `${window.location.origin}/assets/apps/inventory/js/inventory.js`,
    ]);
  });

  it('posts the page title to the parent Foreman window', () => {
    const postMessage = jest.fn();
    Object.defineProperty(window, 'parent', {
      configurable: true,
      value: { postMessage },
    });

    const { chrome } = createIopProviderOptions().api;
    chrome.updateDocumentTitle('Policy name - SCAP policies');

    expect(postMessage).toHaveBeenCalledWith(
      {
        type: IOP_COMPLIANCE_TITLE,
        payload: { title: 'Policy name - SCAP policies' },
      },
      window.location.origin,
    );
  });

  it('does not post a title when the app is not embedded', () => {
    const postMessage = jest.spyOn(window, 'postMessage');

    const { chrome } = createIopProviderOptions().api;
    chrome.updateDocumentTitle('Reports');

    expect(postMessage).not.toHaveBeenCalled();
  });
});
