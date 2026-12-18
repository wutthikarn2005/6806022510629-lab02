
// หน้าจอ: DOM และ event (CP5–CP6)
import type { Equipment } from "../types";

import { loadItems, saveItems } from "../data/store";

import {
  listAvailable,
  borrowItem,
  returnItem,
  addItem,
  removeItem
} from "../domain/borrowRules";

// ผู้ใช้งานระบบ
const USER_ID = "ก้อง";

// ตรวจสอบ element ในหน้าเว็บ
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) {
  throw new Error("ไม่พบรายการอุปกรณ์");
}

if (!(summary instanceof HTMLParagraphElement)) {
  throw new Error("ไม่พบ summary");
}

if (!(message instanceof HTMLParagraphElement)) {
  throw new Error("ไม่พบ message");
}

if (!(form instanceof HTMLFormElement)) {
  throw new Error("ไม่พบฟอร์มเพิ่มอุปกรณ์");
}

if (!(input instanceof HTMLInputElement)) {
  throw new Error("ไม่พบช่องกรอกชื่ออุปกรณ์");
}

// ข้อมูลอุปกรณ์
let items: Equipment[] = loadItems();

// แสดงข้อความแจ้งเตือน
const showMessage = (
  text: string,
  kind: "error" | "info" = "error"
): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// CP5: แสดงรายการอุปกรณ์
const render = (current: readonly Equipment[]): void => {
  list.replaceChildren();

  const available = listAvailable(current);

  summary.textContent =
    `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${available.length}`;

  for (const item of current) {
    const li = document.createElement("li");

    const span = document.createElement("span");

    const statusText =
      item.status === "available"
        ? "ว่าง"
        : `${item.borrowedBy ?? "ไม่ทราบชื่อ"} ยืม`;

    span.textContent = `${item.name} · ${statusText}`;

    li.appendChild(span);

    // ปุ่มยืมหรือคืน
    const actionButton = document.createElement("button");

    if (item.status === "available") {
      actionButton.textContent = "ยืม";
      actionButton.dataset.action = "borrow";
    } else {
      actionButton.textContent = "คืน";
      actionButton.dataset.action = "return";
    }

    actionButton.dataset.id = String(item.id);

    li.appendChild(actionButton);

    // ปุ่มลบ
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "ลบ";
    deleteButton.dataset.action = "remove";
    deleteButton.dataset.id = String(item.id);

    li.appendChild(deleteButton);

    list.appendChild(li);
  }
};

// CP6: เพิ่มอุปกรณ์
form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    items = addItem(items, input.value);

    saveItems(items);
    render(items);

    input.value = "";

    showMessage("เพิ่มอุปกรณ์เรียบร้อย", "info");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// CP6: จัดการปุ่มด้วย Event Delegation
list.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const id = Number(target.dataset.id);
  const action = target.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      const item = items.find((item) => item.id === id);

      if (item === undefined || item.borrowedBy !== USER_ID) {
        throw new Error("คุณไม่สามารถคืนอุปกรณ์ชิ้นนี้ได้");
      }

      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);

    showMessage("ดำเนินการเรียบร้อย", "info");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// เริ่มต้นแสดงข้อมูล
render(items);

showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
