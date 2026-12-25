# Fractal Test

A standalone Android/WebView experimental fractal playground. The project is structured
like the XENOFLOW Android projects and includes a Codemagic workflow for a debug APK.

## Features
- Mandelbrot, Julia, Burning Ship, Tricorn, Phoenix-inspired and orbit-field patterns
- Eight color palettes
- Iteration depth, magnification, color frequency, contour detail, glow, symmetry,
  Julia mutation, warp/distortion and evolution-speed controls
- Animated evolution and optional automatic drift
- Drag to pan; pinch or mouse wheel to zoom
- Fully offline: all rendering code is bundled in `app/src/main/assets`

## Build
Open the folder in Android Studio and let Gradle sync, then run `:app:assembleDebug`.
On Codemagic, use the `fractal-test-android` workflow.

Package: `com.fractaltest.app`
App label: `Fractal Test`

Note: This is an initial experimental prototype. Rendering quality and frame rate depend
on the device. Deep zoom beyond the normal range is not yet a precision-arithmetic renderer.
