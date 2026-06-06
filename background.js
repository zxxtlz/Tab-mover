browser.commands.onCommand.addListener(async (command) => {
  // Get the current active tab
  const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!activeTab) return;

  // Get all tabs in the current window
  const allTabs = await browser.tabs.query({ currentWindow: true });

  // Separate pinned and unpinned tabs (they can't cross each other)
  const pinnedTabs = allTabs.filter(t => t.pinned);
  const unpinnedTabs = allTabs.filter(t => !t.pinned);

  const isPinned = activeTab.pinned;
  const group = isPinned ? pinnedTabs : unpinnedTabs;
  const currentIndexInGroup = group.findIndex(t => t.id === activeTab.id);

  let targetIndex; // absolute index in the full tab bar

  if (command === "move-tab-left") {
    if (currentIndexInGroup <= 0) return; // already at the start of its group
    targetIndex = group[currentIndexInGroup - 1].index;
  } else if (command === "move-tab-right") {
    if (currentIndexInGroup >= group.length - 1) return; // already at the end
    targetIndex = group[currentIndexInGroup + 1].index;
  } else if (command === "move-tab-start") {
    targetIndex = group[0].index;
  } else if (command === "move-tab-end") {
    targetIndex = group[group.length - 1].index;
  }

  if (targetIndex !== undefined) {
    await browser.tabs.move(activeTab.id, { index: targetIndex });
  }
});
