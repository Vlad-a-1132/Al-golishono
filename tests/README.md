# Responsive Regression

Run against a local instance. Browser requests other than GET, HEAD and OPTIONS are blocked, so the suite does not submit forms or change clinic data.

```powershell
$env:AUDIT_BASE = 'http://localhost:3000'
$env:PLAYWRIGHT_MODULE_PATH = 'C:/path/to/node_modules/playwright'
$env:CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
$env:AUDIT_OUT = 'C:/path/to/test-results'
npm run test:responsive
```

`PLAYWRIGHT_MODULE_PATH` is optional when Playwright is installed in the project. Install the Chromium and WebKit runtimes before running. `AUDIT_ENGINES` can select `chromium` or `webkit`; the default runs both.

The private price checks use the existing `PRICES_TEST_USER` and `PRICES_TEST_PASS` configuration. Authorization is scoped to the tested origin's `/prices` and `/api/prices/` endpoints and is stripped from all other requests. Credentials are not included in results.

The suite covers F01-F21: the original responsive findings, related catalogue and accessibility layouts, known dead links and image paths, and uncaught client/hydration errors. It stores JSON assertions and screenshots. WebKit on Windows is not genuine Safari or a physical Apple device.

For a focused rerun, set `AUDIT_ONLY_IDS` to comma-separated finding IDs, such as `F05,F18`. This requires an existing complete `regression.json` in `AUDIT_OUT`; the selected findings replace their previous results.
