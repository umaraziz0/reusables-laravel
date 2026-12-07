declare global {
  var __UI_SDK_STRICT__: boolean | undefined;
}

// ui-sdk development warnings throw instead of logging, so they fail the test.
globalThis.__UI_SDK_STRICT__ = true;

export {};
