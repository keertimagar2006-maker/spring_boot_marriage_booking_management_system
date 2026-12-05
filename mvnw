#!/bin/sh
# ----------------------------------------------------------------------------
# Maven Wrapper startup script for Unix / Linux / macOS
# ----------------------------------------------------------------------------

which mvn >/dev/null 2>&1
if [ $? -eq 0 ]; then
  exec mvn "$@"
fi

echo "Maven not found in PATH. Please install Maven or run within an IDE."
exit 1
