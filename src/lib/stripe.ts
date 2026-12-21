import Stripe from "stripe";

// O Stripe só é ativado se a chave secreta estiver configurada no servidor.
// A chave nunca vai para o navegador nem para o repositório (.env fica no .gitignore).
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;
