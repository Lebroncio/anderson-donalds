# Teste de ponta a ponta do pedido (precisa do app rodando em http://localhost:3000)
# pip install playwright && playwright install chromium && python tests/e2e_pedido.py
import re
from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:3000"
CPF = "529.982.247-25"  # CPF fictício válido usado em testes

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 390, "height": 844})
    page.goto(BASE + "/")
    expect(page).to_have_url(re.compile(r"/anderson-donalds$"))
    expect(page.get_by_text("Seja bem-vindo!")).to_be_visible()
    page.screenshot(path="tests/prints/01-boas-vindas.png")

    page.get_by_role("link", name="Para levar").click()
    expect(page.get_by_text("Combos").first).to_be_visible()
    page.screenshot(path="tests/prints/02-cardapio.png")

    page.get_by_role("link", name=re.compile("McOferta Média Big Mac Duplo")).click()
    expect(page.get_by_role("heading", name="McOferta Média Big Mac Duplo")).to_be_visible()
    page.get_by_role("button", name="Aumentar quantidade").click()
    page.screenshot(path="tests/prints/03-produto.png")
    page.get_by_role("button", name="Adicionar à sacola").click()
    expect(page.get_by_role("heading", name="Sacola")).to_be_visible()
    expect(page.get_by_text(re.compile(r"R\$\s79,80")).first).to_be_visible()
    page.screenshot(path="tests/prints/04-sacola.png")

    page.get_by_role("button", name="Finalizar pedido").click()
    page.get_by_placeholder("Digite seu nome...").fill("Cliente Teste")
    page.get_by_placeholder("Digite seu CPF...").fill("11111111111")
    page.get_by_role("button", name="Finalizar", exact=True).click()
    expect(page.get_by_text("CPF inválido.")).to_be_visible()
    print("ok: CPF inválido bloqueado no formulário")

    page.get_by_placeholder("Digite seu CPF...").fill("")
    page.get_by_placeholder("Digite seu CPF...").type(CPF.replace(".", "").replace("-", ""))
    page.screenshot(path="tests/prints/05-finalizar.png")
    page.get_by_role("button", name="Finalizar", exact=True).click()

    expect(page).to_have_url(re.compile(r"/anderson-donalds/orders$"), timeout=15000)
    expect(page.get_by_text("Meus pedidos")).to_be_visible()
    expect(page.get_by_text("Pendente").first).to_be_visible()
    expect(page.get_by_text("529.***.***-25")).to_be_visible()
    page.screenshot(path="tests/prints/06-meus-pedidos.png")
    assert "52998224725" not in page.url
    print("ok: pedido criado, CPF fora da URL e mascarado na tela")
    b.close()
