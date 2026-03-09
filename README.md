# Ha4 Debloater

**Ha4 Debloater** is a modern, Electron-based Windows optimization and debloating utility. It provides a sleek, Cyberpunk-inspired UI to easily execute PowerShell scripts that remove bloatware, enhance privacy, and optimize system performance.

## Features

- **Modern Cyberpunk UI**: A beautifully designed, glowing dark-mode interface.
- **System Debloat**: Remove Cortana, Edge background processes, Widgets, Copilot, OneDrive, and clean temporary files.
- **Privacy Shield**: Block telemetry, ad ID tracking, activity history, location tracking, feedback requests, and cloud clipboard syncing.
- **Performance Injection**: Freeze background UWP apps, optimize visual effects, enable high-performance power plans, disable search indexing, and optimize network stacks.
- **System Monitoring**: View live CPU, Memory, and OS version stats directly on the dashboard.
- **Safe Execution**: Automatically prompts for Administrator (UAC) privileges when required and includes an easy "Create Restore Point" feature.

## Prerequisites

- **OS**: Windows 10 or Windows 11
- **Node.js**: v18.0.0 or higher (for building from source)

## Installation & Usage (End Users)

1. Go to the [Releases](../../releases) page.
2. Download the latest `Ha4-Debloater-vX.X.X-win64.zip`.
3. Extract the ZIP file to your desired location.
4. Run `Ha4 Debloater.exe`. (The app will automatically request Administrator privileges).

## Development Setup

If you want to modify the source code or build the application yourself:

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/ha4-debloater.git
   cd ha4-debloater
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the application in development mode:
   ```bash
   npm start
   ```

## Building for Release

To compile the application into a standalone Windows executable and pack it into a ZIP file:

```bash
npm run release
```

This command will:
1. Convert the SVG logo into a Windows `.ico` format.
2. Package the Electron app using `electron-packager` into the `dist/` folder.
3. Compress the built application into a shareable `.zip` file.

## Tech Stack

- [Electron](https://electronjs.org/)
- HTML5 / Vanilla CSS / Vanilla JavaScript
- Node.js APIs (`child_process`, `os`)
- Windows PowerShell

## Disclaimer

**Use at your own risk.** This application modifies system policies, registry keys, and system services. While these scripts are standard debloating practices, it is highly recommended to use the **"CREATE RESTORE POINT"** feature on the dashboard before applying any optimizations. The author is not responsible for any system instability or data loss.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
