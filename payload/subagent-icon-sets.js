/* Original, small-format SVG emblems; no external fonts, images or requests. */
function codexPortraitSubagentSet(person) {
 const sets={
  kiisler:{color:'#FF6100',frame:'civic',icons:[
   ['Compass','<path d="m20 12-5 3-3 5 5-3z"/><circle cx="16" cy="16" r="9"/><path d="M16 5v3m0 16v3M5 16h3m16 0h3"/>'],
   ['Sunrise','<path d="M5 22h22M8 25h16M9 19a7 7 0 0 1 14 0M16 6v3M6 10l3 3m17-3-3 3M4 17h3m18 0h3"/>'],
   ['Column','<path d="M7 8h18M9 11h14M11 12v11m5-11v11m5-11v11M8 24h16M6 27h20M6 5h20"/>'],
   ['Torch','<path d="M13 18h6l-1 9h-4zM11 18h10M16 4c2 5 7 6 5 11-1 2-3 2-5 2-5 0-8-4-4-8 0 4 2 4 3 2z"/>'],
   ['Laurel','<path d="M16 26C6 24 6 14 8 8m8 18c10-2 10-12 8-18M8 18l-4-3m4-1-3-4m6 12-5-1m18-3 4-3m-4-1 3-4m-6 12 5-1M16 8l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z"/>'],
   ['North star','<path d="m16 4 3 9 9 3-9 3-3 9-3-9-9-3 9-3zM7 7l3 3m12 12 3 3M25 7l-3 3M10 22l-3 3"/>']
  ]},
  liang:{color:'#539BE8',frame:'scholar',icons:[
   ['Bamboo','<path d="M13 27V5m7 22V10M10 12h6m-6 8h6m1-3h6m-3 6h3M12 12C5 12 5 6 5 6c5 0 7 3 7 6m8 4c0-6 6-7 6-7 0 5-2 7-6 7"/>'],
   ['Fan','<path d="M16 26 4 12q12-14 24 0zM16 26 10 8m6 18V5m0 21 6-18M8 17q8-7 16 0"/>'],
   ['Scroll','<path d="M8 6h16v17H10a3 3 0 1 0 0 6h12M8 6a3 3 0 0 0 0 6m2 0v11M14 11h6m-6 4h6m-6 4h4"/>'],
   ['Pavilion','<path d="m4 13 12-8 12 8M7 13h18M10 14v10m12-10v10M6 25h20M4 28h24M16 3v3M6 13l-2 3m22-3 2 3"/>'],
   ['Mountains','<path d="m4 25 9-17 6 11 4-7 6 13zM10 14l3 2 3-2M5 28h22"/><circle cx="23" cy="6" r="2"/>'],
   ['Strategy','<path d="M7 6h18v20H7zM13 6v20M19 6v20M7 12h18M7 19h18"/><circle cx="13" cy="12" r="2.5" fill="ACCENT"/><circle cx="19" cy="19" r="2.5" fill="BACKGROUND"/>']
  ]},
  helme:{color:'#1A60A6',frame:'nordic',icons:[
   ['Cornflower','<path d="m16 5 2 6 5-4-2 6 7 1-6 4 4 5-7-2-3 7-2-7-7 2 4-5-6-4 7-1-2-6 5 4z"/><circle cx="16" cy="16" r="3"/>'],
   ['Oak','<path d="M14 27V17m4 10V17M11 27h10M9 20C3 20 4 12 9 12c-1-6 7-9 10-4 5-2 9 4 5 7 6 5-2 9-6 5-3 3-5 2-9 0z"/>'],
   ['Nordic shield','<path d="M6 5h20v11c0 6-10 12-10 12S6 22 6 16zM16 6v18M7 14h18M12 9h8"/>'],
   ['Sword','<path d="m16 4 4 6-2 11h-4l-2-11zM10 21h12m-6 0v6m-3 0h6M16 8v10"/>'],
   ['Lighthouse','<path d="M11 26 13 11h6l2 15M10 27h12M12 11V7h8v4M10 7l6-4 6 4M13 16h6M4 9l5 2M4 15l5-2m19-4-5 2m5 4-5-2"/>'],
   ['Woven knot','<path d="m16 4 12 12-12 12L4 16zM10 10l12 12M10 22l12-12M10 10h12v12H10z"/>']
  ]},
  emil:{color:'#FFFFFF',frame:'alpine',icons:[
   ['Cap','<path d="M7 18V12c0-9 18-9 18 0v6M7 18h18l4 4H5c-4 0-3-4 2-4zM16 6v10M9 15h14"/>'],
   ['Snowflake','<path d="M16 4v24M6 10l20 12M6 22l20-12M12 6l4 4 4-4M12 26l4-4 4 4M6 14l5-1-1-5m16 10-5 1 1 5M6 18l5 1-1 5m16-10-5-1 1-5"/>'],
   ['Summit','<path d="m3 26 10-19 6 11 4-7 6 15zM9 15l4 3 4-3M13 7V3h8l-3 3h-5"/>'],
   ['Pine','<path d="m16 4 6 8h-3l6 7h-5l7 6H5l7-6H7l6-7h-3zM14 25v3m4-3v3"/>'],
   ['Lightning','<path d="M18 3 6 18h9l-2 11 13-17h-9z"/>'],
   ['Trail','<path d="M6 27h20M14 27c12-5-8-5 3-10M5 17l6-10 6 10M17 13l5-8 6 11"/><circle cx="6" cy="6" r="2"/>']
  ]},
  ligi:{color:'#FFE200',frame:'civic',icons:[
   ['Squirrel','<path d="M14 25c-8 1-12-5-9-11 2-4 8-4 9 0 1 4-4 5-5 2m4 8 6-1 3-5-1-5 3-3-1-5-4 4-4 1-2 5m5 7 6 4m-10 1h12M21 13h3"/>'],
   ['Compass','<circle cx="16" cy="16" r="11"/><path d="m21 10-3 9-8 3 3-9zM16 3v3m0 20v3M3 16h3m20 0h3"/>'],
   ['Balance','<path d="M16 5v22M7 27h18M6 10h20M9 10l-5 9h10zm14 0-5 9h10zM4 20q5 6 10 0m4 0q5 6 10 0"/>'],
   ['Ledger','<path d="M7 4h19v24H7zM11 4v24M15 10h7m-7 5h7m-7 5h7M4 9h5m-5 7h5m-5 7h5"/>'],
   ['Progress','<path d="M5 5v22h23M8 21l7-7 5 3 7-10m-7 0h7v7M9 26v-2m6 2v-6m6 6v-5"/>'],
   ['Sun','<circle cx="16" cy="16" r="6"/><path d="M16 3v4m0 18v4M3 16h4m18 0h4M7 7l3 3m12 12 3 3M25 7l-3 3M10 22l-3 3"/>']
  ]},
  varro:{color:'#9C231F',frame:'heraldic',icons:[
   ['Lion','<path d="M8 26h15M10 26v-6l-3-5 4-5 3 1V6l5-2 4 4-3 3h-4l2 5 5 2v8m-8-8 5-4M10 20c-8 1-7-9-3-9M20 6h1"/>'],
   ['Heraldic shield','<path d="m6 5 10 3 10-3v11c0 6-10 12-10 12S6 22 6 16zM16 9v15M10 15h12"/>'],
   ['Cross','<path d="M13 4h6v8h8v6h-8v10h-6V18H5v-6h8z"/>'],
   ['Quill','<path d="M7 27 23 5c8 2 3 13-7 14M12 20l-1-7m5 1 1-6M7 27h17"/>'],
   ['Book','<path d="M16 9C10 5 5 7 5 7v18s6-2 11 2c5-4 11-2 11-2V7s-5-2-11 2zm0 0v18M9 12l3 1m-3 4 3 1m8-5 3-1m-3 6 3-1"/>'],
   ['Banner','<path d="M8 28V4m1 2h17v18l-8-4-9 4M14 10h7m-3-3v10"/>']
  ]}
 };
 // One motif for each of Codex's 28 native avatar slots. Keep the original
 // six first so their existing assignments remain stable.
 const more={
  kiisler:[
   ['City hall','<path d="m4 11 12-7 12 7zM7 12v13m6-13v13m6-13v13m6-13v13M4 28h24M4 25h24"/>'],
   ['Bridge','<path d="M3 23h26M7 23V8m18 15V8M7 10q9 15 18 0M11 16v7m5-4v4m5-7v7M4 27h5m5 0h5m5 0h5"/>'],
   ['Key','<circle cx="11" cy="11" r="6"/><path d="m15 15 12 12m-5-5 4-4m-9-1 4-4"/>'],
   ['Beacon','<path d="M10 27h12l-2-16h-8zM11 11V7h10v4M9 7l7-4 7 4M13 18h6M3 9l5 2m-5 6 5-2m21-6-5 2m5 6-5-2"/>'],
   ['Gears','<path d="m12 4 2 4 4 1 4-2 3 4-2 4 1 4 4 2-2 5-5-1-3 2-1 4h-5l-1-5-3-2-4 1-2-5 4-2 1-4-2-3 3-4z"/><circle cx="15" cy="17" r="5"/>'],
   ['Globe','<circle cx="16" cy="16" r="12"/><ellipse cx="16" cy="16" rx="5" ry="12"/><path d="M4 16h24M7 9h18M7 23h18"/>'],
   ['Town map','<path d="m4 7 8-3 8 3 8-3v21l-8 3-8-3-8 3zM12 4v21M20 7v21M7 12l2 5m6-6 2 7m6-6 2 7"/>'],
   ['Clock tower','<path d="M10 28V9l6-6 6 6v19M7 28h18M10 10h12M14 24v4h4v-4z"/><circle cx="16" cy="16" r="4"/><path d="M16 13v3l2 1"/>'],
   ['Atom','<ellipse cx="16" cy="16" rx="13" ry="5"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="2"/>'],
   ['Partnership','<path d="m3 13 5-5 7 2 5-2 9 8-5 8-5 2-9-5-7-4M10 12l5-3 7 6-3 3-5-4-4 3-3-3m8 7 5 4m-8-1 4 3"/>'],
   ['Puzzle','<path d="M5 6h8c-3-6 9-6 6 0h8v8c-6-3-6 9 0 6v7h-8c3-6-9-6-6 0H5v-8c6 3 6-9 0-6z"/>'],
   ['Scales','<path d="M16 4v23M8 28h16M5 10h22M9 10l-5 10h10zm14 0-5 10h10zM4 21q5 5 10 0m4 0q5 5 10 0"/>'],
   ['Magnifier','<circle cx="13" cy="13" r="9"/><path d="m20 20 8 8M9 13h8m-4-4v8"/>'],
   ['Civic flag','<path d="M7 29V4m1 1h18l-4 6 4 6H8M5 29h8M12 9h6m-6 4h6"/>'],
   ['Plane tree','<path d="M14 28V17h4v11M9 28h14M9 21C1 20 3 12 8 12c-2-8 11-11 13-3 8-1 10 9 4 11-2 3-6 2-9 0-2 3-5 3-7 1"/>'],
   ['Sundial','<ellipse cx="16" cy="23" rx="12" ry="5"/><path d="m10 22 9-18 2 19zM6 22l3 1m0 3 2-2m5 4v-3m7 1-2-2m5-2-3 1"/>'],
   ['Horizon','<path d="M3 20h26M5 24h22M9 28h14M7 16a9 9 0 0 1 18 0M16 3v4M5 6l3 4m19-4-3 4"/>'],
   ['Paper plane','<path d="m3 13 26-9-9 25-6-10zM14 19 29 4M14 19l-1 9 5-6"/>'],
   ['Idea','<path d="M11 22v-3C1 10 9 2 16 3c9-1 14 9 5 16v3zM11 25h10M13 28h6M13 16l3 5 3-5M16 7v3"/>'],
   ['Rosette','<path d="m10 20-3 9 7-3 2-5m6-1 3 9-7-3-2-5"/><path d="m16 3 4 2 4 1 1 5 2 4-3 4-2 4-6-1-5 1-3-4-3-4 2-4 1-5 4-1z"/><circle cx="16" cy="13" r="5"/>'],
   ['Trowel','<path d="m6 5 20 5-11 13zM16 19l-5 6m-2-1-4 4-2-2 4-4z"/>'],
   ['Open door','<path d="M5 28V4h22v24M10 28V8l12-3v21zM18 17v3M3 28h26"/>']
  ],
  liang:[
   ['Lotus','<path d="M16 26C3 23 3 13 3 13c7-1 10 4 13 13C9 19 10 9 16 4c6 5 7 15 0 22 3-9 6-14 13-13 0 0 0 10-13 13M7 28h18"/>'],
   ['Crane','<path d="M13 19c-6-1-9-7-9-7l10 3c-1-7 0-11 4-11 3 0 4 4 1 6l-2 5 9-6-5 11h-8m3 0-1 7m4-7 3 7M17 7h1m3 0 5 2"/>'],
   ['Koi','<path d="M8 8c14-10 23 11 9 17-11 5-13-5-9-10 3-3 9-1 6 3-2 3-5 1-6-1M8 8l-5 1 3 5m15 6 7 3-2-7M17 7l3-3M11 24l-2 4"/><circle cx="15" cy="8" r="1"/>'],
   ['Lantern','<path d="M10 5h12M16 2v3M10 27h12M16 27v4M9 8h14c7 5 7 12 0 16H9C2 20 2 13 9 8zM12 8q-5 8 0 16m8-16q5 8 0 16M5 16h22"/>'],
   ['Teapot','<path d="M9 12h14v9c0 8-16 8-16 0v-5l-4-4h6m14 1c8-6 10 9 0 9M9 9h13M16 6V3M11 7l5-2 5 2"/>'],
   ['Brush','<path d="m22 3 5 3-12 17-5-3zM10 20c-5 0-3 7-7 9 6 1 10-1 12-6M13 16l5 3"/>'],
   ['Inkstone','<path d="M5 8q11-5 22 0v17q-11 5-22 0zM5 11q11 5 22 0M10 17h12v6H10zM12 5l8-2 2 4"/>'],
   ['Seal','<path d="M6 20h20v8H6zM9 20v-6h14v6M13 14V8c-4-5 10-8 7 0v6M10 24h12"/>'],
   ['Abacus','<path d="M5 4h22v24H5zM10 5v22M16 5v22M22 5v22M5 13h22"/><path d="M8 9h4m2 0h4m2 0h4M8 18h4m2 4h4m2-4h4M8 23h4m12 0h-4"/>'],
   ['Pagoda','<path d="m8 10 8-6 8 6M6 11h20M10 12v5m12-5v5M5 18l11-6 11 6M4 20h24M9 21v6m14-6v6M6 28h20M16 2v4"/>'],
   ['Crescent','<path d="M23 5A12 12 0 1 0 27 23 12 12 0 0 1 23 5zM7 14h1m2 7h1M27 8v6m-3-3h6"/>'],
   ['Cloud pine','<path d="M14 28c6-9 1-15 5-23M10 28h11M16 17l-7-3m7 7 7-2M6 10c-4-3 0-6 3-4 1-5 8-4 8 0 5-2 7 5 1 6H7m13 4c2-5 8-4 8 0 5 3-1 6-6 3"/>'],
   ['Wave','<path d="M3 25c5 0 5-5 10-5s5 5 10 5h6M3 29h26M8 20C3 9 18 0 25 8c-8-1-13 6-9 12M19 11c0-6 7-8 10-3-4-1-4 4-2 6"/>'],
   ['Plum blossom','<path d="M15 12C3 4 9-3 16 5c7-8 13-1 1 7 14-7 17 2 5 6 12 5 7 13-3 4 2 14-8 14-6 0-10 9-15 1-3-4-12-4-9-13 5-6z"/><circle cx="16" cy="16" r="3"/>'],
   ['Dragonfly','<path d="M16 6v23M16 13C0-3-2 16 14 17 0 15 2 28 16 20c14 8 16-5 2-3C34 16 32-3 16 13"/><circle cx="16" cy="5" r="2"/>'],
   ['Open volume','<path d="M16 8C9 3 3 6 3 6v19s7-2 13 3c6-5 13-3 13-3V6s-6-3-13 2zm0 0v20M7 11l5 1m-5 4 5 1m-5 4 5 1m8-10 5-1m-5 6 5-1m-5 6 5-1"/>'],
   ['Citadel','<path d="M4 28V13h6v15m12 0V13h6v15M3 13V7h3v3h3V7h3v6m8 0V7h3v3h3V7h3v6M10 17h12M13 28v-6a3 3 0 0 1 6 0v6M3 28h26"/>'],
   ['Chess knight','<path d="M8 28h17M9 24h15M10 23c0-7 9-7 6-12l-4 5-6-2 7-8V3l6 3c10 2 8 11 4 17zM17 9h1"/>'],
   ['Ginkgo','<path d="M16 29V16M16 20C4 27-1 12 7 6c1 6 6 1 9 9 3-8 8-3 9-9 8 6 3 21-9 14M16 20 8 9m8 11L24 9M12 28h8"/>'],
   ['Endless knot','<path d="M10 4h12v24H10zM4 10h24v12H4zM10 10l12 12M10 22l12-12M10 4 4 10m18-6 6 6M4 22l6 6m18-6-6 6"/>'],
   ['Moon gate','<path d="M4 28V12a12 12 0 0 1 24 0v16M2 28h28"/><circle cx="16" cy="16" r="9"/><path d="M7 28v-6m18 6v-6M12 24h8"/>'],
   ['Tea leaf','<path d="M7 27 25 5C8 2 0 18 10 23 22 29 30 16 25 5M10 23l1-10m4 4 9-2M5 29h12"/>']
  ],
  helme:[
   ['Longship','<path d="M3 20h26l-5 8H8zM16 20V3M16 5C5 8 8 16 16 17m1-12c10 2 8 9 0 12M4 20l-1-6 4 2m21 4 1-6-4 2M8 30h16"/>'],
   ['Elk','<path d="M12 28v-9L8 13l4-4h8l4 4-4 6v9M10 10 6 6V2m1 6L2 7m20 3 4-4V2m-1 6 5-1M13 15h1m4 0h1M14 23h4"/>'],
   ['Wolf','<path d="m5 4 9 5h4l9-5-2 15-9 10-9-10zM8 15l5 2m11-2-5 2M13 22h6l-3 4zM16 9v8"/>'],
   ['Bear','<circle cx="8" cy="7" r="4"/><circle cx="24" cy="7" r="4"/><path d="M5 15C3 1 29 1 27 15v6c-2 12-24 12-22 0z"/><ellipse cx="16" cy="21" rx="6" ry="5"/><path d="m13 19 3 3 3-3M16 22v3M10 13h1m10 0h1"/>'],
   ['Raven','<path d="M6 26c11-1 18-7 16-15l6-2-6-2c-2-5-8-5-9 0l1 5-9-5 6 9-8 2 9 3M17 25l-1 4m4-6 2 6M18 7h1"/>'],
   ['Eagle','<path d="M16 14C8 1 1 7 3 10l9 8-8-2 8 8 4 5 4-5 8-8-8 2 9-8c2-3-5-9-13 4M14 12l2-5 5 2-4 3M12 23h8"/>'],
   ['Anchor','<circle cx="16" cy="6" r="3"/><path d="M16 9v19M9 13h14M4 18c0 7 6 10 12 10s12-3 12-10M4 18l-2 6m2-6 6 2m18-2 2 6m-2-6-6 2"/>'],
   ['Horn','<path d="M4 6c-1 15 9 25 23 21-12-2-15-9-13-19zM5 10l9 2m-7 4 8-1m-5 6 7-4"/><ellipse cx="9" cy="7" rx="5" ry="2"/>'],
   ['Hammer','<path d="m8 4 16 4-2 8-6-2-3 15-6-1 4-15-6-1zM9 8l11 3M9 24l4 1"/>'],
   ['Axe','<path d="m19 3 4 2-9 24-4-2zM18 6C7 1 4 7 5 15l10-1m4-6 9 2-4 8-7-3"/>'],
   ['Bow','<path d="M8 3c24 6 24 20 0 26l5-13zM6 16h24m-5-4 5 4-5 4"/>'],
   ['Spear','<path d="m22 3 5 9-8 3zM21 12 6 29m5-8 5 4M3 26l3 3"/>'],
   ['Helmet','<path d="M5 22V14c0-15 22-15 22 0v8M4 22h24M7 23v5h6v-7m12 2v5h-6v-7M16 3v19M9 15h4m6 0h4"/>'],
   ['Cabin','<path d="m3 14 13-11 13 11M6 13v15h20V13M12 28V18h8v10M9 9V4h4M7 15h18M7 19h4m10 0h4M7 23h4m10 0h4"/>'],
   ['Fjord','<path d="m2 17 8-13 5 10 6-9 9 12M7 18l4 4-4 7m17-11-4 4 4 7M13 18h5m-5 8h5M8 10l3 1m9 0 3-2"/>'],
   ['Pinecone','<path d="M16 3C-1 12 7 29 16 29s17-17 0-26zM16 3v26M10 9l6 4 6-4M7 16l9 5 9-5M9 23l7 4 7-4M10 9l-3 7m15-7 3 7"/>'],
   ['Acorn','<path d="M6 13c0-12 20-12 20 0zM8 14c0 9 8 15 8 15s8-6 8-15M16 5V2l5 1M9 9l3 3 4-4 4 4 3-3"/>'],
   ['Runestone','<path d="m6 28 1-19 5-6h9l5 8v17zM16 8v16m0-14 5 4-5 4m0-4-5 4 5 4M4 28h24"/>'],
   ['Wheel','<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="3"/><path d="M16 2v11m0 6v11M2 16h11m6 0h11M6 6l8 8m4 4 8 8M6 26l8-8m4-4 8-8"/>'],
   ['Frost','<path d="M16 3v26M3 16h26M7 7l18 18M7 25 25 7M11 5l5 5 5-5M11 27l5-5 5 5M5 11l5 5-5 5m22-10-5 5 5 5"/>'],
   ['Rudder','<path d="M13 3h6v26h-6zM19 8l8 4v10l-8 4M7 6h6M5 3h3v6H5zM19 13l7 3m-7 4 7-2"/>'],
   ['Watchtower','<path d="M8 28V12h16v16M5 12V5h5v3h4V5h4v3h4V5h5v7zM13 28v-7h6v7M11 16h2m6 0h2M6 28h20"/>']
  ],
  emil:[
   ['Carabiner','<path d="m11 5-6 15c-5 12 16 12 18 3l4-14c2-9-12-9-16-4zM22 6l-7 15m3-8 6 3M13 23l5 2"/>'],
   ['Ice axe','<path d="m17 6-6 23m5-26 4 1-7 25-4-1M4 9C10 0 23 1 29 7L17 6M5 9l6-2"/>'],
   ['Goggles','<path d="M3 11c7-4 10 0 13 0s6-4 13 0v10c-6 5-10-1-13-1s-7 6-13 1zM3 14H1m28 0h2M7 12l-1 7m6-7-3 8m14-8-3 8"/>'],
   ['Backpack','<path d="M7 28V10c0-10 18-10 18 0v18zM12 6V3h8v3M11 15h10v9H11zM7 12H3v12h4m18-12h4v12h-4M10 10h12"/>'],
   ['Boot','<path d="M7 4h10v13l10 4 2 6H4v-8l3-2zM4 27v3h25v-3M12 9h7m-7 5h7m0 4 4-3M7 4v9h5V4"/>'],
   ['Tent','<path d="M16 4 2 27h28zM16 4v23l-7-1zM12 3l4 7 4-7M4 29v-4m24 4v-4"/>'],
   ['Campfire','<path d="M16 3c1 7 11 11 8 18-3 8-19 5-17-4 1-5 5-6 5-10 3 3 1 7 4 8 3-4-1-8 0-12zM9 29l15-3M8 26l16 3"/>'],
   ['Cable car','<path d="m2 9 28-6M16 6v8M10 14h12l5 7v8H5v-8zM6 23h20M12 17v6m8-6v6M13 27h6"/>'],
   ['Crampon','<path d="M4 8h24v13H4zM5 21v7l5-7m6 0v8l4-8m7 0v7l3-7M8 8V4h5v4m7 0V4h5v4M5 14h22"/>'],
   ['Rope','<ellipse cx="15" cy="13" rx="9" ry="10"/><ellipse cx="15" cy="13" rx="5" ry="7"/><path d="M19 22c11 9 12-3 7-2s-2 8-7 9M8 20l-4 8"/>'],
   ['Thermos','<path d="M10 7V3h12v4M9 8h14v21H9zM9 12h14M9 25h14M14 16h4v5h-4z"/>'],
   ['Waypoint','<path d="M26 13c0 8-10 16-10 16S6 21 6 13C6-1 26-1 26 13z"/><circle cx="16" cy="12" r="4"/>'],
   ['Binoculars','<path d="m5 8 2-4h5l2 6h4l2-6h5l2 4 3 15H2zM5 8h7m8 0h7M14 11v11m4-11v11M14 15h4"/><circle cx="8" cy="24" r="6"/><circle cx="24" cy="24" r="6"/>'],
   ['Skis','<path d="M8 4c-4-3-5 0-5 4l4 19c2 5 7 3 6-1L9 6M19 4c-4-3-5 0-5 4l4 19c2 5 7 3 6-1L20 6M7 15h5m7 0h5M27 4l-3 24m-3-4h7"/>'],
   ['Snowboard','<path d="M13 3c6-2 9 2 7 7l-4 15c-1 6-10 5-10 0l4-17c0-2 1-4 3-5zM10 12l8 2m-10 6 8 2M13 6l3 1"/>'],
   ['Compass watch','<path d="M11 7V2h10v5m-10 18v5h10v-5"/><circle cx="16" cy="16" r="10"/><path d="m20 11-2 7-7 3 2-7zM26 13h3v6h-3"/>'],
   ['Glacier','<path d="m3 24 3-13 7 3 6-10 7 3 4 17zM3 24h27M6 11l5 12m8-19 2 20m5-17-1 17M6 28h5m5 0h6m4 0h3"/>'],
   ['Avalanche','<path d="m3 19 10-15 8 13m-11-9 4 4 3-3M8 22l-4 6m13-9-3 7m10-8-2 6"/><circle cx="25" cy="28" r="2"/><circle cx="11" cy="28" r="1"/><circle cx="28" cy="22" r="2"/>'],
   ['Shovel','<path d="M12 3h10v5c0 5-10 5-10 0zM17 11v10M10 21h14v6l-7 4-7-4zM17 24v4"/>'],
   ['Glove','<path d="M10 28 4 17c-2-4 2-6 4-2l2 3V7c0-4 4-4 4 0v6-9c0-4 4-4 4 0v9-7c0-4 4-4 4 0v9-5c0-4 4-4 4 0v11l-4 7zM10 25h14"/>'],
   ['Headlamp','<path d="M3 12h6v10H3zM9 10h13v14H9zM22 12h4v10h-4M3 15H1m25-3 4-4m-3 9h4m-5 5 4 4"/><circle cx="16" cy="17" r="4"/>'],
   ['Trail sign','<path d="M15 2h3v28M4 6h21l5 4-5 4H4zM27 18H7l-5 4 5 4h20zM8 10h9m-4 12h10"/>']
  ],
  varro:[
   ['Tower','<path d="M7 28V10h18v18M5 10V3h5v4h4V3h4v4h4V3h5v7zM13 28v-8h6v8M11 14h2m6 0h2M5 28h22"/>'],
   ['Castle','<path d="M3 28V7h7v21m12 0V7h7v21M2 7V3h3v2h3V3h3v4m10 0V3h3v2h3V3h3v4M10 14h12M13 28v-8h6v8M2 28h28"/>'],
   ['Crown','<path d="m4 10 6 6 6-11 6 11 6-6-3 15H7zM7 28h18M8 21h16"/><circle cx="4" cy="8" r="2"/><circle cx="16" cy="3" r="2"/><circle cx="28" cy="8" r="2"/>'],
   ['Chalice','<path d="M7 4h18v8c0 11-18 11-18 0zM16 20v7M9 28h14M7 10h18M12 6v6m4-6v6m4-6v6"/>'],
   ['Candle','<path d="M11 12h10v14H11zM8 28h16M16 2c8 7-1 12-3 7-2-3 2-4 3-7zM16 12v3M11 17c6-4 5 6 10 1"/>'],
   ['Bell','<path d="M6 22c3-3 3-7 3-11 0-9 14-9 14 0 0 4 0 8 3 11zM4 25h24M12 26c0 5 8 5 8 0M14 4V2h4v2"/>'],
   ['Rose','<path d="m16 3 5 3 6 2-1 7 1 5-7 5-6-1-6-3-3-8 4-7zM12 10l8-2 3 7-6 6-6-5zM12 10l5 5 6 0M16 25v6m0-3-8-3m8 2 8-4"/>'],
   ['Fleur-de-lis','<path d="M16 3c-8 9-3 12 0 17 3-5 8-8 0-17zM12 18C1 3-4 20 9 23m11-5C31 3 36 20 23 23M9 20h14M10 24h12M16 24l-5 6 5-2 5 2z"/>'],
   ['Crossed keys','<circle cx="8" cy="8" r="5"/><circle cx="24" cy="8" r="5"/><path d="m11 12 16 17m-4-4 4-4m-8 0 4-4M21 12 5 29m4-4-4-4m8 0-4-4"/>'],
   ['Charter','<path d="M8 4h17v18H10a4 4 0 0 0 0 8h12M8 4a4 4 0 0 0 0 8m2-4v14M14 9h7m-7 5h7m-7 4h3M20 23l-2 6 5-2 4 3-1-8"/>'],
   ['Portcullis','<path d="M5 28V13a11 11 0 0 1 22 0v15M10 8v19m6-22v22m6-19v19M6 14h20M6 20h20M3 28h26"/>'],
   ['Longsword','<path d="m16 2 4 7-2 12h-4L12 9zM8 22h16M16 22v6M12 29h8M16 6v12"/>'],
   ['Justice','<path d="M16 3v26M8 29h16M5 10l22-3M9 10 4 20h10zm14-2-5 10h10zM4 21q5 5 10 0m4-2q5 5 10 0"/>'],
   ['Griffin','<path d="M8 28h17M10 28v-9L4 8l10 5V6l6-3 6 6-6 2-1 7 7 3v7M14 13l2 7 6-4M10 23c-8 0-8-10-4-10M20 6h1"/>'],
   ['Visor','<path d="M6 24V12c0-13 20-13 20 0v12l-10 6zM6 12h20v8H6M10 13v6m6-6v6m6-6v6M16 21v8"/>'],
   ['Rampart','<path d="M3 28V9h5v5h5V9h6v5h5V9h5v19zM3 20h26M10 20v8m12-8v8M8 14v6m8-6v6m8-6v6"/>'],
   ['Hourglass','<path d="M7 3h18M7 29h18M9 4v5c0 4 14 10 14 14v5M23 4v5c0 4-14 10-14 14v5M10 8h12M11 26l5-7 5 7z"/>'],
   ['Cathedral','<path d="M4 28V9l4-6 4 6v19m8 0V9l4-6 4 6v19M12 14l4-6 4 6M12 18h8M14 28v-6h4v6M8 9v4m16-4v4M2 28h28"/>'],
   ['Oak wreath','<path d="M16 28C3 25 2 15 7 5m9 23c13-3 14-13 9-23M7 21l-5-3 5-1-4-5 6 2-2-6 5 4m13 9 5-3-5-1 4-5-6 2 2-6-5 4M13 28h6"/>'],
   ['Shield cross','<path d="M5 4h22v13c0 7-11 13-11 13S5 24 5 17zM14 6h4v7h7v4h-7v9h-4v-9H7v-4h7z"/>'],
   ['Trumpet','<path d="M4 13h15l9-6v18l-9-6H4zM19 13v6M8 19v6h8v-6M3 12v8M9 9v4m5-4v4m-7-4h10"/>'],
   ['Wax seal','<path d="m11 21-3 9 8-4 8 4-3-9M16 3l5 3 5 1-1 6 2 4-5 4-6 2-6-2-5-4 2-4-1-6 5-1z"/><circle cx="16" cy="13" r="6"/><path d="M16 9v8m-3-5h6"/>']
  ],
  ligi:[
   ['Acorn','<path d="M6 12c0-11 20-11 20 0zM8 13c0 10 8 16 8 16s8-6 8-16M16 4V1l5 2M9 8l3 3 4-4 4 4 3-3"/>'],
   ['Bank','<path d="m3 11 13-8 13 8zM6 12v12m7-12v12m6-12v12m7-12v12M4 25h24M2 29h28M15 7h2"/>'],
   ['Coins','<ellipse cx="12" cy="8" rx="9" ry="4"/><path d="M3 8v5c0 6 18 6 18 0V8M3 13v5c0 4 9 5 14 3M3 18v5c0 4 8 5 13 4"/><ellipse cx="23" cy="19" rx="6" ry="3"/><path d="M17 19v8c0 4 12 4 12 0v-8"/>'],
   ['Piggy bank','<path d="M5 11c2-7 15-8 20-1l4 2v8l-4 1-2 7h-4v-4h-7v4H8l-2-7c-5-2-5-8-1-10zM8 11l-2-6 7 2M13 8h7M25 14h1M3 15c-5 0-3-7 0-4"/>'],
   ['Calculator','<path d="M6 3h20v26H6zM10 7h12v6H10zM10 18h2m5 0h2m3 0h1M10 23h2m5 0h2m3 0h1"/>'],
   ['Abacus','<path d="M4 4h24v24H4zM10 5v22m6-22v22m6-22v22M4 13h24M8 8h4m2 1h4m2-1h4M8 18h4m2 4h4m2-4h4M8 23h4m8 0h4"/>'],
   ['Line chart','<path d="M4 3v25h25M8 23l6-10 6 4 8-11M8 7h5m-5 4h2M25 4h5v6"/>'],
   ['Pie chart','<path d="M14 4A12 12 0 1 0 28 18H14zM18 3v11h11A11 11 0 0 0 18 3zM14 18l-8 8"/>'],
   ['Bar chart','<path d="M3 29h27M6 28V17h5v11m3 0V10h5v18m3 0V3h5v25M5 7l6-3m3 0h3"/>'],
   ['Globe network','<circle cx="16" cy="16" r="12"/><path d="M4 16h24M8 7c7 5 9 12 7 21M23 6c-7 6-9 13-6 22M7 23l19-9"/><circle cx="12" cy="11" r="2"/><circle cx="21" cy="20" r="2"/>'],
   ['Calendar','<path d="M4 7h24v22H4zM4 13h24M10 3v7m12-7v7M9 18h3m5 0h3m-11 6h3m5 0h6"/>'],
   ['Briefcase','<path d="M3 10h26v18H3zM11 10V4h10v6M3 17q13 6 26 0M13 18h6v5h-6z"/>'],
   ['Key','<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="2"/><path d="m15 15 14 14m-5-5 4-4m-9-1 4-4"/>'],
   ['Road bridge','<path d="M2 24h28M5 24V10m22 14V10M5 11l11-7 11 7M16 5v19M9 14v10m14-10v10M3 28h8m10 0h8"/>'],
   ['Bicycle','<circle cx="8" cy="23" r="6"/><circle cx="25" cy="23" r="6"/><path d="m8 23 5-12 6 12H8l12-12h3l2 12M20 6h5l-2 5M10 9h6"/>'],
   ['Running shoe','<path d="m5 9 6-3 5 10 12 5 2 7H3v-9zM3 24h26M14 14l-4 3m8 0-4 3m8-1-3 3M5 9l6 7"/>'],
   ['Stopwatch','<circle cx="16" cy="19" r="11"/><path d="M12 3h8M16 3v5M25 7l3 3M16 12v7l5 3M7 7 4 10"/>'],
   ['Sailboat','<path d="M16 2v23M14 5 4 21h10zm4 1 10 15H18zM3 25h26l-5 5H8z"/>'],
   ['Light bulb','<path d="M11 22v-3C0 10 9 1 16 3c9-2 16 9 5 16v3zM11 25h10M13 29h6M12 13l4 6 4-6M16 6v3"/>'],
   ['Circuit','<path d="M10 10h12v12H10zM13 3v7m6-7v7m-6 12v7m6-7v7M3 13h7m-7 6h7m12-6h7m-7 6h7M14 14h4v4h-4z"/>'],
   ['Orbit','<circle cx="16" cy="16" r="9"/><ellipse cx="16" cy="16" rx="15" ry="5" transform="rotate(-35 16 16)"/><path d="M16 3v4m0 18v4M3 16h4m18 0h4"/><circle cx="26" cy="9" r="2"/>'],
   ['Laurel medal','<circle cx="16" cy="13" r="6"/><path d="m13 19-4 11 7-4 7 4-4-11M8 21C0 16 3 6 8 3m16 18c8-5 5-15 0-18M5 10 2 8m3 7-4-1m26-4 3-2m-3 7 4-1M13 13h6m-3-3v6"/>']
  ]
 };
 const set=sets[person];if(!set)return null;
 set.icons.push(...more[person]);
 const backgrounds={kiisler:'#25180F',liang:'#101F2C',helme:'#101C2B',emil:'#202329',varro:'#290F13',ligi:'#28250B'};
 const light={kiisler:'#FFF4EA',liang:'#EEF6FF',helme:'#EFF5FF',emil:'#FFFFFF',varro:'#FFF0EF',ligi:'#FFFCE5'};
 function svg(index,scheme='dark'){
  const [name,shape]=set.icons[index%set.icons.length],bg=scheme==='light'?light[person]:backgrounds[person];
  const ink=scheme==='light'?(person==='emil'?'#252A32':person==='ligi'?'#746100':set.color):({helme:'#78ABDF',varro:'#ED8C88'}[person]??set.color);
  const frames={civic:'<rect x="1" y="1" width="30" height="30" rx="8"/>',scholar:'<rect x="1" y="1" width="30" height="30" rx="11"/>',nordic:'<path d="M8 1h16l7 7v16l-7 7H8l-7-7V8z"/>',alpine:'<rect x="1" y="1" width="30" height="30" rx="7"/>',heraldic:'<path d="M2 2h28v17c0 6-14 12-14 12S2 25 2 19z"/>'};
  return '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g fill="'+bg+'" stroke="'+((person==='emil'||person==='ligi')&&scheme==='light'?ink:set.color)+'" stroke-opacity=".8" stroke-width="1">'+frames[set.frame]+'</g><g transform="translate(3 3) scale(.8125)" fill="none" stroke="'+ink+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shape.replaceAll('ACCENT',ink).replaceAll('BACKGROUND',bg)+'</g></svg>';
 }
 return {person,color:set.color,frame:set.frame,names:set.icons.map(x=>x[0]),svg,data:(index,scheme)=>'data:image/svg+xml,'+encodeURIComponent(svg(index,scheme))};
}
if(typeof module!=='undefined')module.exports={codexPortraitSubagentSet};
