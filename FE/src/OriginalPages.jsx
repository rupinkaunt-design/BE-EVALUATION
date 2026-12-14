import VehicleForm from "./VehicleForm";
import React,{memo,useState} from "react";
export const Auth=memo(function Auth(){return (<section className={"page page--auth"} id={"page-auth"} data-page={"auth"} hidden>
<div className={"auth-shell"}>
<div className={"auth-side"}>
<span className={"brand brand--static"}>
<span className={"brand__mark"} aria-hidden={"true"}>
<svg viewBox={"0 0 24 24"}><path d={"M13 2 3 14h7l-1 8 11-14h-7l0-6Z"}></path></svg>
</span>{"\n            ChargeWise\n          "}</span>
<h1 >{"Plan every kilowatt"}<br />{"before you leave."}</h1>
<p >{"Sign in to load your saved vehicles, trip history and preferred charging networks."}</p>
<div className={"auth-side__trace"} aria-hidden={"true"}>
<svg viewBox={"0 0 320 160"} className={"trace-svg"}>
<path d={"M8 140 H80 V80 H170 V40 H300"} className={"trace-line"}></path>
<circle cx={"8"} cy={"140"} r={"6"} className={"trace-node trace-node--start"}></circle>
<circle cx={"170"} cy={"40"} r={"6"} className={"trace-node trace-node--charge"}></circle>
<circle cx={"300"} cy={"40"} r={"6"} className={"trace-node trace-node--end"}></circle>
</svg>
</div>
</div>
<div className={"auth-card panel"}>
<div className={"auth-tabs"} role={"tablist"}>
<button type={"button"} className={"auth-tab is-active"} id={"tab-signin"} data-mode={"signin"}>{"Sign in"}</button>
<button type={"button"} className={"auth-tab"} id={"tab-signup"} data-mode={"signup"}>{"Create account"}</button>
</div>
<form id={"auth-form"}>
<div className={"field"} id={"auth-name-field"} hidden>
<label htmlFor={"auth-name"}>{"Full name"}</label>
<input type={"text"} id={"auth-name"} placeholder={"Aditi Sharma"} autoComplete={"name"}/>
</div>
<div className={"field"}>
<label htmlFor={"auth-email"}>{"Email"}</label>
<input type={"email"} id={"auth-email"} placeholder={"you@example.com"} autoComplete={"email"} required/>
</div>
<div className={"field"}>
<label htmlFor={"auth-password"}>{"Password"}</label>
<input type={"password"} id={"auth-password"} placeholder={"••••••••"} autoComplete={"current-password"} required minLength={"4"}/>
</div>
<p className={"auth-error"} id={"auth-error"} hidden></p>
<button type={"submit"} className={"btn btn--primary btn--block"} id={"auth-submit"}>{"Sign in"}</button>
</form>
<p className={"auth-switch"} id={"auth-switch"}>{"\n            New to ChargeWise? "}<button type={"button"} className={"link-btn"} id={"auth-switch-btn"}>{"Create an account"}</button>
</p>
<button type={"button"} className={"btn btn--outline btn--block auth-guest"} id={"auth-guest-btn"}>{"Continue as guest"}</button>
</div>
</div>
</section>);});
export const Signedout=memo(function Signedout(){return (<section className={"page page--auth"} id={"page-signedout"} data-page={"signedout"} hidden>
<div className={"signedout-card panel"}>
<span className={"signedout-mark"} aria-hidden={"true"}>{"⚡"}</span>
<h1 >{"You've signed out."}</h1>
<p >{"Your garage and trip history are safely saved for the next time you sign in."}</p>
<div className={"signedout-actions"} style={{"display": "flex", "flexDirection": "column", "gap": "10px", "maxWidth": "280px", "margin": "0 auto"}}>
<button type={"button"} className={"btn btn--primary btn--block"} id={"signin-again-btn"}>{"Sign in again"}</button>
<button type={"button"} className={"btn btn--outline btn--block"} id={"signedout-guest-btn"}>{"Continue as guest"}</button>
</div>
</div>
</section>);});
export const Home=memo(function Home(){return (<section className={"page"} id={"page-home"} data-page={"home"}>
<div className={"hero"}>
<div className={"hero__eyebrow"}>{"Route intelligence for EV drivers"}</div>
<h1 className={"hero__title"}>{"Never guess your "}<span >{"range"}</span>{" again."}</h1>
<p className={"hero__lead"}>{"ChargeWise reads your battery like a fuel gauge for the whole trip — plotting charging stops on the map before you've even left the driveway."}</p>
<div className={"hero__cta"}>
<button className={"btn btn--primary"} data-nav={"plan"}>{"Plan a trip"}</button>
<button className={"btn btn--outline"} data-nav={"vehicles"}>{"Add your vehicle"}</button>
</div>
<div className={"hero__stats"}>
<div className={"stat"}><span className={"stat__num"} id={"home-stat-vehicles"}>{"0"}</span><span className={"stat__label"}>{"vehicles in garage"}</span></div>
<div className={"stat"}><span className={"stat__num"} id={"home-stat-trips"}>{"0"}</span><span className={"stat__label"}>{"trips simulated"}</span></div>
<div className={"stat"}><span className={"stat__num"}>{"OSM"}</span><span className={"stat__label"}>{"station data source"}</span></div>
</div>
</div>
<div className={"hero__trace"} aria-hidden={"true"}>
<svg viewBox={"0 0 520 300"} className={"trace-svg"}>
<path d={"M10 260 H120 V150 H240 V90 H360 V190 H500"} className={"trace-line"}></path>
<circle cx={"10"} cy={"260"} r={"7"} className={"trace-node trace-node--start"}></circle>
<circle cx={"240"} cy={"90"} r={"7"} className={"trace-node trace-node--charge"}></circle>
<circle cx={"360"} cy={"190"} r={"7"} className={"trace-node trace-node--charge"}></circle>
<circle cx={"500"} cy={"190"} r={"7"} className={"trace-node trace-node--end"}></circle>
</svg>
<div className={"trace-tag trace-tag--1"}>{"78% ⚡"}</div>
<div className={"trace-tag trace-tag--2"}>{"41% ⚡"}</div>
</div>
<div className={"feature-grid"}>
<article className={"feature-card"}>
<span className={"feature-card__index"}>{"Vehicle profile"}</span>
<h3 >{"Your EV, remembered."}</h3>
<p >{"Pick a model and ChargeWise loads its battery size and plug type automatically — no spec-sheet hunting."}</p>
</article>
<article className={"feature-card"}>
<span className={"feature-card__index"}>{"Trip simulator"}</span>
<h3 >{"Battery math, done for you."}</h3>
<p >{"Enter an origin and destination. We calculate exactly how much charge you'll have left on arrival."}</p>
</article>
<article className={"feature-card"}>
<span className={"feature-card__index"}>{"Station discovery"}</span>
<h3 >{"Chargers, as they really are."}</h3>
<p >{"Explore mapped charging stations along your route. Connector and live occupancy details may be unknown."}</p>
</article>
</div>
</section>);});
export const Plan=memo(function Plan(){const [battery,setBattery]=useState("100");return (<section className={"page"} id={"page-plan"} data-page={"plan"} hidden>
<div className={"page-head"}>
<span className={"page-head__eyebrow"}>{"Trip simulator"}</span>
<h1 >{"Plan your route."}</h1>
<p >{"Choose a vehicle and a route — ChargeWise runs the range math and flags any charging stops you'll need."}</p>
</div>
<div className={"plan-layout"}>
<div className={"panel plan-form"} id={"plan-form"}>
<div className={"field"}>
<label htmlFor={"plan-vehicle"}>{"Vehicle"}</label>
<select id={"plan-vehicle"}></select>
</div>
<div className={"field"}>
<label htmlFor={"plan-start-charge"}>{"Starting battery"}</label>
<div className={"range-field"}>
<input type={"range"} id={"plan-start-charge"} min={"20"} max={"100"} value={battery} onChange={e=>setBattery(e.target.value)} step={"1"}/>
<span className={"range-field__value"} id={"plan-start-charge-value"}>{"100%"}</span>
</div>
</div>

<div className={"route-planner-card"} id={"route-planner-card"}>

<div className={"route-field-group"} id={"origin-field-wrap"}>
<div className={"route-field-header"}>
<label htmlFor={"plan-origin-input"} className={"route-field-label"}>
<span className={"route-badge route-badge--origin"}>{"Origin"}</span>
</label>
<button type={"button"} className={"gps-btn"} id={"btn-use-my-location"} title={"Use current GPS location (from my way)"}>
<span className={"gps-icon"}>{"⌖"}</span>
<span className={"gps-text"}>{"My location"}</span>
</button>
</div>
<div className={"search-box-wrap"}>
<span className={"search-box-icon"} aria-hidden={"true"}>{"🟢"}</span>
<input type={"text"} id={"plan-origin-input"} className={"location-input"} placeholder={"Enter starting city, airport, hub..."} autoComplete={"off"} spellCheck={false} defaultValue={"Delhi"} aria-autocomplete={"list"} aria-expanded={"false"}/>
<button type={"button"} className={"clear-search-btn"} id={"origin-clear-btn"} title={"Clear input"} aria-label={"Clear origin"}>{"×"}</button>
</div>
<div className={"autocomplete-dropdown"} id={"origin-dropdown"} hidden>
<div className={"autocomplete-items"} id={"origin-suggestions"}></div>
</div>
</div>

<div className={"route-connector-bar"}>
<div className={"route-connector-track"} aria-hidden={"true"}>
<span className={"track-dot"}></span>
<span className={"track-dot"}></span>
<span className={"track-dot"}></span>
</div>
<button type={"button"} className={"field-swap-btn"} id={"btn-swap-route"} title={"Swap Origin & Destination"} aria-label={"Swap origin and destination"}>
<span className={"swap-icon"}>{"⇅"}</span>
</button>
</div>

<div className={"route-field-group"} id={"dest-field-wrap"}>
<div className={"route-field-header"}>
<label htmlFor={"plan-dest-input"} className={"route-field-label"}>
<span className={"route-badge route-badge--dest"}>{"Destination"}</span>
</label>
</div>
<div className={"search-box-wrap"}>
<span className={"search-box-icon"} aria-hidden={"true"}>{"🏁"}</span>
<input type={"text"} id={"plan-dest-input"} className={"location-input"} placeholder={"Enter destination city, hotel, or station..."} autoComplete={"off"} spellCheck={false} defaultValue={"Jaipur"} aria-autocomplete={"list"} aria-expanded={"false"}/>
<button type={"button"} className={"clear-search-btn"} id={"dest-clear-btn"} title={"Clear input"} aria-label={"Clear destination"}>{"×"}</button>
</div>
<div className={"autocomplete-dropdown"} id={"dest-dropdown"} hidden>
<div className={"autocomplete-items"} id={"dest-suggestions"}></div>
</div>
</div>
</div>

<div className={"quick-routes-panel"}>
<span className={"quick-routes-title"}>{"Popular corridors:"}</span>
<div className={"quick-routes-chips"} id={"quick-routes-chips"}>
<button type={"button"} className={"route-chip"} data-from={"Delhi"} data-to={"Jaipur"}>{"Delhi ⇄ Jaipur"}</button>
<button type={"button"} className={"route-chip"} data-from={"Mumbai"} data-to={"Pune"}>{"Mumbai ⇄ Pune"}</button>
<button type={"button"} className={"route-chip"} data-from={"Bengaluru"} data-to={"Mysuru"}>{"Bengaluru ⇄ Mysuru"}</button>
<button type={"button"} className={"route-chip"} data-from={"Delhi"} data-to={"Agra"}>{"Delhi ⇄ Agra"}</button>
<button type={"button"} className={"route-chip"} data-from={"Delhi"} data-to={"Chandigarh"}>{"Delhi ⇄ Chandigarh"}</button>
<button type={"button"} className={"route-chip"} data-from={"Hyderabad"} data-to={"Vijayawada"}>{"Hyderabad ⇄ Vijayawada"}</button>
</div>
</div>
<button type={"button"} className={"btn btn--primary btn--block"} id={"plan-submit"}>{"Plan trip"}</button>
<p className={"form-hint"} id={"plan-hint"}>{"Select a vehicle and search any route across India."}</p>
</div>
<aside className={"panel plan-result"} id={"plan-result"}>
<div className={"empty-state"}>
<span className={"empty-state__mark"} aria-hidden={"true"}>{"⚡"}</span>
<h3 >{"Your itinerary will appear here."}</h3>
<p >{"Fill in the trip details and click "}<strong >{"Plan trip"}</strong>{" to see the battery forecast and any recommended charging stops."}</p>
</div>
</aside>
</div>
</section>);});
export const Vehicles=memo(function Vehicles(){return (<section className={"page"} id={"page-vehicles"} data-page={"vehicles"} hidden>
<div className={"page-head page-head--split"}>
<div >
<span className={"page-head__eyebrow"}>{"Your garage"}</span>
<h1 >{"Manage your vehicles."}</h1>
<p >{"Vehicle details help ChargeWise determine compatible chargers and estimate route energy needs."}</p>
</div>
<button className={"btn btn--primary"} id={"add-vehicle-btn"}>{"Add vehicle"}</button>
</div>
<VehicleForm/>
<div className={"vehicle-list"} id={"vehicle-list"}></div>
</section>);});
export const History=memo(function History(){return (<section className={"page"} id={"page-history"} data-page={"history"} hidden>
<div className={"page-head"}>
<span className={"page-head__eyebrow"}>{"Station records"}</span>
<h1 >{"Charging stations."}</h1>
<p >{"Live charger availability is not configured; confirm status with the operator."}</p>
</div>
<div className={"station-filters"}>
<div className={"station-filters__group"}>
<span style={{"fontSize": "0.85rem", "color": "var(--text-muted)"}}>{"Network:"}</span>
<select id={"station-network-filter"} className={"station-filter-select"}>
<option value={"all"}>{"All Networks"}</option>
<option value={"Tata Power EZ Charge"}>{"Tata Power EZ Charge"}</option>
<option value={"Statiq"}>{"Statiq"}</option>
<option value={"Zeon Charging"}>{"Zeon Charging"}</option>
<option value={"Ather Grid"}>{"Ather Grid"}</option>
<option value={"ChargeZone"}>{"ChargeZone"}</option>
</select>
</div>
<div className={"station-filters__group"}>
<span style={{"fontSize": "0.85rem", "color": "var(--text-muted)"}}>{"Status:"}</span>
<button type={"button"} className={"filter-pill is-active"} data-status-filter={"all"}>{"All"}</button>
<button type={"button"} className={"filter-pill"} data-status-filter={"available"}>{"Available"}</button>
<button type={"button"} className={"filter-pill"} data-status-filter={"busy"}>{"In Use"}</button>
</div>
</div>
<div className={"legend"}>
<span className={"legend__item"}><i className={"dot dot--available"}></i>{" Available"}</span>
<span className={"legend__item"}><i className={"dot dot--busy"}></i>{" In use"}</span>
<span className={"legend__item"}><i className={"dot dot--offline"}></i>{" Offline"}</span>
</div>
<div className={"charger-grid"} id={"charger-grid"}></div>
<div className={"page-head page-head--split"} style={{"marginTop": "64px"}}>
<div >
<span className={"page-head__eyebrow"}>{"Past sessions"}</span>
<h2 >{"Charging history."}</h2>
</div>
<button className={"btn btn--primary btn--sm"} id={"log-session-btn"} type={"button"}>{"+ Log Session"}</button>
</div>
<div className={"history-table-wrap"}>
<table className={"history-table"} id={"history-table"}>
<thead >
<tr ><th >{"Date"}</th><th >{"Station"}</th><th >{"Vehicle"}</th><th >{"Energy added"}</th><th >{"Cost"}</th></tr>
</thead>
<tbody ></tbody>
</table>
</div>
</section>);});
export const Dashboard=memo(function Dashboard(){return (<section className={"page"} id={"page-dashboard"} data-page={"dashboard"} hidden>
<div className={"page-head"}>
<span className={"page-head__eyebrow"}>{"Overview"}</span>
<h1 >{"Dashboard."}</h1>
<p >{"A quick read on your garage, your routes, and the network around you."}</p>
</div>
<div className={"dash-grid"}>
<div className={"panel dash-card"}>
<span className={"dash-card__label"}>{"Saved vehicles"}</span>
<span className={"dash-card__value"} id={"dash-vehicles"}>{"0"}</span>
</div>
<div className={"panel dash-card"}>
<span className={"dash-card__label"}>{"Trips simulated"}</span>
<span className={"dash-card__value"} id={"dash-trips"}>{"0"}</span>
</div>
<div className={"panel dash-card"}>
<span className={"dash-card__label"}>{"Chargers online now"}</span>
<span className={"dash-card__value"} id={"dash-online"}>{"0"}<span className={"dash-card__of"}>{"/ 0"}</span></span>
</div>
<div className={"panel dash-card"}>
<span className={"dash-card__label"}>{"Avg. efficiency"}</span>
<span className={"dash-card__value"} id={"dash-efficiency"}>{"—"}</span>
</div>
</div>
<div className={"panel dash-chart"}>
<h3 >{"Battery on arrival — recent simulations"}</h3>
<div className={"bars"} id={"dash-bars"}></div>
<p className={"dash-chart__empty"} id={"dash-bars-empty"}>{"Plan a trip to see your arrival-battery history here."}</p>
</div>
</section>);});
export const Header=memo(function Header(){return (<header className={"topbar"}>
<div className={"topbar__inner"}>
<a className={"brand"} href={"#"} data-nav={"home"}>
<span className={"brand__mark"} aria-hidden={"true"}>
<svg viewBox={"0 0 24 24"}><path d={"M13 2 3 14h7l-1 8 11-14h-7l0-6Z"}></path></svg>
</span>{"\n        ChargeWise\n      "}</a>
<nav className={"navlinks"} aria-label={"Primary"}>
<button className={"navlinks__item"} data-nav={"home"}>{"Home"}</button>
<button className={"navlinks__item"} data-nav={"plan"}>{"Plan route"}</button>
<button className={"navlinks__item"} data-nav={"vehicles"}>{"Vehicles"}</button>
<button className={"navlinks__item"} data-nav={"history"}>{"Charging history"}</button>
<button className={"navlinks__item"} data-nav={"dashboard"}>{"Dashboard"}</button>
</nav>
<div className={"topbar__actions"}>
<span className={"user-chip"} id={"user-chip"} hidden>
<span className={"user-chip__avatar"} id={"user-chip-avatar"}>{"A"}</span>
<span className={"user-chip__name"} id={"user-chip-name"}>{"Guest"}</span>
</span>
<button className={"btn btn--ghost"} id={"signout-btn"}>{"Sign out"}</button>
</div>
</div>
</header>);});
export const Overlays=memo(function Overlays(){return <><div className={"modal-overlay"} id={"session-modal"} hidden>
<div className={"modal-card"}>
<div className={"modal-head"}>
<h3 >{"Log Charging Session"}</h3>
<button className={"modal-close"} id={"session-modal-close"} type={"button"} aria-label={"Close modal"}>{"×"}</button>
</div>
<form id={"session-modal-form"}>
<div className={"field"}>
<label htmlFor={"modal-station"}>{"Station Name"}</label>
<input type={"text"} id={"modal-station"} placeholder={"e.g. Neemrana Highway Plaza"} required/>
</div>
<div className={"field"}>
<label htmlFor={"modal-vehicle"}>{"Vehicle"}</label>
<input type={"text"} id={"modal-vehicle"} placeholder={"e.g. my i5 or Nexon Max"} required/>
</div>
<div className={"field-row"}>
<div className={"field"}>
<label htmlFor={"modal-energy"}>{"Energy added (kWh)"}</label>
<input type={"number"} id={"modal-energy"} placeholder={"32.5"} step={"0.1"} min={"1"} required/>
</div>
<div className={"field"}>
<label htmlFor={"modal-cost"}>{"Total cost (₹)"}</label>
<input type={"number"} id={"modal-cost"} placeholder={"450"} step={"1"} min={"1"} required/>
</div>
</div>
<div style={{"display": "flex", "gap": "12px", "marginTop": "20px"}}>
<button className={"btn btn--ghost btn--block"} id={"modal-session-cancel"} type={"button"}>{"Cancel"}</button>
<button className={"btn btn--primary btn--block"} id={"modal-session-save"} type={"submit"}>{"Save Session"}</button>
</div>
</form>
</div>
</div><div className={"toast-container"} id={"toast-container"}></div></>;});