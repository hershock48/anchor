/**
 * A directions link for the office.
 *
 * BY ADDRESS, NEVER BY NAME. A maps link that searches for a business name
 * lands on whatever the map thinks that name is, which for a new agency with
 * no listing yet is somebody else. `destination=` with the street address
 * goes to the building. (The studio rule, learned on another client's site.)
 *
 * This form of the URL opens the maps app on a phone and Google Maps in a
 * browser, with the visitor's own location as the start.
 */
export function directionsHref(c: { street: string; city: string; state: string; zip: string }): string {
  const address = `${c.street}, ${c.city}, ${c.state} ${c.zip}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}
