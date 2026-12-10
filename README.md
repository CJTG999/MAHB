# My Amazing Human Body — Browser Edition

A GitHub Pages starter for preparing a browser-based Windows 95 environment for the original *My Amazing Human Body* CD-ROM.

## Current status

This repository currently contains the setup interface only. It can save references to three required media items in the current browser:

- Windows 95 installation ISO
- Windows 95 virtual disk / boot image
- My Amazing Human Body game CD ISO

Selected files are stored in the browser's IndexedDB. Pasted URLs are stored as references only; the page does not fetch or upload them.

**The emulator is not wired up yet.** The next implementation step is to integrate a compatible js-dos / DOSBox-X runtime, determine its Windows 95 boot-image format, and test CD-ROM mounting and mouse/keyboard input.

## GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions**.
3. Push changes to the `main` branch. The included workflow publishes the static site.
4. The site should appear at `https://cjtg999.github.io/MAHB/` once the deployment finishes.

## Media and copyright

Do not commit Windows installation media, disk images, or copyrighted game disc images to this public repository unless you have the rights to redistribute them. The local file picker saves data in the visitor's own browser and does not send it to GitHub.

## Game installation reference

The Yag.im port metadata identifies the English game CD as `DKMMMAHB.iso`, installs it by running `SETUP.EXE` inside a Windows 95 OSR2.5 environment, and launches `MAHB.EXE`.
