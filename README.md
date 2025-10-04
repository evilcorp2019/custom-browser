# Custom Browser - Built from Scratch

A fully functional web browser built from scratch using Electron and Chromium engine.

## Features

✅ **Core Browser Functionality**
- Multiple tabs support
- Address bar with URL and search
- Navigation controls (back, forward, reload, home)
- Tab management (create, switch, close)
- Keyboard shortcuts

✅ **Built with**
- **Electron** - Framework for desktop apps
- **Chromium Engine** - Same rendering engine as Chrome
- **HTML/CSS/JavaScript** - Custom UI built from scratch

## How to Run

```bash
npm start
```

## Keyboard Shortcuts

- `Cmd/Ctrl + T` - New tab
- `Cmd/Ctrl + W` - Close tab
- `Cmd/Ctrl + R` - Reload page
- `Cmd/Ctrl + L` - Focus address bar
- `Enter` (in address bar) - Navigate to URL

## Project Structure

```
browser/
├── main.js              # Electron main process
├── src/
│   ├── browser.html     # Browser UI structure
│   ├── browser.css      # Browser styling
│   └── browser.js       # Browser logic (tabs, navigation)
├── package.json         # Project configuration
└── node_modules/        # Dependencies
```

## Features You Can Add

### Privacy Features
- Ad blocker (intercept requests)
- Tracker blocking
- Cookie management
- Privacy dashboard

### UI/UX
- Bookmarks
- History
- Downloads manager
- Custom themes
- Vertical tabs
- Split screen

### Advanced
- Extensions support
- Sync across devices
- Password manager
- Developer tools
- Incognito mode

## How It Works

1. **main.js** - Creates the Electron window and manages BrowserView instances (native rendering)
2. **browser.html** - Defines the UI structure (toolbar, tabs)
3. **browser.css** - Styles the browser with a modern dark theme
4. **browser.js** - Handles browser logic and communicates with main process via IPC:
   - Tab creation/switching/closing
   - URL navigation
   - Navigation controls
   - Keyboard shortcuts

## Technologies

- **Electron 38.2.1** - Desktop app framework
- **Chromium** - Web rendering engine (built into Electron)
- **BrowserView API** - Native web page rendering (better than webview)
- **IPC (Inter-Process Communication)** - Communication between UI and browser engine
- **Node.js** - Backend functionality

## Development

This browser was built from scratch without using any Chromium source code. It uses:
- Electron's pre-built Chromium binaries (~500MB)
- Custom UI built with web technologies
- No massive source download or lengthy build process

## Next Steps

1. Add bookmarks functionality
2. Implement history tracking
3. Add download manager
4. Create settings page
5. Add extensions support
6. Implement ad blocking
7. Add privacy features

## License

ISC
