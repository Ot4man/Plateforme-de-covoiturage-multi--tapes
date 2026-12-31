# Rihla

Rihla is the React client for the carpooling API. Run the following commands from the repository root with Node.js 22.12 or later, Java 17 or later, and Docker.

## Development

Start PostgreSQL and the API in one terminal.

```powershell
docker compose up -d postgres
.\mvnw.cmd spring-boot:run
```

Start the frontend in a second terminal and open the local URL printed by Vite.

```powershell
npm ci
npm run dev
```

Vite forwards requests under `/api` to `http://127.0.0.1:8080`. Set `API_TARGET` to use a different API instance.

## Single-server build

```powershell
npm ci
npm run build
.\mvnw.cmd package
java -jar target/covoiturage-api-0.0.1-SNAPSHOT.jar
```

Maven includes the built frontend in the Spring Boot JAR. Open `http://localhost:8080` to use the app.

## First ride

Use **Offer a ride** to register a driver, add a vehicle and publish a future departure. Add intermediate stops with their arrival times and cumulative fares. A passenger can search for any matching segment, register a passenger profile and confirm seats. **My rides** lists bookings and published trips.

The illustrated route cards suggest city pairs. Search results, seat counts and fares come from the API. The browser remembers saved routes and the profile references created on that device. The current API provides registration without a login or account recovery endpoint.

## Artwork

The [Atlas road illustration](public/images/atlas-road.jpg) and the destination postcards for [Marrakech](public/images/marrakech.jpg), [Chefchaouen](public/images/chefchaouen.jpg), and [Essaouira](public/images/essaouira.jpg) were generated with the built-in ImageGen tool. The frontend serves all four images locally.

<details>
<summary>Illustration prompts</summary>

**Atlas road**

Use case: illustration-story. Asset: wide landscape hero illustration for a contemporary Moroccan carpooling service. A screenprinted mid-century travel postcard, bold and buoyant, drawn by hand. Wide 2:1 landscape. A BIG charming vintage boxy light chartreuse-green compact sedan driving towards the viewer in three quarter front view, pointing to the lower left, clearly visible round headlamps, dark green outline, ivory roof, black roof rack carrying two tightly strapped soft bags in rust red and cream. Car is the unmistakable focus, in the central foreground, wheels on a sweeping winding dark muted olive asphalt road with cream dashed center stripe, lower right. Behind the car layered terracotta and apricot Atlas mountain ridges, a cluster of small warm ochre Moroccan kasbah adobe houses, one or two inky green palm trees, a round burnt orange sun in a pale warm cream sky. A few little coarse stippled desert shrubs and stones. Rich flat print shapes, broad clean negative shapes, distinctive hand inked linework on the car, fine tactile grain and offset stamp imperfections. Sky and outside background is warm light parchment (#f5f3e8), especially on the far left where the illustration dissolves naturally into blank cream paper. Create a destination illustration not a rectangular framed poster. No typography, no writing, no labels, no logos, no watermarks or border. Journal editorial style premium, earthy, playful, no gradients or 3D effects.

**Destination postcards**

Use case: illustration-story. Create one very wide 3:1 triptych contact sheet for editorial travel destination cards. EXACTLY THREE adjacent SQUARE PANELS of EQUAL WIDTH from left to right, no gutters or frames, no overlap. Each single panel contains a different original Moroccan travel illustration, NO text or labels anywhere. Same premium mid-century silkscreen postcard look, sun-faded ink, flat bold cut paper shapes with subtle fine grain and hand-ink details, timeless design, not photoreal. LEFT THIRD: Marrakech, sunlit warm apricot/coral sky, terracotta and rust courtyard street Medina with distinctive tall pink square Koutoubia minaret in the center, little ochre houses, two foreground dark olive date palms. MIDDLE THIRD: Chefchaouen blue city, crisp cobalt and periwinkle whitewashed houses clustered on hills in front of high navy and teal mountain silhouette, bright powder blue sky with warm cream circle sun. RIGHT THIRD: Essaouira coastal ramparts and stone arch, stylized deep teal, sage and mint-green Atlantic ocean with tiny traditional fishing boats, honey-colored fortress with a tower, sea birds and pale yellow sun, on a muted mint sky. Important: place the essential landmarks within the CENTER horizontal 45% height belt of EACH square panel, so it can be cropped into a banner. Stylized architectural travel landscape with detailed recognizable silhouettes. No lettering, no maps, no poster borders, no logos, no speech bubbles, no UI, no words or numbers.

</details>
