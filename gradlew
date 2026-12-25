#!/usr/bin/env sh
# Lightweight Gradle bootstrap matching the XENOFLOW Codemagic workflow.
APP_HOME=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
GRADLE_USER_HOME=${GRADLE_USER_HOME:-$HOME/.gradle}
VERSION=8.9
DIST="$GRADLE_USER_HOME/fractal-test-gradle/gradle-$VERSION"
if [ ! -x "$DIST/bin/gradle" ]; then
  mkdir -p "$GRADLE_USER_HOME/fractal-test-gradle"
  ARCHIVE="$GRADLE_USER_HOME/fractal-test-gradle/gradle-$VERSION-bin.zip"
  if [ ! -f "$ARCHIVE" ]; then
    curl -fL "https://services.gradle.org/distributions/gradle-$VERSION-bin.zip" -o "$ARCHIVE"
  fi
  unzip -q -o "$ARCHIVE" -d "$GRADLE_USER_HOME/fractal-test-gradle"
fi
exec "$DIST/bin/gradle" -p "$APP_HOME" "$@"
