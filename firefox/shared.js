// Shared utilities and constants

const colorMap = {
  blue: '#4A90E2',
  yellow: '#F5A623',
  red: '#D0021B',
  green: '#7ED321',
  purple: '#9013FE',
  orange: '#F5A623',
  pink: '#F78DA7',
  cyan: '#50E3C2',
  gray: '#9B9B9B'
};

const availableColors = ['blue', 'yellow', 'red', 'green', 'purple', 'orange', 'pink', 'cyan', 'gray'];

let editingIndex = null;
let draggedRuleIndex = null;

function selectUnusedColor() {
  browser.storage.local.get("groups").then(({ groups = [] }) => {
    const usedColors = groups.map(g => g.color);
    const unusedColor = availableColors.find(color => !usedColors.includes(color));
    
    const colorSelect = document.getElementById("color");
    if (unusedColor && colorSelect) {
      colorSelect.value = unusedColor;
    }
  });
}

async function refreshList(listElementId) {
  const { groups = [] } = await browser.storage.local.get("groups");
  const list = document.getElementById(listElementId);
  list.innerHTML = "";
  
  if (groups.length === 0) {
    const emptyDiv = document.createElement("div");
    emptyDiv.className = "empty-message";
    emptyDiv.textContent = 'No rules configured yet' + 
      (listElementId === 'groupList' ? '. Add one below!' : '');
    list.appendChild(emptyDiv);
    return;
  }
  
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const li = document.createElement("li");
    li.draggable = true;
    li.style.cursor = "grab";
    li.addEventListener("dragstart", event => {
      draggedRuleIndex = i;
      li.style.opacity = "0.5";
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(i));
    });
    li.addEventListener("dragend", () => {
      li.style.opacity = "";
      draggedRuleIndex = null;
      list.querySelectorAll(".drag-over").forEach(item => item.classList.remove("drag-over"));
    });
    li.addEventListener("dragover", event => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      list.querySelectorAll(".drag-over").forEach(item => item.classList.remove("drag-over"));
      if (draggedRuleIndex !== i) li.classList.add("drag-over");
    });
    li.addEventListener("drop", event => {
      event.preventDefault();
      list.querySelectorAll(".drag-over").forEach(item => item.classList.remove("drag-over"));
      const fromIndex = Number(event.dataTransfer.getData("text/plain"));
      if (!Number.isInteger(fromIndex) || fromIndex === i) return;
      reorderRule(fromIndex, i, listElementId);
    });
    
    const colorIndicator = document.createElement("span");
    colorIndicator.className = "color-indicator";
    colorIndicator.style.backgroundColor = colorMap[g.color] || colorMap.blue;
    
    const infoDiv = document.createElement("div");
    infoDiv.className = "group-info";
    
    const nameDiv = document.createElement("div");
    nameDiv.className = "group-name";
    nameDiv.appendChild(colorIndicator.cloneNode(true));
    nameDiv.appendChild(document.createTextNode(g.name));
    
    const patternDiv = document.createElement("div");
    patternDiv.className = "group-pattern";
    patternDiv.textContent = getRulePatterns(g).join(' | ');
    
    infoDiv.appendChild(nameDiv);
    infoDiv.appendChild(patternDiv);
    
    const buttonContainer = document.createElement("div");
    buttonContainer.style.display = "flex";
    buttonContainer.style.gap = "8px";
    
    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "✎"; // Pen icon
    editBtn.title = "Edit rule";
    editBtn.onclick = () => startEdit(i, g);
    
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕"; // X icon
    deleteBtn.title = "Delete rule";
    deleteBtn.onclick = () => deleteRule(i, g.name, listElementId);

    buttonContainer.appendChild(editBtn);
    buttonContainer.appendChild(deleteBtn);
    
    li.appendChild(infoDiv);
    li.appendChild(buttonContainer);
    list.appendChild(li);
  }
  
  // Update color picker to select unused color when not editing
  if (editingIndex === null) {
    selectUnusedColor();
  }
}

function startEdit(index, rule) {
  editingIndex = index;
  document.getElementById("name").value = rule.name;
  setPatternFields(getRulePatterns(rule));
  document.getElementById("color").value = rule.color;
  document.getElementById("submitBtn").textContent = "Update Rule";
  document.getElementById("cancelBtn").style.display = "inline-block";
  document.getElementById("name").focus();
  
  // Scroll to form if on options page
  const formTitle = document.getElementById("groupFormTitle");
  if (formTitle) {
    formTitle.textContent = "Edit Rule";
    document.querySelector('.section:last-child').scrollIntoView({ behavior: 'smooth' });
  }
}

async function deleteRule(index, name, listElementId) {
  const shouldDelete = window.confirm ? confirm(`Delete rule "${name}"?`) : true;
  if (!shouldDelete) return;
  
  const { groups = [] } = await browser.storage.local.get("groups");
  groups.splice(index, 1);
  await browser.storage.local.set({ groups });
  refreshList(listElementId);
}

