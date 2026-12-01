// Populate only with approved regional prices. No sample commercial values ship.
// Keys: CAD, USD, GBP, EUR, AUD, NZD.
// Each list: { currency, version, base, seat, module, hardware: [n,n,n,n],
// setup, annualDiscount: 0..1 }. Values are in the currency's major unit.
export const approvedPriceLists = {};
