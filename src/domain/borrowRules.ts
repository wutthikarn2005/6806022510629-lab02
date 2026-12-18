
// กฎของระบบยืม-คืน (CP2–CP4)
import type { Equipment } from "../types";

// ยืมพร้อมกันได้ไม่เกิน 3 ชิ้นต่อคน
export const MAX_BORROW = 3;

// นับจำนวนอุปกรณ์ที่ผู้ใช้ถืออยู่
function countHeld(items: readonly Equipment[], userId: string): number {
  return items.filter((item) => item.borrowedBy === userId).length;
}

// CP2: แสดงเฉพาะอุปกรณ์ที่ว่าง
export function listAvailable(items: readonly Equipment[]): Equipment[] {
  return items.filter((item) => item.status === "available");
}

// CP2: ตรวจสอบว่าสามารถยืมได้หรือไม่
export function canBorrow(
  items: readonly Equipment[],
  id: number,
  userId: string
): boolean {
  const item = items.find((item) => item.id === id);

  if (item === undefined) {
    return false;
  }

  if (item.status !== "available") {
    return false;
  }

  if (countHeld(items, userId) >= MAX_BORROW) {
    return false;
  }

  return true;
}

// CP3: ยืมอุปกรณ์
export function borrowItem(
  items: readonly Equipment[],
  id: number,
  userId: string
): Equipment[] {
  if (!canBorrow(items, id, userId)) {
    throw new Error("ไม่สามารถยืมอุปกรณ์ชิ้นนี้ได้");
  }

  return items.map((item) =>
    item.id === id
      ? { ...item, status: "borrowed", borrowedBy: userId }
      : item
  );
}

// CP3: คืนอุปกรณ์
export function returnItem(
  items: readonly Equipment[],
  id: number
): Equipment[] {
  const item = items.find((item) => item.id === id);

  if (item === undefined) {
    throw new Error("ไม่พบอุปกรณ์ที่ต้องการคืน");
  }

  if (item.status !== "borrowed") {
    throw new Error("อุปกรณ์ชิ้นนี้ไม่ได้ถูกยืม");
  }

  return items.map((item) => {
    if (item.id === id) {
      const { borrowedBy, ...rest } = item;

      return {
        ...rest,
        status: "available"
      };
    }

    return item;
  });
}

// CP4: เพิ่มอุปกรณ์
export function addItem(
  items: readonly Equipment[],
  name: string
): Equipment[] {
  const cleanName = name.trim();

  if (cleanName === "") {
    throw new Error("กรุณากรอกชื่ออุปกรณ์");
  }

  const maxId = items.reduce(
    (max, item) => Math.max(max, item.id),
    0
  );

  const newItem: Equipment = {
    id: maxId + 1,
    name: cleanName,
    status: "available"
  };

  return [...items, newItem];
}

// CP4: ลบอุปกรณ์
export function removeItem(
  items: readonly Equipment[],
  id: number
): Equipment[] {
  return items.filter((item) => item.id !== id);
}
