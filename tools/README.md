# Running the test suites without macOS

Every script under `tests/` calls the macOS scripting host as
`osascript -l JavaScript <file>`. Nothing else in the project needs macOS.

`tools/osascript` is a stand-in that runs the same files under Node. Put this
directory first on `PATH` and the suites run unchanged on Linux:

    PATH="$PWD/tools:$PATH" bash tests/calibration.sh

It needs Node 18 or newer, plus the `python3`, `gzip` and `shasum` or
`sha256sum` the suites already use. Results match a macOS run to floating-point
noise; the largest difference seen across every suite was about 5e-12.

`.github/workflows/ci.yml` uses this to rebuild and verify on every push.
