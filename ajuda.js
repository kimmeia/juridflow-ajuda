// Central de Ajuda do JuridFlow: índice da página, perguntas que abrem pelo endereço,
// busca em todos os artigos e imagem ampliada. Copiado para previa/ pelo site/montar.mjs.
// A lista da busca vem de busca.js (window.BUSCA), gerado junto.
(function () {
  const raiz = document.documentElement.dataset.raiz || "";

  // Índice da página (lateral no computador, recolhido no celular), a partir dos títulos.
  const secoes = [...document.querySelectorAll(".artigo h2[id]")];
  document.querySelectorAll("[data-indice]").forEach((lista) => {
    lista.innerHTML = secoes.map((h) => `<li><a href="#${h.id}">${h.textContent}</a></li>`).join("");
  });
  const linksLaterais = [...document.querySelectorAll(".indice a")];
  if (secoes.length && "IntersectionObserver" in window) {
    const visiveis = new Set();
    const obs = new IntersectionObserver(
      (itens) => {
        itens.forEach((i) => (i.isIntersecting ? visiveis.add(i.target.id) : visiveis.delete(i.target.id)));
        const atual = secoes.find((h) => visiveis.has(h.id));
        if (atual) linksLaterais.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + atual.id)));
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    secoes.forEach((h) => obs.observe(h));
  }

  // Pergunta ou seção recolhida aberta pelo link (#quanto-custa, #deu-algo-errado, índice, busca):
  // abre o <details> do alvo e os que estão por fora dele.
  function abrirPerguntaDoEndereco() {
    if (!location.hash) return;
    const alvo = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    for (let d = alvo && alvo.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
  }
  window.addEventListener("hashchange", abrirPerguntaDoEndereco);
  // Clique de novo no mesmo link do índice não muda o endereço (não há «hashchange»): reabre do mesmo jeito.
  document.addEventListener("click", (e) => {
    if (e.target.closest('a[href^="#"]')) setTimeout(abrirPerguntaDoEndereco, 0);
  });
  abrirPerguntaDoEndereco();

  // Busca em todos os artigos.
  const itens = window.BUSCA || [];
  const semAcento = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const campo = document.getElementById("q");
  const caixa = document.getElementById("resultados");
  let marcado = -1;
  function mostrar(lista, termo) {
    marcado = -1;
    if (!termo) {
      caixa.hidden = true;
      caixa.innerHTML = "";
      return;
    }
    caixa.hidden = false;
    caixa.innerHTML = lista.length
      ? lista
          .slice(0, 8)
          .map((r) => `<li><a role="option" href="${raiz}${r.url}">${esc(r.titulo)}<span>${esc(r.onde)} · ${esc(r.artigo)}</span></a></li>`)
          .join("")
      : `<li class="vazio">Nada encontrado. Tente outra palavra.</li>`;
  }
  if (campo && caixa) {
    campo.addEventListener("input", () => {
      const termo = semAcento(campo.value.trim());
      if (termo.length < 2) return mostrar([], "");
      const palavras = termo.split(/\s+/);
      const achados = itens
        .map((r) => {
          const t = semAcento(r.titulo);
          const x = semAcento(r.titulo + " " + r.texto);
          if (!palavras.every((p) => x.includes(p))) return null;
          const peso = palavras.filter((p) => t.includes(p)).length * 2 + (r.onde === "Artigo" ? 1 : 0);
          return { ...r, peso };
        })
        .filter(Boolean)
        .sort((a, b) => b.peso - a.peso);
      mostrar(achados, termo);
    });
    campo.addEventListener("keydown", (e) => {
      const links = [...caixa.querySelectorAll("a")];
      if (e.key === "Escape") {
        mostrar([], "");
        return;
      }
      if (!links.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        marcado = (marcado + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        links.forEach((a, i) => a.setAttribute("aria-selected", String(i === marcado)));
      } else if (e.key === "Enter") {
        e.preventDefault();
        (links[marcado] || links[0]).click();
      }
    });
    caixa.addEventListener("click", (e) => {
      if (!e.target.closest("a")) return;
      mostrar([], "");
      campo.value = "";
      setTimeout(abrirPerguntaDoEndereco, 0);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".busca")) mostrar([], "");
    });
  }

  // Ampliar imagem. Fecha no botão, fora da imagem e na própria imagem
  // (alguns prints têm um «Fechar» que confunde).
  const zoom = document.getElementById("zoom");
  if (zoom) {
    const zoomImg = zoom.querySelector("img");
    document.querySelectorAll(".foto").forEach((b) =>
      b.addEventListener("click", () => {
        const img = b.querySelector("img");
        zoomImg.src = img.src;
        zoomImg.alt = img.alt;
        zoom.showModal();
      }),
    );
    zoom.addEventListener("click", (e) => {
      if (e.target === zoom || e.target === zoomImg || e.target.hasAttribute("data-fechar")) zoom.close();
    });
  }
})();
