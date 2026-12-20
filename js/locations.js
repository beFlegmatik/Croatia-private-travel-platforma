// A JSON array in a classic script so the same catalogue works over file://.
// Points are approximate [longitude, latitude] for the regional previews.
const transferLocations = [
  {"name":"Split", "type":"city", "detail":"Croatia", "point":[16.44,43.51]},
  {"name":"Split Airport", "type":"airport", "code":"SPU", "detail":"Kaštela, Croatia", "point":[16.30,43.54]},
  {"name":"Split Ferry Port", "type":"port", "detail":"Split, Croatia", "point":[16.44,43.50]},
  {"name":"Dubrovnik", "type":"city", "detail":"Croatia", "point":[18.11,42.65]},
  {"name":"Dubrovnik Airport", "type":"airport", "code":"DBV", "detail":"Čilipi, Croatia", "point":[18.27,42.56]},
  {"name":"Gruž Port", "type":"port", "detail":"Dubrovnik, Croatia", "point":[18.08,42.66]},
  {"name":"Zagreb", "type":"city", "detail":"Croatia", "point":[15.98,45.81]},
  {"name":"Zagreb Airport", "type":"airport", "code":"ZAG", "detail":"Velika Gorica, Croatia", "point":[16.07,45.74]},
  {"name":"Zadar", "type":"city", "detail":"Croatia", "point":[15.23,44.12]},
  {"name":"Zadar Airport", "type":"airport", "code":"ZAD", "detail":"Zemunik Donji, Croatia", "point":[15.35,44.11]},
  {"name":"Gaženica Ferry Port", "type":"port", "detail":"Zadar, Croatia", "point":[15.26,44.09]},
  {"name":"Šibenik", "type":"city", "detail":"Croatia", "point":[15.90,43.74]},
  {"name":"Trogir", "type":"city", "detail":"Croatia", "point":[16.25,43.52]},
  {"name":"Plitvice Lakes", "type":"city", "detail":"National park, Croatia", "point":[15.61,44.88]},
  {"name":"Hvar", "type":"city", "detail":"Croatia", "point":[16.44,43.17]},
  {"name":"Stari Grad Ferry Port", "type":"port", "detail":"Hvar, Croatia", "point":[16.58,43.18]},
  {"name":"Supetar Ferry Port", "type":"port", "detail":"Brač, Croatia", "point":[16.55,43.38]},
  {"name":"Korčula", "type":"city", "detail":"Croatia", "point":[17.14,42.96]},
  {"name":"Rovinj", "type":"city", "detail":"Croatia", "point":[13.64,45.08]},
  {"name":"Pula", "type":"city", "detail":"Croatia", "point":[13.85,44.87]},
  {"name":"Pula Airport", "type":"airport", "code":"PUY", "detail":"Pula, Croatia", "point":[13.92,44.89]},
  {"name":"Poreč", "type":"city", "detail":"Croatia", "point":[13.59,45.23]},
  {"name":"Opatija", "type":"city", "detail":"Croatia", "point":[14.31,45.34]},
  {"name":"Rijeka", "type":"city", "detail":"Croatia", "point":[14.44,45.33]},
  {"name":"Rijeka Airport", "type":"airport", "code":"RJK", "detail":"Krk, Croatia", "point":[14.57,45.22]},
  {"name":"Makarska", "type":"city", "detail":"Croatia", "point":[17.02,43.30]},
  {"name":"Ston", "type":"city", "detail":"Croatia", "point":[17.70,42.84]},
  {"name":"Skradin", "type":"city", "detail":"Croatia", "point":[15.92,43.82]},
  {"name":"Cavtat", "type":"city", "detail":"Croatia", "point":[18.22,42.58]},
  {"name":"Orebić", "type":"city", "detail":"Croatia", "point":[17.18,42.98]},
  {"name":"Orašac", "type":"city", "detail":"Croatia", "point":[18.01,42.70]},
  {"name":"Omiš", "type":"city", "detail":"Croatia", "point":[16.69,43.44]},
  {"name":"Mostar", "type":"city", "detail":"Bosnia and Herzegovina", "point":[17.81,43.34]},
  {"name":"Sarajevo", "type":"city", "detail":"Bosnia and Herzegovina", "point":[18.41,43.86]},
  {"name":"Međugorje", "type":"city", "detail":"Bosnia and Herzegovina", "point":[17.68,43.19]},
  {"name":"Ljubljana", "type":"city", "detail":"Slovenia", "point":[14.51,46.06]},
  {"name":"Ljubljana Airport", "type":"airport", "code":"LJU", "detail":"Brnik, Slovenia", "point":[14.46,46.22]},
  {"name":"Bled", "type":"city", "detail":"Slovenia", "point":[14.10,46.37]},
  {"name":"Trieste", "type":"city", "detail":"Italy", "point":[13.77,45.65]},
  {"name":"Trieste Airport", "type":"airport", "code":"TRS", "detail":"Ronchi dei Legionari, Italy", "point":[13.47,45.83]},
  {"name":"Venice", "type":"city", "detail":"Italy", "point":[12.33,45.44]},
  {"name":"Venice Airport", "type":"airport", "code":"VCE", "detail":"Marco Polo, Italy", "point":[12.35,45.51]},
  {"name":"Portorož Airport", "type":"airport", "code":"POW", "detail":"Sečovlje, Slovenia", "point":[13.61,45.47]},
  {"name":"Klagenfurt Airport", "type":"airport", "code":"KLU", "detail":"Klagenfurt, Austria", "point":[14.34,46.64]},
  {"name":"Budapest", "type":"city", "detail":"Hungary", "point":[19.04,47.50]},
  {"name":"Tivat", "type":"city", "detail":"Montenegro", "point":[18.70,42.43]},
  {"name":"Kotor", "type":"city", "detail":"Montenegro", "point":[18.77,42.42]}
];

function findTransferLocation(text) {
  const key = normalizePlace(text);
  return transferLocations.find(place => normalizePlace(place.name) === key ||
    (place.code && (place.code.toLowerCase() === key || normalizePlace(place.name + ' (' + place.code + ')') === key)));
}
