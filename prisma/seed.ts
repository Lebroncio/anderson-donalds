/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-explicit-any */
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const prismaClient = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Marca própria (fictícia): nomes, descrições e ilustrações em public/marca/,
// desenhadas por scripts/gerar-marca.py. Nada de marcas de terceiros.
const BRAND_ASSETS = "/marca/";

const menu = [
  {
    category: "Combos",
    products: [
      {
        name: "Combo Duplo da Casa",
        description:
          "Dois hambúrgueres de carne bovina, queijo cheddar, alface, tomate e molho da casa no pão com gergelim. Acompanha batata média e refrigerante.",
        price: 39.9,
        image: "combo-duplo.svg",
        ingredients: ["Pão com gergelim", "2 hambúrgueres bovinos", "Queijo cheddar", "Alface", "Tomate", "Molho da casa"],
      },
      {
        name: "Combo Bacon Crocante",
        description:
          "Hambúrguer bovino, bacon crocante, cheddar cremoso e cebola caramelizada no pão brioche. Acompanha batata média e refrigerante.",
        price: 41.5,
        image: "combo-bacon.svg",
        ingredients: ["Pão brioche", "Hambúrguer bovino", "Bacon crocante", "Cheddar cremoso", "Cebola caramelizada"],
      },
      {
        name: "Combo Frango Crispy",
        description:
          "Filé de frango empanado e crocante, maionese de ervas, alface e tomate no pão brioche. Acompanha batata média e refrigerante.",
        price: 39.9,
        image: "combo-frango.svg",
        ingredients: ["Pão brioche", "Filé de frango empanado", "Maionese de ervas", "Alface", "Tomate"],
      },
      {
        name: "Combo Cheddar Melt",
        description:
          "Hambúrguer bovino coberto com muito cheddar derretido e cebola na chapa no pão australiano. Acompanha batata média e refrigerante.",
        price: 36.2,
        image: "combo-cheddar.svg",
        ingredients: ["Pão australiano", "Hambúrguer bovino", "Cheddar derretido", "Cebola na chapa"],
      },
    ],
  },
  {
    category: "Lanches",
    products: [
      {
        name: "Clássico da Casa",
        description:
          "Dois hambúrgueres de carne bovina, alface, queijo, picles, cebola e o molho da casa no pão com gergelim.",
        price: 29.9,
        image: "lanche-classico.svg",
        ingredients: ["Pão com gergelim", "2 hambúrgueres bovinos", "Alface", "Queijo", "Picles", "Cebola", "Molho da casa"],
      },
      {
        name: "Duplo Cheddar",
        description: "Dois hambúrgueres grandes, duas fatias de cheddar, cebola, picles, ketchup e mostarda.",
        price: 31.5,
        image: "lanche-duplo.svg",
        ingredients: ["Pão com gergelim", "2 hambúrgueres grandes", "2 fatias de cheddar", "Cebola", "Picles", "Ketchup", "Mostarda"],
      },
      {
        name: "Cheddar Melt",
        description: "Hambúrguer bovino, cheddar cremoso e cebola na chapa no pão australiano.",
        price: 26.9,
        image: "lanche-cheddar.svg",
        ingredients: ["Pão australiano", "Hambúrguer bovino", "Cheddar cremoso", "Cebola na chapa"],
      },
      {
        name: "Bacon Supremo",
        description: "Hambúrguer bovino, bacon em fatias, queijo, alface, tomate e maionese no pão brioche.",
        price: 28.9,
        image: "lanche-bacon.svg",
        ingredients: ["Pão brioche", "Hambúrguer bovino", "Bacon", "Queijo", "Alface", "Tomate", "Maionese"],
      },
    ],
  },
  {
    category: "Fritas",
    products: [
      { name: "Batata Frita Grande", description: "Batata frita crocante e sequinha, porção grande.", price: 10.9, image: "fritas-grande.svg", ingredients: [] },
      { name: "Batata Frita Média", description: "Batata frita crocante e sequinha, porção média.", price: 9.9, image: "fritas-media.svg", ingredients: [] },
      { name: "Batata Frita Pequena", description: "Batata frita crocante e sequinha, porção pequena.", price: 5.9, image: "fritas-pequena.svg", ingredients: [] },
    ],
  },
  {
    category: "Bebidas",
    products: [
      { name: "Refrigerante de Cola", description: "Refrigerante sabor cola, 500 ml, bem gelado.", price: 5.9, image: "refri-cola.svg", ingredients: [] },
      { name: "Refrigerante de Laranja", description: "Refrigerante sabor laranja, 500 ml, bem gelado.", price: 5.9, image: "refri-laranja.svg", ingredients: [] },
      { name: "Água Mineral", description: "Água mineral sem gás, 500 ml.", price: 2.9, image: "agua.svg", ingredients: [] },
    ],
  },
  {
    category: "Sobremesas",
    products: [
      { name: "Casquinha de Baunilha", description: "Sorvete de baunilha na casquinha crocante.", price: 3.9, image: "casquinha-baunilha.svg", ingredients: [] },
      { name: "Casquinha de Chocolate", description: "Sorvete de chocolate na casquinha crocante.", price: 3.9, image: "casquinha-chocolate.svg", ingredients: [] },
      { name: "Casquinha Mista", description: "Sorvete de baunilha e chocolate na casquinha crocante.", price: 2.9, image: "casquinha-mista.svg", ingredients: [] },
    ],
  },
];

const main = async () => {
  // O seed roda a cada deploy e não pode apagar pedidos de clientes:
  // só recria os dados se o banco estiver vazio, se ainda tiver o cardápio
  // antigo (antes da marca própria) ou se SEED_RESET=1.
  const current = await prismaClient.restaurant.findFirst();
  const hasCurrentBrand = current?.avatarImageUrl?.startsWith(BRAND_ASSETS);
  if (current && hasCurrentBrand && process.env.SEED_RESET !== "1") {
    console.log("Seed ignorado: o banco já tem o cardápio atual.");
    return;
  }
  await prismaClient.$transaction(async (tx: any) => {
    await tx.restaurant.deleteMany();
    const restaurant = await tx.restaurant.create({
      data: {
        name: "Anderson Donalds",
        slug: "anderson-donalds",
        description: "Hambúrgueres artesanais, rápidos e saborosos",
        avatarImageUrl: `${BRAND_ASSETS}logo.svg`,
        coverImageUrl: `${BRAND_ASSETS}capa.svg`,
      },
    });
    for (const section of menu) {
      const category = await tx.menuCategory.create({
        data: { name: section.category, restaurantId: restaurant.id },
      });
      await tx.product.createMany({
        data: section.products.map(({ image, ...product }) => ({
          ...product,
          imageUrl: `${BRAND_ASSETS}${image}`,
          menuCategoryId: category.id,
          restaurantId: restaurant.id,
        })),
      });
    }
  });
  console.log("Seed concluído: cardápio da marca própria criado.");
};

main()
  .catch((e) => {
    throw e;
  })
  .finally(async () => {
    await prismaClient.$disconnect();
  });
