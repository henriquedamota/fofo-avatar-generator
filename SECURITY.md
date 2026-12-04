# Security policy

Fofo renders specs that may come from people or from an LLM, so the validator and the SVG output are its security boundary. Reports about these are especially welcome:

- a spec that passes `validateMascot` but produces SVG with script, event handlers, external references or broken markup;
- path data that crashes or hangs the parser or renderer;
- a way for text fields to reach the SVG or HTML output unescaped;
- leaks of credentials or local paths from `make --image`.

## Reporting a vulnerability

Please **do not open a public issue**. Use GitHub's private reporting instead: go to the **Security** tab of this repository and click **Report a vulnerability**.

Include the spec or input that triggers the problem, what you expected, and what happened. You'll get an acknowledgement within a few days. Once a fix ships, you'll be credited in the release notes, unless you'd rather stay anonymous.

## Supported versions

Only the latest commit on `main` is supported.
