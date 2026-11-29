#!/bin/sh
# Rebuild index.html from src/ (page markup + algorithm engines + UI).
cd "$(dirname "$0")" && { cat src/page.html; echo '<script>'; cat src/algos.js; echo '</script>'; echo '<script>'; cat src/practice.js; echo '</script>'; echo '<script>'; cat src/desk.js; echo '</script>'; echo '<script>'; cat src/ui.js; echo '</script>'; } > index.html
