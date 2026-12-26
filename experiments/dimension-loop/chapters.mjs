// Stable query and handoff IDs. Keep the original Porsche and Obsidian slots.
export const labels=[
  "Porsche 911 Turbo S",
  "Obsidian GT",
  "Koenigsegg Carbon",
  "1969 Ford Mustang Mach 1",
  "Pagani Zonda R",
  "Toyota GR Supra Widebody",
  "Lamborghini Aventador Roadster",
  "Mercedes-AMG GT3",
  "All-Terrain Hybrid Concept",
  "Ferrari Daytona SP3"
]
export const validCar=n=>Number.isInteger(n)&&n>=0&&n<labels.length

export const chapters=[
  ['valdora','01-alpine-pass','Valdora'],
  ['celestial','02-celestial-divide','Celestial Divide','crossing'],
  ['glitched','03-glitched-reality','Glitched Reality','crossing'],
  ['paper','04-unfinished-world','Unfinished World','rift'],
  ['ages','04-lost-ages','Lost Ages','paper'],
  ['wilds','wilds-journey','Living Wilds','mouth']
]
