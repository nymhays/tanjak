// Floor layout: columns (left to right) -> rows (top to bottom) -> room numbers.
// Two numbers in the same row are shown side by side.
const layout = [
  [[4], [5], [6]],
  [[2], [3], [1]],
  [[11, 12], [13], [15], [16], [17]],
  [[19], [20], [10]],
];

// Statuses in click order; the first one is the default.
const statuses = [
  { key: "available", label: "Available" },
  { key: "occupied", label: "Occupied" },
  { key: "booked", label: "Booked" },
];

// Kept in memory only for now, so it is lost on refresh.
const roomDetails = {}; // room number -> { guestName, roomInfo, checkIn, checkOut }
let editMode = false;
let selectedRoom = null;

const ui = {
  edit: document.getElementById("edit"),
  message: document.getElementById("message"),
  form: document.getElementById("details"),
  guestName: document.getElementById("guest-name"),
  roomInfo: document.getElementById("room-info"),
  checkIn: document.getElementById("check-in"),
  checkOut: document.getElementById("check-out"),
  save: document.getElementById("save"),
  clear: document.getElementById("clear"),
};

const fieldNames = ["guestName", "roomInfo", "checkIn", "checkOut"];

function createElement(className, text, tag = "div") {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function setStatus(room, index) {
  const { key, label } = statuses[index];
  room.dataset.status = key;
  statuses.forEach((s) => room.classList.toggle(s.key, s.key === key));
  room.querySelector(".room-status").textContent = label;
}

function nextStatus(room) {
  const current = statuses.findIndex((s) => s.key === room.dataset.status);
  setStatus(room, (current + 1) % statuses.length);
}

// Fields are readable once a room is selected, and editable only in edit mode.
function updateControls() {
  const selected = selectedRoom !== null;
  fieldNames.forEach((name) => {
    ui[name].disabled = !selected;
    ui[name].readOnly = !editMode;
  });
  ui.save.disabled = ui.clear.disabled = !(editMode && selected);
}

function selectRoom(room) {
  selectedRoom?.classList.remove("selected");
  selectedRoom = room;
  room?.classList.add("selected");

  const details = room ? roomDetails[room.dataset.room] : undefined;
  ui.form.reset(); // also discards half-typed dates
  fieldNames.forEach((name) => {
    ui[name].value = details?.[name] ?? "";
  });
  ui.message.textContent = room
    ? `${editMode ? "Editing" : "Viewing"} room ${room.dataset.room}`
    : editMode ? "Select a room to edit" : "";
  updateControls();
}

// Normal mode: a click shows the room's details, read-only.
// Edit mode: the first click selects; clicking the selected room changes its status.
function handleRoomClick(room) {
  if (room !== selectedRoom) {
    selectRoom(room);
  } else if (editMode) {
    nextStatus(room);
  }
}

function toggleEditMode() {
  editMode = !editMode;
  document.body.classList.toggle("editing", editMode);
  ui.edit.textContent = editMode ? "Done" : "Edit";
  ui.edit.setAttribute("aria-pressed", editMode);
  selectRoom(null);
}

// Returns a message if the dates cannot be saved, otherwise an empty string.
function dateError() {
  if (ui.checkIn.validity.badInput || ui.checkOut.validity.badInput) {
    return "Complete both the date and the time";
  }
  const checkIn = ui.checkIn.value;
  const checkOut = ui.checkOut.value;
  return checkIn && checkOut && checkOut <= checkIn
    ? "Check-out must be after check-in"
    : "";
}

function saveDetails(event) {
  event.preventDefault();
  if (!editMode || !selectedRoom) return;

  const error = dateError();
  if (error) {
    ui.message.textContent = `Not saved: ${error}`;
    return;
  }

  const number = selectedRoom.dataset.room;
  roomDetails[number] = Object.fromEntries(
    fieldNames.map((name) => [name, ui[name].value.trim()])
  );
  ui.message.textContent = `Saved room ${number}`;
}

// Empties the fields only; press Save to keep them empty.
function clearFields() {
  ui.form.reset();
  fieldNames.forEach((name) => {
    ui[name].value = "";
  });
  ui.guestName.focus();
}

function createRoom(number) {
  const room = createElement("room", undefined, "button");
  room.type = "button";
  room.dataset.room = number;
  room.append(
    createElement("room-label", "Room", "span"),
    createElement("room-number", number, "span"),
    createElement("room-status", "", "span")
  );
  setStatus(room, 0);
  room.addEventListener("click", () => handleRoomClick(room));
  return room;
}

function renderLegend() {
  const legend = document.getElementById("legend");

  statuses.forEach(({ key, label }) => {
    const item = createElement("legend-item");
    item.append(createElement(`swatch ${key}`), label);
    legend.append(item);
  });
}

function renderFloor() {
  const floor = document.getElementById("floor");

  layout.forEach((rows) => {
    const column = createElement("column");

    rows.forEach((roomNumbers) => {
      const row = createElement("row");
      row.append(...roomNumbers.map(createRoom));
      column.append(row);
    });

    floor.append(column);
  });
}

ui.edit.addEventListener("click", toggleEditMode);
ui.form.noValidate = true; // errors are shown in our own message
ui.form.addEventListener("submit", saveDetails);
ui.clear.addEventListener("click", clearFields);

renderLegend();
renderFloor();
