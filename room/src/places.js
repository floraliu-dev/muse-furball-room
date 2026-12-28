// places.js -- part of Muse Furball Room.
// Starting points for a room whose place was not set: the viewer's own time
// zone gives a city name, and some zones a fitting view. Any setting in the
// style block wins over these. A time zone is only a rough hint: it says
// which clock someone uses, not where they live.

const VIEWS = {
  'Asia/Taipei': ['taipei', ''], 'Asia/Tokyo': ['city', 'pagoda'], 'Asia/Seoul': ['city', 'skyscraper'],
  'Asia/Shanghai': ['city', 'skyscraper'], 'Asia/Hong_Kong': ['city', 'skyscraper'], 'Asia/Singapore': ['city', 'wheel'],
  'Asia/Dubai': ['desert', 'skyscraper'], 'Africa/Cairo': ['desert', 'pyramids'], 'Europe/Istanbul': ['city', 'minarets'],
  'Europe/Paris': ['city', 'irontower'], 'Europe/London': ['city', 'clocktower'], 'Europe/Amsterdam': ['fields', 'windmill'],
  'Europe/Rome': ['town', 'dome'], 'Europe/Lisbon': ['sea', 'bridge'], 'Europe/Berlin': ['city', 'dome'],
  'Europe/Zurich': ['mountains', ''], 'Europe/Vienna': ['mountains', 'castle'], 'Europe/Prague': ['town', 'castle'],
  'Europe/Oslo': ['mountains', ''], 'Europe/Stockholm': ['forest', ''], 'Europe/Helsinki': ['forest', ''],
  'America/New_York': ['city', 'skyscraper'], 'America/Chicago': ['city', 'skyscraper'], 'America/Denver': ['mountains', ''],
  'America/Phoenix': ['desert', ''], 'America/Los_Angeles': ['sea', 'bridge'], 'America/Vancouver': ['mountains', ''],
  'Pacific/Honolulu': ['sea', ''], 'Pacific/Auckland': ['mountains', ''], 'Australia/Sydney': ['sea', 'bridge'],
};

export function deviceZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
}

export function placeFor(zone) {
  const known = /^(Africa|America|Antarctica|Arctic|Asia|Atlantic|Australia|Europe|Indian|Pacific)\//.test(zone);
  const [window, landmark] = VIEWS[zone] || ['city', ''];
  return { place: known ? zone.split('/').pop().replace(/_/g, ' ') : 'Home', window, landmark };
}
