// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://koloq.org',
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
});
