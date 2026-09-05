// Browser side of the Shopify checkout. The build writes this to dist/_shopify.js with the config filled in
// (store domain, public Storefront token, API version, country, and the flavour → Shopify variant ID map from
// site/shopify/variants.json). The bag's "Pay" button calls window.wallopCheckout(noteElement):
// each six-pack in the bag (localStorage "wallop": [{ c: [six flavour keys], n: quantity }]) becomes a cart line:
// six of one flavour → that flavour's six-pack, a mix → the mixed six-pack with the cans written in line attributes.
// cartCreate → userErrors / blocking warnings in the note under the button → otherwise Shopify's checkout (checkoutUrl).
(() => {
  const C = __WALLOP_SHOPIFY__;
  const endpoint = `https://${C.domain}/api/${C.version}/graphql.json`;
  const CART_CREATE = `mutation WallopCheckout($input: CartInput!, $country: CountryCode) @inContext(country: $country) {
  cartCreate(input: $input) {
    cart { id checkoutUrl totalQuantity }
    userErrors { field message code }
    warnings { code message }
  }
}`;

  let busy = false;
  window.wallopCheckout = async (note) => {
    const say = (t) => { if (note) note.textContent = t; };
    if (busy) return;
    busy = true;
    try {
      let data = {}, bag = [];
      try { data = JSON.parse(document.getElementById("data").textContent); } catch (e) {}
      try { bag = JSON.parse(localStorage.wallop || "[]"); } catch (e) {}
      const flavours = data.flavours || {};
      const lines = [];
      for (const pack of bag) {
        if (!Array.isArray(pack.c) || !(pack.n > 0)) continue;
        const cans = pack.c.map((k) => flavours[k]);
        if (cans.some((f) => !f)) return say("Something in your bag is no longer sold. Remove it and try again.");
        const ids = [...new Set(cans.map((f) => f.id))];
        if (ids.length === 1) {
          if (!C.variants[ids[0]]) return say(`${cans[0].name} six-packs aren't on sale right now.`);
          lines.push({ merchandiseId: C.variants[ids[0]], quantity: pack.n });
        } else {
          const count = {};
          cans.forEach((f) => (count[f.name] = (count[f.name] || 0) + 1));
          lines.push({
            merchandiseId: C.variants.mixed,
            quantity: pack.n,
            attributes: [
              { key: "Cans", value: cans.map((f) => f.letter).join("") },
              { key: "Mix", value: Object.entries(count).map(([name, n]) => `${n} ${name}`).join(", ") },
            ],
          });
        }
      }
      if (!lines.length) return say("Your bag is empty.");
      say("Taking you to the till…");

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": C.token },
        body: JSON.stringify({ query: CART_CREATE, variables: { input: { lines, buyerIdentity: { countryCode: C.country } }, country: C.country } }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json || json.errors) throw new Error(json?.errors?.[0]?.message || `Shopify answered ${res.status}`);
      const { cart, userErrors, warnings } = json.data.cartCreate;
      if (userErrors.length) return say(userErrors.map((e) => e.message).join(" "));
      if (!cart?.checkoutUrl) return say("Checkout isn't available right now. Please try again.");
      // warnings = some items couldn't be added (sold out, not enough stock): stop if the cart came back short
      const wanted = lines.reduce((n, l) => n + l.quantity, 0);
      if (warnings.length && cart.totalQuantity < wanted) return say(warnings.map((w) => w.message).join(" "));
      window.location.assign(cart.checkoutUrl);
    } catch (e) {
      console.error("Checkout failed:", e);
      say("Checkout failed. Please check your connection and try again.");
    } finally {
      busy = false;
    }
  };
})();
