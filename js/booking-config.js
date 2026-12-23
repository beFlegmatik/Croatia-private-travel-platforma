// Vehicle indices follow fleet order. Times are local to the pick-up location.
const bookingPreview = new URLSearchParams(location.search).get('demo') === '1';
const bookingConfig = {
  additionalServicePercent:5,
  turnaroundMinutes:60,
  // Both first and return transfers use the exact pickup, or end + turnaround if omitted.
  // 'all' covers every enabled, priced route back. Use a route ID to limit a particular vehicle.
  arrivals:bookingPreview ? [
    {date:'2027-06-15',from:'Split',to:'Dubrovnik',end:'12:00',vehicle:0,route:'all',percent:25},
    {date:'2027-06-18',from:'Dubrovnik',to:'Split',end:'12:00',vehicle:0,route:'all',percent:25},
    {date:'2026-12-21',from:'Split',to:'Dubrovnik',end:'12:00',pickup:'13:00',vehicle:0,route:'all',percent:25},
    {date:'2026-12-21',from:'Split',to:'Dubrovnik',end:'12:00',pickup:'13:00',vehicle:2,route:'all',percent:25}
  ] : [],
  // Omit an endpoint pair to use all available routes in catalogue order.
  routes:{
    'Dubrovnik|Split':['direct','ston','mostar','custom']
  },
  homeTransfers:[
    'dubrovnik-to-split','split-to-dubrovnik-via-ston','split-to-zagreb-via-plitvice',
    'split-to-dubrovnik-via-mostar','split-to-zadar-via-krka','split-to-rovinj-via-plitvice',
    'split-to-ljubljana-via-plitvice','dubrovnik-to-kotor'
  ],
  homeDayTrips:['krka','plitvice-day','mostar','klis','trogir-day','dubrovnik-day'],
  suggestions:{
    Split:['krka','plitvice-day','hvar','airport','transfer','return'],
    Dubrovnik:['elaphiti','airport','transfer','return'],
    default:['airport','transfer','return']
  },
  airports:{
    Split:'Split Airport', Trogir:'Split Airport', 'Šibenik':'Split Airport',
    Dubrovnik:'Dubrovnik Airport', Zadar:'Zadar Airport', Zagreb:'Zagreb Airport',
    Rovinj:'Pula Airport', Ljubljana:'Ljubljana Airport', Trieste:'Trieste Airport',
    Venice:'Venice Airport', Kotor:'Tivat Airport', Tivat:'Tivat Airport'
  }
};
