// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// The articles of the News page, newest first. An article whose build or date is not known yet
// (written before the cut) shows them as missing and stays out of search engines.
export const articles = [
  {
    slug: 'rc3',
    title: 'Koloq 1.0.0-rc.3, the third release candidate',
    version: '1.0.0-rc.3',
    tag: 'b38',
    date: '2026-12-31',
    summary: 'Links between nodes get call context, tracing and recovery of a lost node; the standard library gains metrics and lang.vm; kqapp installs an application with its Runtime. The links are not compatible with the earlier release candidates: update every node together.',
  },
  {
    slug: 'launch',
    title: 'Introducing Koloq',
    version: '1.0.0-rc.2',
    tag: 'b37',
    // The build the numbers were measured on, with the bench at the commit the article links.
    benchTag: 'b35',
    date: '2026-12-16',
    author: 'Jérôme DANIEL and the Koloq team',
    summary: 'A general-purpose language, typed and object-oriented, that runs on macOS, Linux and Windows. The second release candidate is out: try it before 1.0.0.',
  },
  {
    slug: 'rc1',
    title: 'Koloq 1.0.0-rc.1, the first release candidate',
    version: '1.0.0-rc.1',
    tag: 'b28',
    date: '2026-12-03',
    summary: 'The language, the binary format and the standard library are the ones 1.0.0 is meant to ship. Try it before 1.0.0.',
  },
];

export const ready = (a) => a.date !== '' && !a.tag.includes('<');
