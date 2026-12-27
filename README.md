# Devkit

Six developer utilities in one offline web page. Open **index.html** in a modern browser. Keep the other project files alongside it. No build, server or account is needed.

| Tool | What it does |
| --- | --- |
| QR Code | Turn text or a URL into a custom PNG or SVG. Pick colors and a size from 256 to 2048 pixels. |
| JSON | Validate, indent or minify JSON using the browser's JSON parser. |
| Base64 | Encode and decode UTF-8 text. |
| URL | Encode or decode a URL component, such as a query value. |
| UUID | Generate up to 100 random version 4 identifiers. |
| Text Counter | Count Unicode code points, whitespace-separated words, lines, UTF-8 bytes and paragraphs. |

Press **Ctrl+K** or **Cmd+K** to search. Switching tools preserves drafts until the page closes or reloads. Reset restores the current tool. Only the theme preference is saved to local storage.

JSON formatting follows JavaScript number precision and duplicate-key behavior. Keep a copy of the original when working with large integers or duplicate keys.

## Bundled dependencies

- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase, MIT. See [license](QR-LICENSE.txt).
- [Inter](https://rsms.me/inter/) Latin variable font, SIL Open Font License. See [license](Inter-LICENSE.txt).
