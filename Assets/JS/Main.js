
/* SGMS - Shared JavaScript
   Shared helpers used by the system modules.
*/
"use strict";

window.SGMS = {
    showMessage(container, message, type = "success") {
        if (!container) return;
        let box = container.querySelector(":scope > .sgms-feedback");
        if (!box) {
            box = document.createElement("p");
            box.className = "sgms-feedback";
            box.setAttribute("role", "status");
            box.setAttribute("aria-live", "polite");
            box.style.cssText = "margin:16px 0;padding:12px 14px;border-radius:6px;font-size:14px;line-height:1.5;";
            container.prepend(box);
        }
        box.textContent = message;
        box.style.background = type === "error" ? "#FEE2E2" : "#DCFCE7";
        box.style.color = type === "error" ? "#991B1B" : "#166534";
        box.style.borderLeft = type === "error" ? "4px solid #DC2626" : "4px solid #1D9E75";
    },

    addTableSearch(table, placeholder = "Search this table...") {
        if (!table || table.dataset.searchReady === "true") return;
        table.dataset.searchReady = "true";
        const search = document.createElement("input");
        search.type = "search";
        search.placeholder = placeholder;
        search.setAttribute("aria-label", placeholder);
        search.style.cssText = "box-sizing:border-box;width:min(100%,360px);padding:10px 12px;margin:0 0 14px;border:1px solid #CBD5E1;border-radius:6px;font:inherit;";
        table.parentElement.insertBefore(search, table);
        search.addEventListener("input", () => {
            const query = search.value.trim().toLowerCase();
            table.querySelectorAll("tbody tr").forEach(row => {
                row.hidden = !row.textContent.toLowerCase().includes(query);
            });
        });
    }
};

/* Homepage mobile menu: this button is created only when the page has a main nav. */
document.addEventListener("DOMContentLoaded", () => {
    const nav = document.querySelector(".main-nav");
    const list = nav?.querySelector(".nav-list");
    if (!nav || !list) return;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "sgms-menu-toggle";
    toggle.textContent = "☰";
    toggle.setAttribute("aria-label", "Open navigation menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.style.cssText = "display:none;background:#0C447C;color:white;border:0;border-radius:5px;padding:8px 12px;font-size:24px;cursor:pointer;margin:8px 0;";
    nav.insertBefore(toggle, list);

    const style = document.createElement("style");
    style.textContent = `
      @media(max-width:600px){
        .sgms-menu-toggle{display:block!important}
        .main-nav .nav-list{display:none;flex-direction:column;align-items:flex-start;padding:12px 0}
        .main-nav .nav-list.sgms-menu-open{display:flex}
      }`;
    document.head.appendChild(style);

    toggle.addEventListener("click", () => {
        const open = list.classList.toggle("sgms-menu-open");
        toggle.textContent = open ? "✕" : "☰";
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });
});

