window.MathJax = {
  loader: {
    load: ["[tex]/bbox", "[tex]/cancel"]
  },
  tex: {
    packages: { "[+]": ["bbox", "cancel"] },
    inlineMath: [["$", "$"], ["\\(", "\\)"]],
    displayMath: [["$$", "$$"], ["\\[", "\\]"]],
    processEscapes: true,
    macros: {
      R: "\\mathbb{R}",
      C: "\\mathbb{C}",
      E: "\\mathbb{E}",
      dd: "\\mathrm{d}",
      ee: "\\mathrm{e}",
      rank: "\\operatorname{rank}",
      diag: "\\operatorname{diag}",
      adj: "\\operatorname{adj}",
      tr: "\\operatorname{tr}",
      sign: "\\operatorname{sign}",
      Lap: "\\mathcal{L}",
      iLap: "\\mathcal{L}^{-1}",
      Ztr: "\\mathcal{Z}",
      hlpink: ["\\bbox[3px, pink]{#1}", 1],
      hlgreen: ["\\bbox[3px, palegreen]{#1}", 1],
      hlyellow: ["\\bbox[3px, palegoldenrod]{#1}", 1],
      hlblue: ["\\bbox[3px, paleturquoise]{#1}", 1]
    }
  },
  svg: {
    fontCache: "global"
  },
  options: {
    skipHtmlTags: ["script", "noscript", "style", "textarea", "pre", "code"]
  }
};
