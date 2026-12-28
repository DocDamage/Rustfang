// Sheet order is significant. Each role shares an existing movement and prop
// repertoire. The clock and pace of each routine are set separately in folk.js.
export const EXPANSION = [
  ['Hospital Patient', 'Retired Neighbor'], // RF171
  ['Surgeon', 'Hospital Doctor'], // RF172
  ['Hospital Orderly', 'ER Nurse'], // RF173
  ['Hospital Receptionist', 'City Clerk'], // RF174
  ['Hospital Visitor', 'Park Stroll'], // RF175
  ['Anesthesiologist', 'Hospital Doctor'], // RF176
  ['Physical Therapist', 'Recreation Coach'], // RF177
  ['High School Student', 'College Student'], // RF178
  ['University Professor', 'School Teacher'], // RF179
  ['School Principal', 'School Teacher'], // RF180
  ['School Nurse', 'ER Nurse'], // RF181
  ['Cafeteria Worker', 'Grocery Clerk'], // RF182
  ['Campus Security Officer', 'Private Security'], // RF183
  ['Waterpark Swimmer', 'Beach Regular'], // RF184
  ['Slide Attendant', 'Lifeguard'], // RF185
  ['Pool Technician', 'Water Mains'], // RF186
  ['Concession Worker', 'Street Vendor'], // RF187
  ['Resort Guest', 'Yacht Guest'], // RF188
  ['Slot Player', 'Chess Regular'], // RF189
  ['Poker Player', 'Chess Regular'], // RF190
  ['High Roller', 'Yacht Guest'], // RF191
  ['Pit Boss', 'Private Security'], // RF192
  ['Casino Cashier', 'City Clerk'], // RF193
  ['Valet', 'Hotel Door Attendant'], // RF194
  ['Casino Host', 'Concierge'], // RF195
  ['Ticket Inspector', 'Station Agent'], // RF196
  ['Train Engineer', 'Subway Conductor'], // RF197
  ['Luggage Porter', 'Baggage Handler'], // RF198
  ['Transit Police Officer', 'Patrol Officer'], // RF199
  ['Rail Traveler', 'Bus Stop'], // RF200
  ['Restaurant Server', 'Cocktail Server'], // RF201
  ['Dishwasher', 'Custodian'], // RF202
  ['Line Cook', 'Fine Dining Chef'], // RF203
  ['Restaurant Host', 'Concierge'], // RF204
  ['Fast Food Worker', 'Barista'], // RF205
  ['Restaurant Manager', 'Public Health Inspector'], // RF206
  ['Retail Associate', 'Grocery Clerk'], // RF207
  ['Retail Cashier', 'Grocery Clerk'], // RF208
  ['Stockroom Worker', 'Dockworker'], // RF209
  ['Mall Security Guard', 'Private Security'], // RF210
  ['Fitting Room Attendant', 'Fashion Designer'], // RF211
  ['Unhoused Resident', 'Pair 01'], // RF212
  ['Shelter Volunteer', 'Social Worker'], // RF213
  ['Wheelchair User', 'Park Stroll'], // RF214
  ['Mobility Scooter User', 'Park Stroll'], // RF215
  ['Crutch User', 'Park Stroll'], // RF216
  ['Walker User', 'Park Stroll'], // RF217
  ['White Cane User', 'Park Stroll'], // RF218
  ['Expectant Parent', 'Local Parent'], // RF219
  ['Business Executive', 'Office Commuter'], // RF220
  ['Bank Employee', 'City Clerk'], // RF221
  ['Factory Operator', 'Fleet Mechanic'], // RF222
  ['Warehouse Picker', 'Dockworker'], // RF223
  ['Plumber', 'Water Mains'], // RF224
  ['Electrician', 'Power Lineworker'], // RF225
  ['HVAC Technician', 'Fleet Mechanic'], // RF226
  ['Mover', 'Dockworker'], // RF227
  ['Furniture Delivery Worker', 'Dockworker'], // RF228
  ['Refuse Truck Driver', 'Sanitation'], // RF229
  ['Recycling Sorter', 'Sanitation'], // RF230
  ['Rideshare Driver', 'Cab Driver'], // RF231
  ['Food Truck Operator', 'Street Vendor'], // RF232
  ['Convenience Store Clerk', 'Grocery Clerk'], // RF233
  ['Fuel Station Attendant', 'Fleet Mechanic'], // RF234
  ['Laundromat Attendant', 'Laundry Day'], // RF235
  ['Barber', 'Hair Stylist'], // RF236
  ['Nail Technician', 'Hair Stylist'], // RF237
  ['Clergy Member', 'Sunday Best'], // RF238
  ['Convent or Abbey Resident', 'Sunday Best'], // RF239
  ['Congregant', 'Sunday Best'], // RF240
  ['Wedding Party Member', 'Date Night'], // RF241
  ['Funeral Mourner', 'Funeral Director'], // RF242
  ['City Cyclist', 'BMX Rider'], // RF243
  ['Electric Scooter Rider', 'Skater'], // RF244
  ['Street Performer', 'Street Magician'], // RF245
  ['Busker', 'Rock Guitarist'], // RF246
  ['Independent Journalist', 'News Reporter'], // RF247
  ['Camera Operator', 'Photographer'], // RF248
  ['Social Media Influencer', 'Tourist'], // RF249
  ['Livestreamer', 'News Reporter'], // RF250
  ['Sports Referee', 'Recreation Coach'], // RF251
  ['Football Player', 'Gym Regular'], // RF252
  ['Baseball Player', 'Recreation Coach'], // RF253
  ['Soccer Player', 'Recreation Coach'], // RF254
  ['Hockey Player', 'Gym Regular'], // RF255
  ['Cheerleader', 'Stage Dancer'], // RF256
  ['Athletic Trainer', 'Recreation Coach'], // RF257
  ['Ticket Attendant', 'Station Agent'], // RF258
  ['Roadie', 'Dockworker'], // RF259
  ['Sound Engineer', 'Club DJ'], // RF260
  ['Lighting Technician', 'Signal Technician'], // RF261
  ['Backstage Manager', 'Concierge'], // RF262
  ['Merchandise Seller', 'Street Vendor'], // RF263
  ['Stagehand', 'Construction Worker'], // RF264
  ['Scuba Diver', 'Water Rescue'], // RF265
  ['Recreational Fisher', 'Urban Angler'], // RF266
  ['Boat Owner', 'Yacht Guest'], // RF267
  ['Marina Mechanic', 'Fleet Mechanic'], // RF268
  ['Paddleboarder', 'Surfer'], // RF269
  ['Beach Vacationer', 'Beach Regular'], // RF270
  ['Stadium Usher', 'Hotel Door Attendant'], // RF271
  ['Groundskeeper', 'Parks Gardener'], // RF272
  ['Team Equipment Manager', 'Recreation Coach'], // RF273
  ['Baseball Umpire', 'Recreation Coach'], // RF274
  ['Tennis Player', 'Recreation Coach'], // RF275
  ['Track Athlete', 'Morning Runner'], // RF276
  ['Boxer', 'Gym Regular'], // RF277
  ['Volleyball Player', 'Streetball Player'], // RF278
  ['Swim Coach', 'Lifeguard'], // RF279
  ['Arena Announcer', 'News Reporter'], // RF280
  ['Cinema Usher', 'Hotel Door Attendant'], // RF281
  ['Projectionist', 'Signal Technician'], // RF282
  ['Costume Supervisor', 'Fashion Designer'], // RF283
  ['Makeup Artist', 'Hair Stylist'], // RF284
  ['Concert Promoter', 'Festival Fan'], // RF285
  ['Festival Medic', 'Paramedic'], // RF286
  ['Dance Instructor', 'Stage Dancer'], // RF287
  ['Bowling League Player', 'Gym Regular'], // RF288
  ['Arcade Attendant', 'Grocery Clerk'], // RF289
  ['Aquatics Instructor', 'Lifeguard'], // RF290
  ['Submarine Crew Member', 'Navy Sailor'], // RF291
  ['Shipyard Specialist', 'Steel Welder'], // RF292
  ['Lobster Fisher', 'Urban Angler'], // RF293
  ['University Researcher', 'Librarian'], // RF294
  ['Dairy Farmer', 'Parks Gardener'], // RF295
  ['Orchard Worker', 'Parks Gardener'], // RF296
  ['Maple Producer', 'Street Vendor'], // RF297
  ['Ferry Passenger', 'Bus Stop'], // RF298
  ['Campus Guide', 'Tourist'], // RF299
  ['Pizza Maker', 'Baker'], // RF300
  ['Wall Street Trader', 'Office Commuter'], // RF301
  ['Broadway Performer', 'Stage Dancer'], // RF302
  ['Subway Musician', 'Jazz Musician'], // RF303
  ['Hot Dog Vendor', 'Street Vendor'], // RF304
  ['Fashion Photographer', 'Photographer'], // RF305
  ['Rooftop Maintenance Worker', 'Construction Worker'], // RF306
  ['Deli Counter Worker', 'Grocery Clerk'], // RF307
  ['Bike Taxi Driver', 'BMX Rider'], // RF308
  ['Theater District Tourist', 'Tourist'], // RF309
  ['High Rise Doorman', 'Hotel Door Attendant'], // RF310
  ['Vegas Revue Performer', 'Stage Dancer'], // RF311
  ['Illusionist', 'Street Magician'], // RF312
  ['Casino Entertainer', 'Lounge Singer'], // RF313
  ['Wedding Officiant', 'Sunday Best'], // RF314
  ['Luxury Shopper', 'Weekend Shopper'], // RF315
  ['Wedding Weekend Guest', 'Date Night'], // RF316
  ['Buffet Attendant', 'Cocktail Server'], // RF317
  ['Sportsbook Clerk', 'City Clerk'], // RF318
  ['Limo Dispatcher', 'Private Chauffeur'], // RF319
  ['Convention Attendee', 'Gallery Visitor'], // RF320
  ['Tokyo Office Commuter', 'Office Commuter'], // RF321
  ['Shrine Attendant', 'Sunday Best'], // RF322
  ['Sushi Chef', 'Fine Dining Chef'], // RF323
  ['Harajuku Fashion Fan', 'Runway Model'], // RF324
  ['Tokyo Arcade Worker', 'Grocery Clerk'], // RF325
  ['Tokyo Delivery Rider', 'Bike Messenger'], // RF326
  ['Matsuri Guest', 'Festival Fan'], // RF327
  ['Station Platform Marshal', 'Subway Conductor'], // RF328
  ['Ramen Shop Worker', 'Fine Dining Chef'], // RF329
  ['Manga Shop Clerk', 'Bookshop Visitor'], // RF330
  ['Emirati Resident', 'Park Stroll'], // RF331
  ['Luxury Hotel Attendant', 'Concierge'], // RF332
  ['Desert Tour Guide', 'Tourist'], // RF333
  ['Yacht Crew Member', 'Ferry Deckhand'], // RF334
  ['International Business Traveler', 'Office Commuter'], // RF335
  ['Souk Merchant', 'Street Vendor'], // RF336
  ['Marina Promenade Visitor', 'Evening Walk'], // RF337
  ['Metro Passenger', 'Bus Stop'], // RF338
  ['Resort Spa Attendant', 'Hotel Housekeeper'], // RF339
  ['Exhibition Host', 'Concierge'], // RF340
  ['Carnival Performer', 'Stage Dancer'], // RF341
  ['Samba Musician', 'Jazz Musician'], // RF342
  ['Rio Beach Vendor', 'Street Vendor'], // RF343
  ['Football Supporter', 'Game Day Fan'], // RF344
  ['Surf Instructor', 'Surfer'], // RF345
  ['Cable Car Attendant', 'Station Agent'], // RF346
  ['Fruit Stand Worker', 'Grocery Clerk'], // RF347
  ['Beach Volleyball Regular', 'Streetball Player'], // RF348
  ['Bossa Nova Singer', 'Lounge Singer'], // RF349
  ['Coastal Trail Guide', 'Park Ranger'], // RF350
  ['Street Preacher', 'Sunday Best'], // RF351
  ['Conspiracy Theorist', 'Night Owl'], // RF352
  ['Protester', 'Game Day Fan'], // RF353
  ['Paparazzo', 'Photographer'], // RF354
  ['Mascot Performer', 'Stage Dancer'], // RF355
  ['Cosplayer', 'Festival Fan'], // RF356
  ['Graffiti Artist', 'Mural Painter'], // RF357
  ['Street Racer', 'Car Enthusiast'], // RF358
  ['Motorcycle Club Member', 'Motorcycle Rider'], // RF359
  ['Pickpocket', 'Night Owl'], // RF360
  ['Panhandler', 'Pair 02'], // RF361
  ['Fortune Teller', 'Chess Regular'], // RF362
  ['Paranormal Investigator', 'Detective'], // RF363
  ['Urban Explorer', 'Backpacker'], // RF364
  ['Storm Chaser', 'News Reporter'], // RF365
  ['UFO Enthusiast', 'Night Owl'], // RF366
  ['Competitive Eater', 'Lunch Break'], // RF367
  ['Living Statue', 'Honor Guard'], // RF368
  ['Celebrity Impersonator', 'Drag Artist'], // RF369
  ['Horror Convention Attendee', 'Festival Fan'], // RF370
  ['Sidewalk Chalk Artist', 'Mural Painter'], // RF371
  ['Street Poet', 'Librarian'], // RF372
  ['Treasure Hunter', 'Backpacker'], // RF373
  ['Birdwatcher', 'Park Ranger'], // RF374
  ['Vintage Toy Dealer', 'Vintage Collector'], // RF375
  ['Roller Derby Skater', 'Roller Dancer'], // RF376
  ['Escape Room Host', 'Concierge'], // RF377
  ['Flash Mob Dancer', 'Stage Dancer'], // RF378
  ['Night Market Puppeteer', 'Street Magician'], // RF379
  ['Midnight Movie Regular', 'Movie Night'], // RF380
];
