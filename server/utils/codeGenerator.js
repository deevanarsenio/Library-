// Generator for unique business codes across all entities

export function generateUniqueCode(prefix = 'GEN') {
  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${dateStr}-${randomSuffix}`;
}

export function generateBookCode(index = 1) {
  return `BK-${String(index).padStart(4, '0')}`;
}

export function generateStudentCode(index = 1) {
  const year = new Date().getFullYear();
  return `STD-${year}-${String(index).padStart(3, '0')}`;
}

export function generateBorrowCode(index = 1) {
  const yearMonth = new Date().toISOString().slice(0, 7).replace('-', '');
  return `PINJAM-${yearMonth}-${String(index).padStart(4, '0')}`;
}

export function generateLogCode() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `LOG-${rand}`;
}
