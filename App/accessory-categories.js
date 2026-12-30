const accessoryCategories = [
  {name:'Mobile Accessories',subcategories:[
    {name:'Mobile Back Covers',types:['Silicone','Transparent','Hard','Leather','Designer','Magnetic']},
    {name:'Screen Guards',types:['Tempered Glass','Privacy Glass','Matte Glass','UV Glass','Ceramic']},
    {name:'Camera Lens Protectors',types:['Camera Glass','Camera Ring','Full Camera Protector']},
    {name:'Mobile Chargers',types:['Fast Charger','Type-C Charger','PD Charger','GaN Charger']},
    {name:'Charging Cables',types:['Type-C','Micro USB','Lightning','Type-C to Type-C']},
    {name:'Power Banks',types:['5,000mAh','10,000mAh','20,000mAh','30,000mAh']},
    {name:'Wireless Chargers',types:['Wireless Charging Pad','Magnetic Charger','Charging Stand']},
    {name:'Car Chargers',types:['USB Car Charger','Type-C Car Charger','Fast Car Charger']},
    {name:'OTG Adapters',types:['Type-C OTG','Micro USB OTG','USB OTG']},
    {name:'Mobile Holders',types:['Bike Holder','Car Holder','Desk Stand','Tripod Holder']},
    {name:'Mobile Skins',types:['Matte','Glossy','Carbon Fibre','Designer']},
    {name:'Mobile Pouches',types:['Waterproof','Leather','Waist Pouch']},
    {name:'Mobile Cleaning Kits',types:['Cleaning Spray','Microfiber Cloth','Cleaning Brush']},
    {name:'SIM Accessories',types:['SIM Adapter','SIM Ejector','SIM Storage Case']}
  ]},
  {name:'Headphones & Audio Accessories',subcategories:[
    {name:'Wired Earphones',types:['3.5mm','Type-C','Lightning']},
    {name:'Bluetooth Earphones',types:['Neckband','Wireless Earphones']},
    {name:'TWS Earbuds',types:['Budget TWS','Gaming TWS','ANC Earbuds']},
    {name:'Headphones',types:['Wired','Wireless','Over-Ear','On-Ear']},
    {name:'Gaming Headsets',types:['Wired Gaming','Wireless Gaming']},
    {name:'Bluetooth Speakers',types:['Mini','Portable','Party Speakers']},
    {name:'Soundbars',types:['Bluetooth Soundbar','Mini Soundbar']},
    {name:'AUX Cables',types:['3.5mm AUX','Audio Extension']},
    {name:'Audio Adapters',types:['Type-C to 3.5mm','Bluetooth Receiver']},
    {name:'Microphones',types:['Collar Mic','Wireless Mic','USB Mic']}
  ]},
  {name:'Smart Gadgets & Wearables',subcategories:[
    {name:'Smartwatches',types:['Bluetooth Calling','Fitness','AMOLED']},
    {name:'Fitness Bands',types:['Step Tracker','Health Band']},
    {name:'Smart Rings',types:['Fitness Ring','Health Tracking Ring']},
    {name:'Smartwatch Straps',types:['Silicone','Leather','Metal']},
    {name:'Smartwatch Chargers',types:['Magnetic Charger','Charging Dock']},
    {name:'Smart Glasses',types:['Bluetooth Audio Glasses','Smart Glasses']},
    {name:'Bluetooth Trackers',types:['Key Finder','Item Tracker']},
    {name:'Digital Accessories',types:['Digital Clock','Mini Gadgets']}
  ]},
  {name:'Storage & Connectivity',subcategories:[
    {name:'Memory Cards',types:['32GB','64GB','128GB','256GB','512GB']},
    {name:'Pen Drives',types:['USB 2.0','USB 3.0','Type-C']},
    {name:'Card Readers',types:['SD Reader','MicroSD Reader']},
    {name:'USB Hubs',types:['Type-C Hub','Multiport Hub']},
    {name:'Wi-Fi Devices',types:['Wi-Fi Dongle','Portable Hotspot']},
    {name:'Bluetooth Adapters',types:['Bluetooth Dongle','Audio Transmitter']},
    {name:'Data Transfer Devices',types:['OTG Pen Drive','Transfer Adapter']}
  ]},
  {name:'Photography & Content Creation',subcategories:[
    {name:'Selfie Sticks',types:['Wired','Bluetooth','Tripod Selfie Stick']},
    {name:'Tripods',types:['Mini Tripod','Flexible Tripod','Professional Tripod']},
    {name:'Ring Lights',types:['Mini','10-inch','12-inch','18-inch']},
    {name:'Mobile Gimbals',types:['Smartphone Stabilizer']},
    {name:'LED Lights',types:['Selfie Light','Video Light']},
    {name:'Camera Accessories',types:['Clip-on Lens','Camera Grip']},
    {name:'Vlogging Kits',types:['Mic + Light + Tripod Combo']}
  ]},
  {name:'Gaming Accessories',subcategories:[
    {name:'Gaming Controllers',types:['Bluetooth Controller','Mobile Gamepad']},
    {name:'Gaming Triggers',types:['PUBG/BGMI Triggers']},
    {name:'Mobile Cooling Fans',types:['Magnetic Cooler','Clip-on Cooler']},
    {name:'Gaming Finger Sleeves',types:['Anti-Sweat Finger Sleeves']},
    {name:'Gaming Earphones',types:['Low-Latency Earphones']},
    {name:'Gaming Accessories',types:['Joystick','Controller Grip']}
  ]},
  {name:'Automobile Mobile Accessories',subcategories:[
    {name:'Car Mobile Holders',types:['Dashboard','Vent','Magnetic']},
    {name:'Bike Mobile Holders',types:['Handlebar','Waterproof']},
    {name:'Car Charging Accessories',types:['Dual USB','PD Fast Charger']},
    {name:'Bluetooth FM Transmitters',types:['Car FM Bluetooth Adapter']},
    {name:'Car Audio Accessories',types:['AUX','Bluetooth Receiver']}
  ]},
  {name:'Mobile Repair & Spare Parts',subcategories:[
    {name:'Mobile Displays',types:['LCD','OLED','AMOLED']},
    {name:'Mobile Batteries',types:['Replacement Batteries']},
    {name:'Charging Ports',types:['Type-C Port','Micro USB Port']},
    {name:'Mobile Speakers',types:['Earpiece','Loudspeaker']},
    {name:'Mobile Microphones',types:['Replacement Microphones']},
    {name:'Camera Modules',types:['Front Camera','Rear Camera']},
    {name:'Mobile Back Panels',types:['Replacement Back Glass','Back Panel']},
    {name:'Mobile Buttons',types:['Power Button','Volume Button']},
    {name:'Flex Cables',types:['Display Flex','Charging Flex']},
    {name:'Repair Tools',types:['Screwdriver','Opening Tool','Tweezers']},
    {name:'Repair Consumables',types:['Adhesive','Cleaning Liquid','Soldering Materials']}
  ]},
  {name:'Other Electronics',subcategories:[
    {name:'Smart TVs Accessories',types:['TV Remote','Streaming Stick']},
    {name:'Streaming Devices',types:['Android TV Box','Streaming Dongle']},
    {name:'Computer Accessories',types:['Mouse','Keyboard','USB Hub']},
    {name:'Laptop Chargers',types:['USB-C PD','Laptop Adapter']},
    {name:'Rechargeable Lights',types:['Emergency Light','LED Torch']},
    {name:'Batteries',types:['AA','AAA','Coin Cell']},
    {name:'Extension Boards',types:['Power Strip','USB Extension Board']}
  ]}
];