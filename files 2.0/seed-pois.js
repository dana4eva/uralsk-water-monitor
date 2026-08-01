// Demo-only POIs for the Uralsk Flow directory. Replace with verified listings
// from a local business directory (for example 2GIS) before any real launch.
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const places = [
  ['Aqua Express', 'water_delivery', 51.2381, 51.3652, 'Dostyk Ave 41', '+7 7112 55 18 18', 'Mon-Sun 08:00-22:00'],
  ['Taza Su kiosk', 'kiosk', 51.2312, 51.3694, 'M. Mametova 18', '+7 7112 44 09 09', 'Mon-Sun 07:00-23:00'],
  ['Zhayik Sauna', 'sauna', 51.2254, 51.3583, 'S. Datova 12', '+7 777 210 44 04', 'Mon-Sun 10:00-02:00'],
  ['Samal Water Point', 'water_delivery', 51.2461, 51.3772, 'Al-Farabi 8', '+7 701 222 10 10', 'Mon-Sat 09:00-20:00'],
  ['Dostyk Kiosk', 'kiosk', 51.2189, 51.3741, 'Dostyk Ave 103', null, 'Mon-Sun 08:00-21:00'],
  ['Arman Bathhouse', 'sauna', 51.2398, 51.3485, 'Kurmangazy 55', '+7 777 301 12 12', 'Mon-Sun 12:00-00:00'],
];
async function main() { const { error } = await supabase.from('water_service_pois').insert(places.map(([name, category, lat, lng, address, phone, hours_text]) => ({ name, category, lat, lng, address, phone, hours_text }))); if (error) throw error; console.log(`Seeded ${places.length} placeholder POIs.`); }
main().catch((error) => { console.error('POI seed failed:', error); process.exit(1); });