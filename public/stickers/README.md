# Thư mục chứa Sticker / Hình ảnh minh họa Ngày lễ Đặc biệt

Bạn có thể tải các ảnh `.png`, `.svg`, hoặc `.webp` nền trong suốt (từ Flaticon, Icons8, OpenMoji...) thả vào thư mục này để làm sticker dán lên tờ lịch giấy.

## Cách khai báo Sticker mới:

Mở file `src/lib/events/specialDayStickers.ts` và thêm 1 dòng cấu hình:

```typescript
"12-25": { image: "/stickers/santa.png", alt: "Lễ Giáng Sinh", rotate: 5, size: 42 }
```

- Key Dương Lịch: `'MM-DD'` (vd: `'12-25'`, `'02-22'`)
- Key Âm Lịch: `'lunar-MM-DD'` (vd: `'lunar-01-01'`, `'lunar-08-15'`)
