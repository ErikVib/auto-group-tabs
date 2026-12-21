# Auto Group Tabs

Automatically organize your browser tabs into groups based on URL patterns. Keep your browser tidy without manual tab  
management!
A browser extension that automatically organizes tabs into color-coded groups based on customizable URL patterns.  
Use wildcard rules to group and ungroup tabs dynamically.

Available for both **Firefox** and **Chrome**.

## Features

- 🎯 **Automatic grouping** - Tabs are automatically grouped when they match your URL patterns
- 🎨 **Color coding** - Choose different colors for different groups
- 🔄 **Dynamic ungrouping** - Tabs are ungrouped when navigating to URLs that don't match any pattern
- ⚡ **Simple interface** - Click the extension icon to manage rules instantly
- 🔍 **Wildcard patterns** - Use `*` to match any part of a URL

## Installation

### Firefox

#### From Source
1. Clone or download this repository
2. Open Firefox and navigate to `about:debugging`
3. Click "This Firefox" → "Load Temporary Add-on"
4. Navigate to the `firefox/` directory and select the `manifest.json` file

#### From Firefox Add-ons 
Install from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/auto-group-tabs/)

### Chrome

#### From Source
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `chrome/` directory

#### From Chrome Web Store (Coming... never as long as google charges fees to publish free extensions)

## Usage

### Adding a Rule
1. Click the extension icon in your toolbar
2. Fill in the form:
   - **Group name**: A friendly name for the group (e.g., "Work", "Social Media")
   - **URL patterns**: URL patterns with wildcards (e.g., `*.github.com/*`, `*google.com*`). Click **+ Add pattern** to add multiple patterns to the same group.
   - **Color**: Choose a color for the tab group
3. Click "Add Rule"

Rules are shown in priority order. Drag rules to reorder them; when
patterns overlap, the first matching rule from top to bottom is applied.

### Pattern Examples
- `*.github.com/*` - Matches all GitHub pages
- `*reddit.com*` - Matches Reddit and any subdomain
- `*youtube.com/watch*` - Matches YouTube video pages
- `*.google.com/*` - Matches all Google services
- Add multiple patterns to one group to match alternatives, such as `*homeServer01*` and `*homeServer02*`

## How It Works

When you navigate to a new URL or update a tab:
- The extension checks rules from top to bottom, and applies the first matching rule
- If it matches, the tab is added to the corresponding group (creating the group if needed)
- If it doesn't match any pattern and the tab is in a group, it's ungrouped

## Privacy

This extension:
- ✅ Works entirely locally - no data is sent anywhere
- ✅ Only accesses tab URLs to match patterns
- ✅ Stores rules in your browser's local storage
- ✅ No tracking, analytics, or external requests

## Compatibility

- **Firefox**: Version 89+ (requires Tab Groups API support)
- **Chrome**: Version 89+ (requires Tab Groups API support)

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## License

MIT License - See LICENSE file for details

## Support

If you encounter issues or have questions, please file an issue on the GitHub repository.

