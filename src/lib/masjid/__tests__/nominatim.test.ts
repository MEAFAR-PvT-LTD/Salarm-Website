import test from "node:test";
import assert from "node:assert/strict";
import {
  extractCityFromNominatim,
  extractStreetFromNominatim,
  type NominatimResult,
} from "../nominatim";

test("1. Lahore society address with nested administrative components (Leel, Tehsil, Lahore District, Lahore Division)", () => {
  const result: NominatimResult = {
    display_name:
      "Street 12, Sector K, DHA Phase 6, Leel, Lahore Cantonment Tehsil, Lahore District, Lahore Division, 54920, Pakistan",
    lat: "31.4666",
    lon: "74.4381",
    address: {
      road: "Street 12",
      neighbourhood: "Sector K",
      suburb: "DHA Phase 6",
      village: "Leel",
      subdistrict: "Lahore Cantonment Tehsil",
      county: "Lahore District",
      historical_division: "Lahore Division",
      postcode: "54920",
      state: "Punjab",
      country: "Pakistan",
    },
  };

  assert.equal(extractStreetFromNominatim(result.address), "Street 12");
  assert.equal(extractCityFromNominatim(result), "Lahore");
  assert.equal(result.address?.country, "Pakistan");
});

test("2. DHA Phase 6 Lahore where society is tagged as town alongside Lahore Cantonment Tehsil", () => {
  const result: NominatimResult = {
    name: "DHA phase 6, Lahore",
    display_name:
      "DHA phase 6, Lahore, Ghugian, Defense, Lahore Cantonment Tehsil, Lahore District, Lahore Division, 54920, Pakistan",
    addresstype: "residential",
    lat: "31.4790807",
    lon: "74.4629725",
    address: {
      hamlet: "Ghugian",
      town: "Defense",
      subdistrict: "Lahore Cantonment Tehsil",
      county: "Lahore District",
      historical_division: "Lahore Division",
      state: "Punjab",
      postcode: "54920",
      country: "Pakistan",
    },
  };

  assert.equal(extractCityFromNominatim(result), "Lahore");
});

test("3. Neighbourhood or society inside a city with explicit city component", () => {
  const result: NominatimResult = {
    display_name:
      "Main Boulevard, Gulberg III, Gulberg, Lahore, Lahore District, Punjab, Pakistan",
    lat: "31.5102",
    lon: "74.3441",
    address: {
      road: "Main Boulevard",
      neighbourhood: "Gulberg III",
      suburb: "Gulberg",
      city: "Lahore",
      county: "Lahore District",
      state: "Punjab",
      country: "Pakistan",
    },
  };

  assert.equal(extractStreetFromNominatim(result.address), "Main Boulevard");
  assert.equal(extractCityFromNominatim(result), "Lahore");
});

test("4. Result containing both a locality (village) and an administrative district without division", () => {
  const result: NominatimResult = {
    display_name: "Street 4, Leel, Lahore District, Punjab, Pakistan",
    lat: "31.4600",
    lon: "74.4400",
    address: {
      road: "Street 4",
      village: "Leel",
      county: "Lahore District",
      state: "Punjab",
      country: "Pakistan",
    },
  };

  assert.equal(extractCityFromNominatim(result), "Lahore");
});

test("5. Address where city component is missing avoids assigning state or tehsil", () => {
  const stateOnly: NominatimResult = {
    display_name: "Canal Bank Road, Punjab, Pakistan",
    lat: "31.5000",
    lon: "74.3500",
    address: {
      road: "Canal Bank Road",
      state: "Punjab",
      country: "Pakistan",
    },
  };

  assert.equal(extractCityFromNominatim(stateOnly), "");

  const tehsilOnly: NominatimResult = {
    display_name: "Street 1, Lahore Cantonment Tehsil, Punjab, Pakistan",
    lat: "31.4800",
    lon: "74.4000",
    address: {
      road: "Street 1",
      municipality: "Lahore Cantonment Tehsil",
      state: "Punjab",
      country: "Pakistan",
    },
  };

  assert.equal(extractCityFromNominatim(tehsilOnly), "");
});

test("6. International compatibility: US town in county, UK city with city_district, UK rural village", () => {
  const usTown: NominatimResult = {
    display_name: "10 Main Street, Amherst, Hampshire County, Massachusetts, USA",
    lat: "42.3732",
    lon: "-72.5199",
    address: {
      house_number: "10",
      road: "Main Street",
      town: "Amherst",
      county: "Hampshire County",
      state: "Massachusetts",
      country: "United States",
    },
  };
  assert.equal(extractStreetFromNominatim(usTown.address), "10 Main Street");
  assert.equal(extractCityFromNominatim(usTown), "Amherst");

  const ukCity: NominatimResult = {
    display_name:
      "Whitechapel Road, Whitechapel, London Borough of Tower Hamlets, London, England, UK",
    lat: "51.5194",
    lon: "-0.0594",
    address: {
      road: "Whitechapel Road",
      suburb: "Whitechapel",
      city_district: "London Borough of Tower Hamlets",
      city: "London",
      state: "England",
      country: "United Kingdom",
    },
  };
  assert.equal(extractStreetFromNominatim(ukCity.address), "Whitechapel Road");
  assert.equal(extractCityFromNominatim(ukCity), "London");

  const ukVillage: NominatimResult = {
    display_name: "The Street, Bibury, Gloucestershire, England, UK",
    lat: "51.7580",
    lon: "-1.8320",
    address: {
      road: "The Street",
      village: "Bibury",
      county: "Gloucestershire",
      state: "England",
      country: "United Kingdom",
    },
  };
  assert.equal(extractCityFromNominatim(ukVillage), "Bibury");
});
