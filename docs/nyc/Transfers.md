# Midtown transfers

Start at **NYC · Times Sq–42 St**. Near an entrance, hold brake and tap H or D-pad up to enter the passage. Accelerate to go forward, steer to move across and brake to reverse. The overhead signs point toward the connecting trains. At either end, use Jump to reach the street or H to board. At the Times Square end, brake plus H cycles between platform groups. Steer during the countdown to choose a line and direction.

To travel from Times Square to Penn Station, select the 2 toward 34 St–Penn Station. Hold brake until arrival to enter the connecting concourse. Drive west to Eighth Avenue and press H for A/C/E service. Releasing the brake before arrival keeps the usual surface exit or stay-aboard selection.

![East End Gateway](MetroEntrance.jpg)
![Penn Station canopy](MetroArch.jpg)
![Penn Station concourse](MetroPenn.jpg)
![Illuminated ceiling](MetroLongIsland.jpg)
![Eighth Avenue end](MetroTransfer.jpg)
![West 41st Street passage](MetroPassage.jpg)
![Toward Times Square](MetroWest.jpg)
![Train at Times Square](MetroTrain.jpg)
![Penn Station subway](MetroPlatform.jpg)

## What the map represents

The concourses use mapped street intersections for their horizontal alignment, with one metre per unit. The West 33rd Street span measures 283.08 m and West 41st Street measures 282.91 m. Boarding zones extend 16 m from either end. The station portals connect to grouped GTFS stops. Passageways between these portals, individual stairs and platforms are simplified. Concourses sit at a gameplay height of −16 m and trains at −36 m. No survey of the underground elevations was available.

Penn uses the [published 57 ft width and 18 ft ceiling height](https://www.governor.ny.gov/news/governor-hochul-reveals-wider-brighter-lirr-concourse-penn-station). The [East End Gateway](https://www.wsp.com/en-us/projects/east-end-gateway) has a steel canopy, three escalator lanes and a stair lane. Its [40 ft height](https://viacollective.com/2021/01/penn-stations-east-end-gateway-opens/) informed the arch. The entrance is destructible. Stair and escalator treads are visual. Boarding transfers the player between layers. The subway platforms use repeated geometry with local station and line signs. The interiors run in passenger mode with bounded steering. They do not support combat or individual fixture destruction. Commuter rail service is outside this build.

Run the [transfer test](../../tools/test-nyc-transfer.mjs) with Node. See the [test results](test-transfers.txt). Images are captures from Rustfang with a mix of chase and inspection cameras.
