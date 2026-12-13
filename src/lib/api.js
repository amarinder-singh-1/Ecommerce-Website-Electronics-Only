/* api.js — every network request made by the app */

const PINCODE_API = "https://api.postalpincode.in/pincode/";

async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error("Request failed (" + response.status + "). Please try again.");
  return response.json();
}

/* GET the product catalogue */
export const fetchProducts = () => getJson("api/products.json");

/* GET the post office for a pincode (India Post REST API).
   Resolves to { district, state }, or null when the pincode does not exist. */
export async function fetchPincode(pin, signal) {
  const [result] = await getJson(PINCODE_API + pin, { signal });
  const office = result?.PostOffice?.[0];
  if (!office) return null;
  const { District: district, State: state } = office;
  return { district, state };
}
