(() => {
  "use strict";
  const scheme=matchMedia("(prefers-color-scheme: dark)");
  let choice;
  try { choice=localStorage.getItem("mat-b:theme"); } catch {}
  function apply() {
    const dark=choice ? choice==="dark" : scheme.matches;
    document.documentElement.dataset.theme=dark ? "dark" : "light";
    const button=document.getElementById("theme-toggle");
    if(button){
      const label=dark ? "Switch to light theme" : "Switch to dark theme";
      button.title=button.ariaLabel=window.PortfolioLocale?.t(label) ?? label;
    }
  }
  document.addEventListener("portfolio-languagechange",apply);
  apply(); scheme.addEventListener("change",apply);
  document.addEventListener("DOMContentLoaded",()=>{
    const button=document.getElementById("theme-toggle");
    button.hidden=false; apply();
    button.onclick=()=>{
      choice=document.documentElement.dataset.theme==="dark" ? "light":"dark";
      try { localStorage.setItem("mat-b:theme",choice); } catch {}
      apply();
    };
  });
})();
