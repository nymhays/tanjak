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

function createElement(className, text, tag = "div") {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function setStatus(room, index) {
  const { key, label } = statuses[index];
  room.dataset.status = key;
  room.className = `room ${key}`;
  room.querySelector(".room-status").textContent = label;
}

function nextStatus(room) {
  const current = statuses.findIndex((s) => s.key === room.dataset.status);
  setStatus(room, (current + 1) % statuses.length);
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
  room.addEventListener("click", () => nextStatus(room));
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

renderLegend();
renderFloor();
