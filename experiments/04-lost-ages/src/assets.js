// The standalone build supplies a table of embedded resources.
export const asset = name => globalThis.dimensionAssets?.[name] ?? import.meta.env.BASE_URL + name
