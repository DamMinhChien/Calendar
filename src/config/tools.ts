import type { T } from "../i18n/server";

/** Dữ liệu tool không phụ thuộc ngôn ngữ. Tên/mô tả nằm ở src/i18n/locales/<lng>/tools.json */
export interface ToolDef {
  id: string;
  icon: string;
  color: string;
  disabled: boolean;
  /** Từ khóa tìm kiếm, gộp cả tiếng Việt lẫn tiếng Anh nên dùng chung cho mọi ngôn ngữ */
  keywords?: string[];
}

export interface CategoryDef {
  id: string;
  icon: string;
  tools: ToolDef[];
}

export interface Tool extends ToolDef {
  name: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  tools: Tool[];
}

export const toolDefs: CategoryDef[] = [];

/** Danh sách nhóm + tool đã dịch. `t` lấy từ getT(locale, "tools") hoặc useTranslation("tools") */
export function getToolCategories(t: T): Category[] {
  return toolDefs.map((c) => ({
    id: c.id,
    icon: c.icon,
    name: t(`categories.${c.id}`),
    tools: c.tools.map((tool) => ({
      ...tool,
      name: t(`tools.${tool.id}.name`),
      description: t(`tools.${tool.id}.description`),
    })),
  }));
}

export const allToolDefs = toolDefs.flatMap((c) => c.tools);
