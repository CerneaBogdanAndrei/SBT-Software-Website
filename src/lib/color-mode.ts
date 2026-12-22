const storageKey = "mod-culoare";

export const colorModeScript = `(function(){var m;try{m=localStorage.getItem("${storageKey}")}catch(e){}if(m!=="dark"&&m!=="light")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.mode=m})()`;

export function toggleColorMode(): void {
  const { dataset } = document.documentElement;
  dataset.mode = dataset.mode === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(storageKey, dataset.mode);
  } catch {
    return;
  }
}
