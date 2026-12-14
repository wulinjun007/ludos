// Charts page: filter the game list by text, mechanic and chart. Everything is already in the HTML.
{
  const q = document.getElementById("cq");
  const m = document.getElementById("cm");
  const seg = document.getElementById("clist");
  const list = document.getElementById("glist");
  const count = document.getElementById("ccount");
  const empty = document.getElementById("cempty");
  if (q && m && seg && list) {
    const items = [...list.querySelectorAll(".gitem")];
    let listFilter = "";

    const apply = () => {
      const text = q.value.trim().toLowerCase();
      const mech = m.value;
      let shown = 0;
      for (const el of items) {
        const ok =
          (!text || el.dataset.search.includes(text)) &&
          (!mech || el.dataset.m.split(" ").includes(mech)) &&
          (!listFilter || listFilter.split(" ").every((w) => el.dataset.lists.split(" ").includes(w)));
        el.hidden = !ok;
        if (ok) shown += 1;
      }
      count.textContent = `显示 ${shown} 个，一共 ${items.length} 个`;
      empty.hidden = shown > 0;
    };

    q.addEventListener("input", apply);
    m.addEventListener("change", apply);
    for (const b of seg.querySelectorAll("[data-list]")) {
      b.addEventListener("click", () => {
        listFilter = b.dataset.list;
        for (const x of seg.querySelectorAll("[data-list]")) x.classList.toggle("is-on", x === b);
        apply();
      });
    }

    apply();

    // Arriving from a mechanic page (#app-123) should open that game and scroll to it.
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (target) {
      target.open = true;
      const details = target.querySelector("details");
      if (details) details.open = true;
      requestAnimationFrame(() => target.scrollIntoView({ block: "center" }));
    }
  }
}
