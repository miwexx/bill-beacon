/* Load after about-legal.js. Stops the Settings sheet from flashing back on screen after a swipe-back. */
(() => {
  "use strict";
  if (window.BillBeaconSettingsSwipeFix) return;
  if (typeof window.openSettingsSection !== "function" ||
      typeof window.closeSettingsSectionSheet !== "function") return;
  const IDS = ["bbSettingsSectionSheet", "bbSettingsSectionContainer"];
  const swiping = () => Boolean(document.querySelector("[data-bb-drag-preview]"));
  const hide = () => {
    for (const id of IDS) document.getElementById(id)?.style.setProperty("visibility", "hidden", "important");
  };
  const reveal = () => {
    for (const id of IDS) document.getElementById(id)?.style.removeProperty("visibility");
  };
  const previousOpen = window.openSettingsSection;
  const previousClose = window.closeSettingsSectionSheet;
  window.openSettingsSection = function () {
    reveal();
    return previousOpen.apply(this, arguments);
  };
  window.closeSettingsSectionSheet = function () {
    const sheet = document.getElementById("bbSettingsSectionSheet");
    const isDocument = Boolean(sheet?.classList.contains("bb-about-document-sheet"));
    const fromSwipe = swiping();
    const result = previousClose.apply(this, arguments);
    if (fromSwipe && !isDocument) hide();
    return result;
  };
  window.BillBeaconSettingsSwipeFix = {version: 1};
})();