async function reorderRule(fromIndex, toIndex, listElementId) {
  const { groups = [] } = await browser.storage.local.get("groups");
  if (
    fromIndex < 0 || fromIndex >= groups.length ||
    toIndex < 0 || toIndex >= groups.length ||
    fromIndex === toIndex
  ) return;

  const [rule] = groups.splice(fromIndex, 1);
  groups.splice(toIndex, 0, rule);
  await browser.storage.local.set({ groups });

  if (editingIndex !== null) {
    if (editingIndex === fromIndex) {
      editingIndex = toIndex;
    } else if (fromIndex < editingIndex && editingIndex <= toIndex) {
      editingIndex--;
    } else if (toIndex <= editingIndex && editingIndex < fromIndex) {
      editingIndex++;
    }
  }

  await browser.runtime.sendMessage({
    action: "applyRulesToAllTabs"
  });
  refreshList(listElementId);
}

function getRulePatterns(rule) {
  if (Array.isArray(rule.patterns)) {
    return rule.patterns.filter(pattern => typeof pattern === "string" && pattern.trim());
  }
  return rule.pattern ? [rule.pattern] : [];
}

function getPatternFields() {
  return Array.from(document.querySelectorAll("#patternFields input"))
    .map(input => input.value.trim())
    .filter(Boolean);
}

function updatePatternRemoveButtons() {
  const rows = document.querySelectorAll("#patternFields .pattern-row");
  rows.forEach(row => {
    row.querySelector(".pattern-remove-btn").disabled = rows.length === 1;
  });
}

function addPatternField(value = "", shouldFocus = false) {
  const fields = document.getElementById("patternFields");
  if (!fields) return;

  const row = document.createElement("div");
  row.className = "pattern-row";

  const input = document.createElement("input");
  input.className = "pattern-input";
  input.placeholder = "*.domain.com/*";
  input.value = value;
  input.required = true;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "pattern-remove-btn";
  removeButton.textContent = "−";
  removeButton.title = "Remove pattern";
  removeButton.addEventListener("click", () => {
    if (fields.children.length > 1) {
      row.remove();
      updatePatternRemoveButtons();
    }
  });

  row.appendChild(input);
  row.appendChild(removeButton);
  fields.appendChild(row);
  updatePatternRemoveButtons();

  if (shouldFocus) input.focus();
}

function setPatternFields(patterns) {
  const fields = document.getElementById("patternFields");
  if (!fields) return;

  fields.innerHTML = "";
  (patterns.length ? patterns : [""]).forEach(pattern => addPatternField(pattern));
}

function cancelEdit() {
  editingIndex = null;
  document.getElementById("groupForm").reset();
  setPatternFields([""]);
  document.getElementById("submitBtn").textContent = "Add Rule";
  document.getElementById("cancelBtn").style.display = "none";
  
  const formTitle = document.getElementById("groupFormTitle");
  if (formTitle) {
    formTitle.textContent = "Add New Rule";
  }
  
  // Select an unused color for the next rule
  selectUnusedColor();
}

async function handleFormSubmit(e, listElementId) {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const patterns = getPatternFields();
  const color = document.getElementById("color").value;

  if (!name || patterns.length === 0) {
    alert("Please fill in both name and at least one pattern");
    return;
  }

  const { groups = [] } = await browser.storage.local.get("groups");
  
  if (editingIndex !== null) {
    // Update existing rule
    const oldRule = groups[editingIndex];
    const colorChanged = oldRule.color !== color;
    const patternChanged = JSON.stringify(getRulePatterns(oldRule)) !== JSON.stringify(patterns);
    
    groups[editingIndex] = { name, patterns, color };
    await browser.storage.local.set({ groups });
    
    // If color changed, update the existing group's color
    if (colorChanged) {
      await browser.runtime.sendMessage({
        action: "updateGroupColor",
        groupName: name,
        newColor: color
      });
    }
    
    // If pattern changed, ungroup tabs that no longer match
    if (patternChanged) {
      await browser.runtime.sendMessage({
        action: "ungroupMismatchedTabs",
        groupName: name,
        newPatterns: patterns
      });
      // Then apply the new pattern to all tabs
      await browser.runtime.sendMessage({
        action: "applyRulesToAllTabs"
      });
    }
    
    editingIndex = null;
  } else {
    // Check for duplicate names when adding
    if (groups.some(g => g.name.toLowerCase() === name.toLowerCase())) {
      alert(`A rule named "${name}" already exists`);
      return;
    }
    groups.push({ name, patterns, color });
    await browser.storage.local.set({ groups });
    
    // Apply new rule to all existing tabs
    await browser.runtime.sendMessage({
      action: "applyRulesToAllTabs"
    });
  }

  e.target.reset();
  setPatternFields([""]);
  document.getElementById("submitBtn").textContent = "Add Rule";
  document.getElementById("cancelBtn").style.display = "none";
  
  const formTitle = document.getElementById("groupFormTitle");
  if (formTitle) {
    formTitle.textContent = "Add New Rule";
  }
  
  refreshList(listElementId);
}

document.getElementById("addPatternBtn")?.addEventListener("click", () => {
  addPatternField("", true);
});

setPatternFields([""]);
