// Generated from tokens/tokens.json by build.mjs. Do not edit.
export const palette = {
  "black": "#0A0B0A",
  "night": "#0F3B2B",
  "pitch": "#1F9D63",
  "live": "#22E27A",
  "signal": "#22E27A",
  "chalk": "#F3F1EA",
  "mint": "#DDEFE4",
  "stone": "#8A918D",
  "ink": {
    "0": "#FBFAF6",
    "50": "#F3F1EA",
    "100": "#E8E6DE",
    "200": "#D3D6CF",
    "300": "#AEB5AF",
    "400": "#858F89",
    "500": "#5E6862",
    "600": "#3F4742",
    "700": "#2A302C",
    "800": "#1C211E",
    "850": "#161A17",
    "900": "#111412",
    "950": "#0A0B0A"
  },
  "green": {
    "100": "#DDEFE4",
    "200": "#B5F4CF",
    "300": "#6EEDA6",
    "400": "#22E27A",
    "500": "#1F9D63",
    "600": "#167A4C",
    "700": "#145E3F",
    "800": "#0F3B2B",
    "900": "#0A2A1E"
  },
  "amber": {
    "100": "#FDF0D9",
    "500": "#F5A524",
    "700": "#8A5300"
  },
  "grey": {
    "100": "#ECEDEA",
    "500": "#8A918D",
    "700": "#4A524D"
  },
  "red": {
    "100": "#FBE4E3",
    "400": "#FF6B6B",
    "500": "#E5484D",
    "700": "#B4261F"
  }
} as const;
export const themes = {
  "chalk": {
    "surface": {
      "canvas": "#F3F1EA",
      "base": "#FBFAF6",
      "raised": "#FFFFFF",
      "selected": "rgba(10,11,10,0.08)",
      "sunken": "#E8E6DE",
      "panel": "#DDEFE4",
      "map": "#DDEFE4",
      "inverse": "#0A0B0A",
      "scrim": "rgba(10,11,10,0.48)"
    },
    "text": {
      "primary": "#0A0B0A",
      "secondary": "#3F4742",
      "tertiary": "#5E6862",
      "disabled": "#AEB5AF",
      "inverse": "#F3F1EA",
      "inverseMuted": "#8A918D",
      "onAction": "#F3F1EA",
      "onPanel": "#0A0B0A",
      "onPanelMuted": "#3F4742",
      "link": "#167A4C"
    },
    "line": {
      "chalk": "rgba(10,11,10,0.08)",
      "divider": "rgba(10,11,10,0.06)",
      "default": "rgba(10,11,10,0.12)",
      "strong": "rgba(10,11,10,0.24)",
      "inverse": "rgba(243,241,234,0.16)",
      "focus": "#1F9D63"
    },
    "action": {
      "primary_note": "Owner, 18 Dec 2026: 'use signal as the main green primary color'. Signal #22E27A is the one main button in both themes, black label. Never a large background.",
      "primary": {
        "bg": "#22E27A",
        "fg": "#0A0B0A",
        "accent": "#0A0B0A",
        "pressed": "#1F9D63"
      },
      "go": {
        "bg": "#22E27A",
        "fg": "#0A0B0A",
        "pressed": "#1F9D63"
      },
      "secondary": {
        "bg": "#E8E6DE",
        "fg": "#0A0B0A",
        "pressed": "#D3D6CF"
      },
      "ghost": {
        "bg": "transparent",
        "fg": "#0A0B0A",
        "pressed": "rgba(10,11,10,0.06)"
      },
      "danger": {
        "bg": "#B4261F",
        "fg": "#FFFFFF",
        "pressed": "#93201A"
      }
    },
    "status": {
      "live": {
        "fg": "#167A4C",
        "dot": "#22E27A",
        "on": "#0A0B0A",
        "bg": "#DDEFE4",
        "symbol": "pulse"
      },
      "available": {
        "fg": "#167A4C",
        "dot": "#1F9D63",
        "on": "#0A0B0A",
        "bg": "#DDEFE4",
        "symbol": "ring"
      },
      "booked": {
        "fg": "#167A4C",
        "dot": "#1F9D63",
        "on": "#0A0B0A",
        "bg": "#DDEFE4",
        "symbol": "tick"
      },
      "full": {
        "fg": "#8A5300",
        "dot": "#F5A524",
        "on": "#0A0B0A",
        "bg": "#FDF0D9",
        "symbol": "bars"
      },
      "ask": {
        "fg": "#4A524D",
        "dot": "#8A918D",
        "on": "#0A0B0A",
        "bg": "#ECEDEA",
        "symbol": "question"
      },
      "closed": {
        "fg": "#B4261F",
        "dot": "#E5484D",
        "on": "#0A0B0A",
        "bg": "#FBE4E3",
        "symbol": "bar"
      }
    },
    "feedback": {
      "success": "#167A4C",
      "warning": "#8A5300",
      "error": "#B4261F",
      "info": "#3F4742"
    },
    "merchant": {
      "chrome": "#0F3B2B",
      "chromeText": "#F3F1EA",
      "chromeMuted": "rgba(243,241,234,0.64)",
      "accent": "#22E27A"
    }
  },
  "floodlight": {
    "surface": {
      "canvas": "#0A0B0A",
      "base": "#111412",
      "raised": "#1C211E",
      "selected": "rgba(243,241,234,0.12)",
      "sunken": "#060706",
      "panel": "#0F3B2B",
      "map": "#0F3B2B",
      "inverse": "#F3F1EA",
      "scrim": "rgba(0,0,0,0.64)"
    },
    "text": {
      "primary": "#F3F1EA",
      "secondary": "#8A918D",
      "tertiary": "#858F89",
      "disabled": "#3F4742",
      "inverse": "#0A0B0A",
      "inverseMuted": "#5E6862",
      "onAction": "#0A0B0A",
      "onPanel": "#F3F1EA",
      "onPanelMuted": "rgba(243,241,234,0.72)",
      "link": "#22E27A"
    },
    "line": {
      "chalk": "rgba(243,241,234,0.08)",
      "divider": "rgba(243,241,234,0.06)",
      "default": "rgba(138,145,141,0.28)",
      "strong": "rgba(243,241,234,0.24)",
      "inverse": "#D3D6CF",
      "focus": "#22E27A"
    },
    "action": {
      "primary": {
        "bg": "#22E27A",
        "fg": "#0A0B0A",
        "accent": "#0A0B0A",
        "pressed": "#1F9D63"
      },
      "go": {
        "bg": "#22E27A",
        "fg": "#0A0B0A",
        "pressed": "#1F9D63"
      },
      "secondary": {
        "bg": "#1C211E",
        "fg": "#F3F1EA",
        "pressed": "#2A302C"
      },
      "ghost": {
        "bg": "transparent",
        "fg": "#F3F1EA",
        "pressed": "rgba(243,241,234,0.08)"
      },
      "danger": {
        "bg": "#E5484D",
        "fg": "#0A0B0A",
        "pressed": "#FF6B6B"
      }
    },
    "status": {
      "live": {
        "fg": "#22E27A",
        "dot": "#22E27A",
        "on": "#0A0B0A",
        "bg": "rgba(34,226,122,0.12)",
        "symbol": "pulse"
      },
      "available": {
        "fg": "#1F9D63",
        "dot": "#1F9D63",
        "on": "#0A0B0A",
        "bg": "rgba(31,157,99,0.16)",
        "symbol": "ring"
      },
      "booked": {
        "fg": "#1F9D63",
        "dot": "#1F9D63",
        "on": "#0A0B0A",
        "bg": "rgba(31,157,99,0.16)",
        "symbol": "tick"
      },
      "full": {
        "fg": "#F5A524",
        "dot": "#F5A524",
        "on": "#0A0B0A",
        "bg": "rgba(245,165,36,0.14)",
        "symbol": "bars"
      },
      "ask": {
        "fg": "#8A918D",
        "dot": "#8A918D",
        "on": "#0A0B0A",
        "bg": "rgba(138,145,141,0.16)",
        "symbol": "question"
      },
      "closed": {
        "fg": "#FF6B6B",
        "dot": "#E5484D",
        "on": "#0A0B0A",
        "bg": "rgba(229,72,77,0.14)",
        "symbol": "bar"
      }
    },
    "feedback": {
      "success": "#22E27A",
      "warning": "#F5A524",
      "error": "#FF6B6B",
      "info": "#8A918D"
    },
    "merchant": {
      "chrome": "#0F3B2B",
      "chromeText": "#F3F1EA",
      "chromeMuted": "rgba(243,241,234,0.64)",
      "accent": "#22E27A"
    }
  }
} as const;
export const font = {
  "family": {
    "display": "Sora",
    "text": "Sora",
    "numeric": "Sora"
  },
  "weights": {
    "display": [
      800
    ],
    "text": [
      400,
      600
    ]
  },
  "files_note": "Brand book, second edition (owner, 18 Dec 2026, 21:45), pp 25-28 and 68: Sora is ARENA's one typeface. Display: Sora ExtraBold 800, always in capitals, never under 20 px, never body text. Text: Regular 400 for everything you read; SemiBold 600 for names, labels, buttons and emphasis. No 500. Sentence case everywhere; tabular figures for prices, times and scores. Web: Sora variable via next/font. Native: @expo-google-fonts/sora static files (400, 600, 800). Licence: SIL OFL 1.1, free to ship inside the app. The logo wordmark is Sora ExtraBold drawn as outlines (owner, 18 Dec, 21:25).",
  "scale": {
    "displayXL": {
      "family": "display",
      "size": 56,
      "line": 58,
      "weight": 800,
      "tracking": -0.3,
      "case": "uppercase"
    },
    "displayL": {
      "family": "display",
      "size": 40,
      "line": 43,
      "weight": 800,
      "tracking": -0.2,
      "case": "uppercase"
    },
    "displayM": {
      "family": "display",
      "size": 24,
      "line": 28,
      "weight": 800,
      "tracking": 0,
      "case": "uppercase",
      "note": "Owner, 18 Dec 2026: display only as big as its job. Screen titles, home headlines, tickets and totals use this; 40 and 56 are for posters and specimens."
    },
    "titleL": {
      "family": "text",
      "size": 24,
      "line": 30,
      "weight": 600,
      "tracking": 0
    },
    "titleM": {
      "family": "text",
      "size": 20,
      "line": 26,
      "weight": 600,
      "tracking": 0
    },
    "lede": {
      "family": "text",
      "size": 20,
      "line": 29,
      "weight": 400,
      "tracking": 0
    },
    "body": {
      "family": "text",
      "size": 17,
      "line": 26,
      "weight": 400,
      "tracking": 0
    },
    "bodyStrong": {
      "family": "text",
      "size": 17,
      "line": 26,
      "weight": 600,
      "tracking": 0
    },
    "button": {
      "family": "text",
      "size": 17,
      "line": 24,
      "weight": 600,
      "tracking": 0
    },
    "label": {
      "family": "text",
      "size": 14,
      "line": 20,
      "weight": 600,
      "tracking": 0
    },
    "caption": {
      "family": "text",
      "size": 14,
      "line": 20,
      "weight": 400,
      "tracking": 0
    },
    "scoreXL": {
      "family": "numeric",
      "size": 56,
      "line": 56,
      "weight": 800,
      "tracking": -0.3,
      "numeric": "tabular"
    },
    "scoreL": {
      "family": "numeric",
      "size": 40,
      "line": 40,
      "weight": 800,
      "tracking": -0.2,
      "numeric": "tabular"
    },
    "scoreM": {
      "family": "numeric",
      "size": 24,
      "line": 26,
      "weight": 800,
      "tracking": 0,
      "numeric": "tabular"
    }
  },
  "scale_note": "Six sizes from the brand book (56, 40, 24, 20, 17, 14), nothing in between. Scores, prices, distances and times may be set in display at 24, 40 or 56. Admin data tables on web may use 14/20 for cells.",
  "rules": {
    "headlineMaxWords": 6,
    "noFullStopOnOneLine": true,
    "measure": [
      45,
      75
    ]
  }
} as const;
export const space = {
  "0": 0,
  "1": 4,
  "2": 8,
  "3": 12,
  "4": 16,
  "5": 20,
  "6": 24,
  "8": 32,
  "10": 40,
  "12": 48,
  "16": 64,
  "20": 80,
  "0.5": 2,
  "1.5": 6
} as const;
export const radius = {
  "note": "Brand book p 35: 8 thumbnails, 16 cards, 24 panels and sheets, 36 posters and heroes. 12 for inputs and square chips. Buttons and chips are pills, the stadium shape of the pin head.",
  "xs": 8,
  "sm": 12,
  "md": 16,
  "lg": 24,
  "xl": 36,
  "pill": 999
} as const;
export const border = {
  "hairline": 1,
  "strong": 1.5,
  "focus": 2
} as const;
export const layout = {
  "screenGutter": 24,
  "cardPadding": 24,
  "sectionGap": 48,
  "tapTargetMin": 44,
  "bottomActionBarHeight": 88,
  "tabBarHeight": 64,
  "webMaxContent": 1200,
  "webSidebar": 248,
  "adminRail": 216,
  "note": "Spacing (owner, 18 Dec 2026, 21:34): 'make the spaceing lot more open and have a breathing space, not too much but mature spacing'. Stack roles: a pair (title and its meta) 6, items in a group 12, groups 24, blocks 32, sections 48. Space between groups is always more than space within them.",
  "stackPair": 6,
  "stackItem": 12,
  "stackGroup": 24,
  "stackBlock": 32,
  "stackSection": 48,
  "rowMinHeight": 64,
  "rowPaddingY": 16
} as const;
export const motion = {
  "note": "Brand book p 53: one easing, three durations, and the live dot is the only ambient motion. Surfaces the finger moves (sheets, the tab lens, slot drag) follow the finger and settle on the same easing. No spring, no bounce, no overshoot. Only opacity and position move, by a few pixels; never the pin's shape, colour or angle.",
  "duration": {
    "feedback": 150,
    "change": 250,
    "enter": 400,
    "pulse": 800,
    "pulseEvery": 2000,
    "reveal": 1000
  },
  "easing": {
    "brand": [
      0.22,
      1,
      0.36,
      1
    ],
    "linear": [
      0,
      0,
      1,
      1
    ]
  },
  "pulse": {
    "scaleTo": 1.3,
    "ringScaleTo": 1.8,
    "ringOpacityFrom": 0.6
  },
  "reveal": {
    "note": "Brand book ed. 2 p 59: the pin fades up (0 ms) and is set (250), the wordmark slides in (500) and is set (750), then the dot lights (1000). With reduced motion the logo appears whole and the dot is lit and still.",
    "pinIn": [
      0,
      250
    ],
    "wordmarkIn": [
      500,
      750
    ],
    "dotOn": [
      1000,
      1000
    ]
  },
  "stagger": {
    "list": 30,
    "maxItems": 6
  },
  "pressScale": 0.97,
  "sponsored": {
    "note": "Team meeting, 20 Dec 2026: paid listings move, unpaid listings stay still. One loop in ms that starts and ends on its poster frame: hold, the court lines and the offer clear, the photo pushes in, the lines draw on, the offer rises in, the photo settles back. It plays up to `loops` times each time it comes into view, then rests on the poster. Opacity and transform only, every part on the brand easing (the clock under it is linear). Still with reduce motion, on a save-data connection and on weak phones. docs/screens/sponsored.md.",
    "loop": 7000,
    "loops": 3,
    "pushTo": 1.05,
    "clear": [
      1000,
      1250
    ],
    "push": [
      1250,
      5250
    ],
    "lines": [
      1500,
      2500
    ],
    "offer": [
      2500,
      2900
    ],
    "settle": [
      5250,
      7000
    ]
  },
  "board": {
    "note": "Owner, 23 Dec 2026: the Sponsored section on Home is a pitch-side board. Paid arenas take turns in one full-width card slot, the way stadium perimeter boards turn. `dwell` is how long one card is held, in ms; a hairline under the section title fills over it to show the time to the next. The roll to the next card is the 400 ms `enter` duration on the brand easing (translateY plus opacity, in a clipped window; the clock under it is linear). It runs once through the arenas and rests (WCAG 2.2.2), pauses while touched, off screen and in the background, and never starts under reduce motion. A swipe moves it by hand on the critically damped drag spring. docs/screens/sponsored.md §10.",
    "dwell": 4000
  },
  "reducedMotion_note": "The dot stays lit and still; cuts replace slides; 150 ms opacity fades are allowed."
} as const;
export const glass = {
  "note": "Functional glass for floating chrome only. See docs/04 section 9. Never animate blur; fall back to 'frostedSolid' on Android by default, on Reduce Transparency, and when the frame budget is missed.",
  "blur": 24,
  "saturationWeb": 1.3,
  "maxLiveBlurSurfaces": 3,
  "floodlight": {
    "tint": "rgba(17,20,18,0.58)",
    "highlight": "rgba(243,241,234,0.14)",
    "border": "rgba(243,241,234,0.08)",
    "frostedSolid": "rgba(17,20,18,0.88)",
    "reduceTransparency": "rgba(17,20,18,0.96)",
    "iosBlurTint": "dark",
    "iosBlurIntensity": 40
  },
  "chalk": {
    "tint": "rgba(251,250,246,0.68)",
    "highlight": "rgba(255,255,255,0.70)",
    "border": "rgba(10,11,10,0.08)",
    "frostedSolid": "rgba(251,250,246,0.92)",
    "reduceTransparency": "rgba(251,250,246,0.97)",
    "iosBlurTint": "light",
    "iosBlurIntensity": 40
  },
  "radius": {
    "bar": "pill",
    "control": "pill",
    "card": 24,
    "toast": 16,
    "sheetHeader": 24
  },
  "tabBar": {
    "inset": 12,
    "height": 64,
    "lens": "solid chalk (dark theme) / ink (light theme) pill behind the active icon; slides on easing.brand in duration.change"
  },
  "scrollIn": {
    "distance": 24
  }
} as const;
export const elevation = {
  "chalk": {
    "0": "none",
    "1": "0 1px 2px rgba(10,11,10,0.06), 0 1px 1px rgba(10,11,10,0.04)",
    "2": "0 4px 12px rgba(10,11,10,0.08), 0 1px 2px rgba(10,11,10,0.06)",
    "3": "0 12px 32px rgba(10,11,10,0.14)"
  },
  "floodlight": {
    "0": "none",
    "1": "none",
    "2": "none",
    "3": "0 12px 32px rgba(0,0,0,0.5)",
    "note": "No shadows in dark. Elevation = surface step (base to raised, or onto a Night panel) + 1px line.default top edge."
  }
} as const;
export const icon = {
  "note": "Brand book p 28: 24-unit grid, draw inside 2 to 22, stroke 1.75 at 24 px with round caps and joins, radius 2 on rectangles, dots r 1.25 or larger. Sports are courts seen from above. One colour from the text beside it; status icons keep their own colours. Bigger than 32, set the icon in a tile.",
  "grid": 24,
  "liveArea": [
    2,
    22
  ],
  "size": {
    "sm": 16,
    "md": 20,
    "lg": 24,
    "xl": 32
  },
  "stroke": 1.75,
  "cornerRadius": 2,
  "dotMinRadius": 1.25,
  "strokeCap": "round",
  "strokeJoin": "round"
} as const;
export const image = {
  "aspect": {
    "card": "16:10",
    "hero": "4:3",
    "feed": "4:5",
    "avatar": "1:1"
  },
  "radius": {
    "poster": 36,
    "panel": 24,
    "card": 16,
    "thumb": 8
  },
  "containers_note": "Brand book p 35. Rounded rectangle is the default. Pin: the pin's own outline with its dot, once per layout, large, the face inside the head. Arch: the pin head as a window, for places. Circle: people and avatars, the dot on the rim if live. Whole, large and upright; never a sliver or cut by the page edge.",
  "scrim": {
    "note": "Brand book p 11: Black from 0% to 72% over the lower 55% of the picture, flat for the last 15%. Only under text or the logo.",
    "color": "#0A0B0A",
    "from": 0,
    "to": 0.72,
    "coverage": 0.55,
    "flatTail": 0.15
  },
  "photography_note": "Real Lagos players on real courts, at night, under warm floodlight. Warm true skin, never a green tint, never a duotone, never cold and grey. Files at least twice the shown size.",
  "placeholder": "thumbhash"
} as const;
export const brand = {
  "note": "The Live Pin, brand book pp 5-13 and 24-26. Geometry is in 48-grid units; the drawings live in packages/brand. Never rebuild the pin from these numbers once 07_Final_Assets/logos arrives.",
  "mark": {
    "grid": 48,
    "box": [
      38.75,
      45.25
    ],
    "head": [
      36,
      27
    ],
    "headRadius": 13.5,
    "headTop": 4,
    "tip": [
      24,
      46.5
    ],
    "pitchCut": [
      24,
      14
    ],
    "pitchCutRadius": 7,
    "centreBar": [
      15,
      5
    ],
    "centreBarRadius": 2.5,
    "dot": [
      40.5,
      5.5
    ],
    "dotRadius": 4.25,
    "dotRing": 2.25
  },
  "minPx": {
    "mark": 16,
    "lockup": 96,
    "stacked": 64,
    "wordmark": 64
  },
  "clearSpace": {
    "mark": 0.29,
    "lockup": 0.5
  },
  "lockup": {
    "markHeightC": 1.75,
    "dotToWordC": 0.57,
    "tipBelowBaselineC": 0.37,
    "pitchCentreC": 0.75,
    "stackedMarkC": 2.2,
    "stackedGapC": 1,
    "wordmarkWidthC": 6.89,
    "trackingEm": 0.03
  },
  "appIcon": {
    "ground": "#0F3B2B",
    "square": 76,
    "pinHeight": 0.595
  },
  "mapPin": {
    "px": [
      32,
      48
    ],
    "courtWindow": [
      22,
      13
    ],
    "lineUnits": 1.6
  }
} as const;
export const z = {
  "base": 0,
  "sticky": 10,
  "tabbar": 20,
  "sheet": 30,
  "toast": 40,
  "modal": 50
} as const;
/** Medal art only: the colours of the rendered 3D awards. Never for UI. */
export const medal = {
  "note": "Medal art only: the colours of the rendered 3D awards (packages/brand/scripts/medals). Never for UI. Owner, 22 Dec 2026, about 14:58: 'all the badges should be in our brand colors, each categroy per shape and brand color'. Each category has one face colour from the palette and one shape; the icon is Chalk or Black, whichever reads on the face; the tier shows only in the band round the face, a lighter step of the same colour family for a higher tier (night, then chalk, then signal). Black is the ground, never a face. Locked is one dim unpainted cast in Stone grey.",
  "family": {
    "games": {
      "face": "#1F9D63",
      "icon": "#F3F1EA",
      "band": {
        "night": "#0F3B2B",
        "chalk": "#167A4C",
        "signal": "#22E27A"
      },
      "note": "Hexagon."
    },
    "habits": {
      "face": "#DDEFE4",
      "icon": "#0A0B0A",
      "band": {
        "night": "#1F9D63",
        "chalk": "#22E27A",
        "signal": "#6EEDA6"
      },
      "note": "Capsule."
    },
    "explore": {
      "face": "#F3F1EA",
      "icon": "#0A0B0A",
      "band": {
        "night": "#858F89",
        "chalk": "#AEB5AF",
        "signal": "#D3D6CF"
      },
      "note": "The Live Pin's outline."
    },
    "squad": {
      "face": "#0F3B2B",
      "icon": "#F3F1EA",
      "band": {
        "night": "#145E3F",
        "chalk": "#167A4C",
        "signal": "#1F9D63"
      },
      "note": "Shield."
    },
    "tournaments": {
      "face": "#22E27A",
      "icon": "#0A0B0A",
      "band": {
        "night": "#167A4C",
        "chalk": "#1F9D63",
        "signal": "#6EEDA6"
      },
      "note": "Disc."
    },
    "accolades": {
      "face": "#8A918D",
      "icon": "#F3F1EA",
      "band": {
        "night": "#3F4742",
        "chalk": "#5E6862",
        "signal": "#AEB5AF"
      },
      "note": "Rounded square. Accolades are counted, not tiered: they take the signal step."
    }
  },
  "accent": "#22E27A",
  "cast": {
    "locked": "#8A918D",
    "note": "Locked: the same object, unpainted and dim, in Stone grey. The accent is the Live Pin's dot on the explore award, always lit."
  }
} as const;
