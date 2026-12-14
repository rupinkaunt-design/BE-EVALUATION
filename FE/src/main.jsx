import React,{useEffect,useRef,useState,memo} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,useLocation,useNavigate,Routes,Route,Outlet} from 'react-router-dom';
import {Header,Auth,Signedout,Home,Plan,Vehicles,History,Dashboard,Overlays} from './OriginalPages';
import {RouteMap} from './Extras';
import {AuthProvider,useAuth} from './Auth';
import './original.css';
import './migration.css';
const paths={auth:'/login',signedout:'/signedout',home:'/',plan:'/plan',vehicles:'/vehicles',history:'/history',dashboard:'/dashboard'};
const OriginalShell=memo(function OriginalShell(){return <><Header/><main id="app"><Auth/><Signedout/><Home/><Plan/><Vehicles/><History/><Dashboard/></main><Overlays/></>});
function Layout(){const navigate=useNavigate(),location=useLocation(),engine=useRef(null),last=useRef(null),[route,setRoute]=useState(null);const {user}=useAuth();const navRef=useRef(navigate);navRef.current=navigate;useEffect(()=>{let active=true;const nav=e=>{last.current=paths[e.detail];navRef.current(last.current||'/');};const trip=e=>setRoute(e.detail);window.addEventListener('cw:navigate',nav);window.addEventListener('cw:route',trip);import('./originalEngine').then(async m=>{if(!active)return;engine.current=m;await m.initApp()});return()=>{active=false;window.removeEventListener('cw:navigate',nav);window.removeEventListener('cw:route',trip);engine.current?.stopApp?.()}},[]);useEffect(()=>{if(engine.current&&location.pathname!==last.current){last.current=location.pathname;const page=Object.keys(paths).find(k=>paths[k]===location.pathname)||'home';engine.current.navigateFromReact(page)}},[location.pathname]);return <><OriginalShell/>{location.pathname==='/plan'&&route&&<div className="cw-w-full" style={{maxWidth:1100,margin:'0 auto 32px',padding:'0 24px'}}><RouteMap route={route}/></div>}<Outlet/></>}
function App(){return <BrowserRouter><AuthProvider><Routes><Route path="*" element={<Layout/>}/></Routes></AuthProvider></BrowserRouter>}
createRoot(document.getElementById('root')).render(<App/>);
