// Frontend sample data. Replace these values with the dashboard response when connected.
// Vehicle indices follow fleet order. Times are local to the pick-up location.
const bookingConfig = {
  additionalServicePercent:5,
  turnaroundMinutes:60,
  arrivals:[
    {date:'2027-06-15',from:'Split',to:'Dubrovnik',end:'12:00',vehicle:0,route:'direct',percent:25},
    {date:'2027-06-18',from:'Dubrovnik',to:'Split',end:'12:00',vehicle:0,route:'direct',percent:25}
  ],
  // Omit an endpoint pair to use all available routes in catalogue order.
  routes:{
    'Dubrovnik|Split':['direct','ston','mostar','custom']
  },
  suggestions:{
    Split:['return','krka','plitvice-day','hvar','airport','transfer'],
    Dubrovnik:['return','elaphiti','airport','transfer'],
    default:['return','airport','transfer']
  },
  airports:{
    Split:'Split Airport', Trogir:'Split Airport', 'Šibenik':'Split Airport',
    Dubrovnik:'Dubrovnik Airport', Zadar:'Zadar Airport', Zagreb:'Zagreb Airport',
    Rovinj:'Pula Airport', Ljubljana:'Ljubljana Airport', Trieste:'Trieste Airport',
    Venice:'Venice Airport', Kotor:'Tivat Airport', Tivat:'Tivat Airport'
  }
};
