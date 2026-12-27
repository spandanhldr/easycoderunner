const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildLaunchScript, launchExternalConsole } = require('../src/external-console');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
test('external launch requests a visible console with an encoded script', () => {
  const payload = "Write-Host 'Hello'; & 'python' 'hello.py'";
  const script = buildLaunchScript("C:\\Sam's code\\hello.py", payload);
  assert.match(script, /Start-Process/);
  assert.match(script, /-WindowStyle Normal/);
  assert.match(script, /-WorkingDirectory 'C:\\Sam''s code'/);
  assert.ok(script.includes(Buffer.from(payload, 'utf16le').toString('base64')));
});
test('Unix external launch accepts the generated multiline wrapper', { skip: process.platform === 'win32' }, async () => {
  const storage = fs.mkdtempSync(path.join(os.tmpdir(), 'easycoderunner-'));
  const terminal = path.join(storage, 'terminal');
  const source = path.join(storage, 'shittytest.py');
  fs.writeFileSync(terminal, '#!/bin/sh\nexit 0\n', { mode: 0o700 });
  try {
    await launchExternalConsole(source, '#!/bin/sh\nprintf "hello\\n"', {
      platform: 'linux', terminal: 'custom', customPath: terminal, customArgs: ['{script}'], pauseAfterRun: false
    }, storage);
  } finally {
    fs.rmSync(storage, { recursive: true, force: true });
  }
});
