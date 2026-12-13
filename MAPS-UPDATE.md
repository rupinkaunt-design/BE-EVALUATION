# Maps and route planning

The planner uses OSRM geometry for the blue Leaflet route and for route-distance battery calculations. It displays OpenStreetMap charging stations discovered around sampled points along the complete route, plus provider-verified station records where configured. Discovery uses public Overpass endpoints with fallback and a 15-minute in-memory route cache.

Mapped connector tags are used to classify stations as compatible, incompatible, or unknown. Unknown connector stations remain visible but are not selected as compatible charging stops. The route planner estimates station detours using straight-line distance; it does not route those detours. If a compatible station cannot be verified for a required stop, the itinerary labels the stop unverified instead of fabricating a charger.

OpenStreetMap does not report charger occupancy, and no provider availability API is configured. ChargeWise therefore reports live availability as unavailable. Confirm access, compatibility, power, and availability with the operator before travelling.

Google Maps directions/navigation and the traffic layer are available through external links without a Google key. Google Maps may choose a different route, and its traffic data is not used in ChargeWise battery or arrival calculations. An optional restricted Google Maps Embed API key may be configured for an embedded preview, but is not required.
