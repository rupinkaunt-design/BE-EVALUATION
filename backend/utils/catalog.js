const VehicleCatalog = require('../models/VehicleCatalog');
const { VEHICLE_CATALOG } = require('./evMath');
async function seedCatalog() {
  await VehicleCatalog.init();
  await VehicleCatalog.bulkWrite(VEHICLE_CATALOG.map(v => ({updateOne:{filter:{id:v.id},update:{$setOnInsert:v},upsert:true}})));
}
function customSpec(body) {
  const make=String(body.make||'').trim(), model=String(body.model||'').trim(), connector=String(body.connector||'').trim();
  const batteryKWh=Number(body.batteryKWh), rangeKm=Number(body.rangeKm);
  if (!make || !model || !connector || !Number.isFinite(batteryKWh) || batteryKWh<5 || !Number.isFinite(rangeKm) || rangeKm<30) {const e=new Error('Enter manufacturer, model, connector, battery (at least 5 kWh) and range (at least 30 km).');e.statusCode=400;throw e;}
  return {make,model,connector,batteryKWh,rangeKm,efficiency:rangeKm/batteryKWh};
}
async function resolveSpec(body) {
  if(body.modelId==='custom') return customSpec(body);
  const v=await VehicleCatalog.findOne({id:body.modelId}).lean();
  if(!v){const e=new Error('Unknown vehicle model');e.statusCode=400;throw e;}
  const {make,model,connector,batteryKWh,rangeKm,efficiency}=v;
  return {make,model,connector,batteryKWh,rangeKm,efficiency};
}
module.exports={seedCatalog,customSpec,resolveSpec};
