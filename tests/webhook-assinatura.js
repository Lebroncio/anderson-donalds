// Teste do webhook: só aceita chamadas assinadas com o segredo do Stripe.
// Rode com o app em modo teste: STRIPE_SECRET_KEY=sk_test_fake STRIPE_WEBHOOK_SECRET=whsec_testsecret npm start
const Stripe = require("stripe");
const s = new Stripe("sk_test_fake");
const payload = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed",
  data: { object: { id: "cs_1", object: "checkout.session", payment_status: "paid", metadata: { orderId: "1" } } } });
const send = async (label, headers) => {
  const r = await fetch("http://localhost:3000/api/stripe/webhook", { method: "POST", body: payload, headers });
  console.log(label, r.status, await r.text());
};
(async () => {
  await send("sem assinatura:", {});
  await send("assinatura falsa:", { "stripe-signature": s.webhooks.generateTestHeaderString({ payload, secret: "whsec_errado" }) });
  await send("assinatura correta:", { "stripe-signature": s.webhooks.generateTestHeaderString({ payload, secret: "whsec_testsecret" }) });
})();
