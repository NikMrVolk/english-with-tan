#!/usr/bin/env python3
"""Собирает страницу UI kit в document.json из текущих компонентов кода."""

from __future__ import annotations

import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DOCUMENT = ROOT / "document.json"

CANVAS_W = 960
PAD = 40
CONTENT_W = CANVAS_W - PAD * 2

BG = "#f3f6f4"
FG = "#173024"
GREEN = "#3ecf6a"
GREEN_DARK = "#1f9d4d"
GREEN_SOFT = "#e7f8ee"
CARD = "#ffffff"
MUTED = "#6b7c72"
LINE = "#e2ebe5"
WHITE = "#ffffff"
DISABLED = "#c9d5ce"
DOT = "#d5e3da"
PROGRESS_BG = "#dce8e0"
BANNER_BG = "#fff4e5"
BANNER_FG = "#8a4b08"
ERROR = "#9b2c2c"
WRONG_BG = "#fdecec"
WRONG_LINE = "#e7b4b4"
INPUT_BG = "#fbfcfb"
AUTH_TOP = "#49d978"
AUTH_MID = "#2fbe5c"


def hex_rgba(value: str, alpha: float = 1.0) -> dict:
    raw = value.lstrip("#")
    return {
        "r": int(raw[0:2], 16) / 255,
        "g": int(raw[2:4], 16) / 255,
        "b": int(raw[4:6], 16) / 255,
        "a": alpha,
    }


def solid(color: str, alpha: float = 1.0) -> list[dict]:
    return [{"blendMode": "NORMAL", "type": "SOLID", "color": hex_rgba(color, alpha)}]


def box(x: float, y: float, w: float, h: float) -> dict:
    return {"x": x, "y": y, "width": w, "height": h}


def rounded_path(w: float, h: float, radius: float = 0) -> str:
    r = max(0.0, min(radius, w / 2, h / 2))
    if r <= 0:
        return f"M0 0L{w} 0L{w} {h}L0 {h}Z"
    c = r * 0.447715
    return (
        f"M0 {r}C0 {c} {c} 0 {r} 0"
        f"L{w - r} 0C{w - c} 0 {w} {c} {w} {r}"
        f"L{w} {h - r}C{w} {h - c} {w - c} {h} {w - r} {h}"
        f"L{r} {h}C{c} {h} 0 {h - c} 0 {h - r}Z"
    )


def ellipse_path(w: float, h: float) -> str:
    rx, ry = w / 2, h / 2
    return (
        f"M{w} {ry}C{w} {ry + ry * 0.5523} {rx + rx * 0.5523} {h} {rx} {h}"
        f"C{rx - rx * 0.5523} {h} 0 {ry + ry * 0.5523} 0 {ry}"
        f"C0 {ry - ry * 0.5523} {rx - rx * 0.5523} 0 {rx} 0"
        f"C{rx + rx * 0.5523} 0 {w} {ry - ry * 0.5523} {w} {ry}Z"
    )


class Kit:
    def __init__(self) -> None:
        self.seq = 0
        self.y = 0.0
        self.root_children: list[dict] = []

    def nid(self, slug: str) -> str:
        self.seq += 1
        return f"kit:{self.seq}:{slug}"

    def add(self, node: dict) -> dict:
        self.root_children.append(node)
        return node

    def frame(
        self,
        name: str,
        x: float,
        y: float,
        w: float,
        h: float,
        fill: str | None = None,
        radius: float = 0,
        stroke: str | None = None,
        stroke_weight: float = 1,
        shadow: bool = False,
        children: list[dict] | None = None,
        clips: bool = False,
        fills: list[dict] | None = None,
    ) -> dict:
        node: dict = {
            "id": self.nid("frame"),
            "name": name,
            "type": "FRAME",
            "absoluteBoundingBox": box(x, y, w, h),
            "absoluteRenderBounds": box(x, y, w, h),
            "size": {"x": w, "y": h},
            "relativeTransform": [[1, 0, x], [0, 1, y]],
            "fills": fills if fills is not None else (solid(fill) if fill else []),
            "strokes": solid(stroke) if stroke else [],
            "strokeWeight": stroke_weight if stroke else 0,
            "strokeAlign": "INSIDE",
            "clipsContent": clips,
            "children": children or [],
        }
        if fill or fills or radius:
            path = rounded_path(w, h, radius)
            node["fillGeometry"] = [{"path": path, "windingRule": "NONZERO"}]
        if radius:
            node["cornerRadius"] = radius
        if stroke:
            node["strokeGeometry"] = [
                {"path": rounded_path(w, h, radius), "windingRule": "NONZERO"}
            ]
        if shadow:
            node["effects"] = [
                {
                    "type": "DROP_SHADOW",
                    "visible": True,
                    "color": hex_rgba(FG, 0.08),
                    "blendMode": "NORMAL",
                    "offset": {"x": 0, "y": 12},
                    "radius": 30,
                    "showShadowBehindNode": False,
                }
            ]
        return node

    def rect(
        self,
        name: str,
        x: float,
        y: float,
        w: float,
        h: float,
        fill: str,
        radius: float = 0,
        stroke: str | None = None,
        stroke_weight: float = 1,
    ) -> dict:
        if stroke:
            # Просмотрщик заливает strokeGeometry цветом рамки, поэтому рамка —
            # внешняя плашка, а фон лежит внутри с отступом в толщину рамки.
            inset = stroke_weight
            inner_w = max(w - inset * 2, 0)
            inner_h = max(h - inset * 2, 0)
            inner_r = max(radius - inset, 0)
            return self.frame(
                name,
                x,
                y,
                w,
                h,
                children=[
                    self.rect(f"{name} / край", x, y, w, h, stroke, radius),
                    self.rect(
                        f"{name} / заливка",
                        x + inset,
                        y + inset,
                        inner_w,
                        inner_h,
                        fill,
                        inner_r,
                    ),
                ],
            )
        node = {
            "id": self.nid("rect"),
            "name": name,
            "type": "RECTANGLE",
            "absoluteBoundingBox": box(x, y, w, h),
            "absoluteRenderBounds": box(x, y, w, h),
            "size": {"x": w, "y": h},
            "relativeTransform": [[1, 0, x], [0, 1, y]],
            "fills": solid(fill),
            "strokes": [],
            "strokeWeight": 0,
            "fillGeometry": [
                {"path": rounded_path(w, h, radius), "windingRule": "NONZERO"}
            ],
        }
        if radius:
            node["cornerRadius"] = radius
        return node

    def ellipse(self, name: str, x: float, y: float, w: float, h: float, fill: str) -> dict:
        return {
            "id": self.nid("ellipse"),
            "name": name,
            "type": "ELLIPSE",
            "absoluteBoundingBox": box(x, y, w, h),
            "absoluteRenderBounds": box(x, y, w, h),
            "size": {"x": w, "y": h},
            "relativeTransform": [[1, 0, x], [0, 1, y]],
            "fills": solid(fill),
            "strokes": [],
            "fillGeometry": [{"path": ellipse_path(w, h), "windingRule": "NONZERO"}],
        }

    def text(
        self,
        name: str,
        x: float,
        y: float,
        w: float,
        h: float,
        chars: str,
        size: float = 16,
        weight: int = 400,
        color: str = FG,
        align: str = "LEFT",
        tracking: float = 0,
    ) -> dict:
        return {
            "id": self.nid("text"),
            "name": name,
            "type": "TEXT",
            "absoluteBoundingBox": box(x, y, w, h),
            "absoluteRenderBounds": box(x, y, w, h),
            "size": {"x": w, "y": h},
            "relativeTransform": [[1, 0, x], [0, 1, y]],
            "fills": solid(color),
            "strokes": [],
            "characters": chars,
            "style": {
                "fontFamily": "Geist",
                "fontWeight": weight,
                "fontSize": size,
                "textAlignHorizontal": align,
                "textAlignVertical": "TOP",
                "letterSpacing": tracking,
                "lineHeightPx": size * 1.3,
            },
        }

    def line(
        self,
        name: str,
        x1: float,
        y1: float,
        x2: float,
        y2: float,
        color: str,
        weight: float = 1,
    ) -> dict:
        x = min(x1, x2)
        y = min(y1, y2)
        w = max(abs(x2 - x1), 0.01)
        h = max(abs(y2 - y1), 0.01)
        path = f"M{x1 - x} {y1 - y}L{x2 - x} {y2 - y}"
        return {
            "id": self.nid("line"),
            "name": name,
            "type": "VECTOR",
            "absoluteBoundingBox": box(x, y, w, h),
            "absoluteRenderBounds": box(x, y, w, h),
            "size": {"x": w, "y": h},
            "relativeTransform": [[1, 0, x], [0, 1, y]],
            "fills": [],
            "strokes": solid(color),
            "strokeWeight": weight,
            "strokeGeometry": [{"path": path, "windingRule": "NONZERO"}],
        }

    def vector(
        self,
        name: str,
        x: float,
        y: float,
        w: float,
        h: float,
        path: str,
        fill: str | None = None,
        stroke: str | None = None,
        stroke_weight: float = 1,
        fill_alpha: float = 1.0,
    ) -> dict:
        node = {
            "id": self.nid("vector"),
            "name": name,
            "type": "VECTOR",
            "absoluteBoundingBox": box(x, y, w, h),
            "absoluteRenderBounds": box(x, y, w, h),
            "size": {"x": w, "y": h},
            "relativeTransform": [[1, 0, x], [0, 1, y]],
            "fills": solid(fill, fill_alpha) if fill else [],
            "strokes": solid(stroke) if stroke else [],
            "strokeWeight": stroke_weight if stroke else 0,
        }
        if fill:
            node["fillGeometry"] = [{"path": path, "windingRule": "NONZERO"}]
        if stroke:
            node["strokeGeometry"] = [{"path": path, "windingRule": "NONZERO"}]
        return node

    def heading(self, title: str) -> None:
        self.y += 28
        self.add(self.text(title, PAD, self.y, CONTENT_W, 32, title, 22, 700, FG, tracking=-0.4))
        self.y += 40

    def caption(self, title: str) -> None:
        self.add(self.text(title, PAD, self.y, CONTENT_W, 20, title, 13, 600, MUTED))
        self.y += 24

    def spacer(self, amount: float = 16) -> None:
        self.y += amount


def button_label_color(kind: str, state: str) -> str:
    if kind == "primary" and state == "disabled":
        return WHITE
    if kind == "primary":
        return WHITE
    if kind in {"secondary", "text", "audio", "sound", "builtLetter"}:
        return GREEN_DARK
    if kind == "chip" and state == "selected":
        return GREEN_DARK
    if kind == "quiz" and state == "correct":
        return GREEN_DARK
    return FG


def draw_button(kit: Kit, name: str, kind: str, state: str, label: str, x: float, y: float, w: float) -> float:
    h = 48
    radius = 999
    fill = GREEN
    stroke = None
    weight = 600
    size = 16
    align = "CENTER"
    pad_x = 16

    if kind == "primary":
        fill = DISABLED if state == "disabled" else GREEN
        h = 48
    elif kind == "secondary":
        fill = GREEN_SOFT
    elif kind == "text":
        fill = None
        radius = 0
        h = 24
        w = max(w, 120)
        align = "RIGHT"
    elif kind == "google":
        fill = WHITE
        stroke = LINE
    elif kind == "back":
        fill = WHITE
        w = 40
        h = 40
        label = "←"
        size = 18
    elif kind == "chip":
        fill = GREEN_SOFT if state == "selected" else WHITE
        stroke = GREEN if state == "selected" else LINE
        radius = 16
        align = "LEFT"
        weight = 600 if state == "selected" else 400
        pad_x = 14
    elif kind == "quiz":
        fill = GREEN_SOFT if state == "correct" else WRONG_BG if state == "wrong" else WHITE
        stroke = GREEN if state == "correct" else WRONG_LINE if state == "wrong" else LINE
        radius = 16
        align = "LEFT"
        weight = 600 if state == "correct" else 400
        pad_x = 14
    elif kind == "letter":
        fill = WHITE
        stroke = LINE
        radius = 12
        w = 44
        h = 44
        size = 18
        weight = 700
    elif kind == "builtLetter":
        fill = GREEN_SOFT
        stroke = LINE
        radius = 12
        w = 44
        h = 44
        size = 18
        weight = 700
    elif kind == "audio":
        fill = GREEN_SOFT
        w = 120
        h = 44
    elif kind == "sound":
        fill = GREEN_SOFT
        w = 180
        h = 48

    color = button_label_color(kind, state)
    children = []
    frame_x, frame_y, frame_w, frame_h = x, y, w, h
    if kind == "secondary":
        # В онбординге «Назад» стоит на белом фоне, иначе #E7F8EE сливается с холстом.
        pad = 12
        frame_x, frame_y = x - pad, y - pad
        frame_w, frame_h = w + pad * 2, h + pad * 2
        children.append(
            kit.rect(f"{name} / подложка", frame_x, frame_y, frame_w, frame_h, WHITE, 16)
        )
    if fill or stroke:
        children.append(
            kit.rect(f"{name} / фон", x, y, w, h, fill or WHITE, radius, stroke)
        )
    tx = x + (pad_x if align == "LEFT" else 0)
    tw = w - (pad_x if align == "LEFT" else 0)
    ty = y + (h - size * 1.3) / 2
    children.append(
        kit.text(f"{name} / подпись", tx, ty, tw, size * 1.3, label, size, weight, color, align)
    )
    kit.add(kit.frame(name, frame_x, frame_y, frame_w, frame_h, children=children))
    return h


def draw_field(kit: Kit, name: str, x: float, y: float, w: float, value: str, lesson: bool = False) -> float:
    h = 48 if lesson else 46
    kit.add(
        kit.frame(
            name,
            x,
            y,
            w,
            h,
            children=[
                kit.rect(f"{name} / фон", x, y, w, h, INPUT_BG, 14, LINE),
                kit.text(
                    f"{name} / значение",
                    x + 14,
                    y + 13,
                    w - 28,
                    22,
                    value,
                    16,
                    400,
                    FG,
                ),
            ],
        )
    )
    return h


def draw_card_shell(
    kit: Kit,
    name: str,
    x: float,
    y: float,
    w: float,
    h: float,
    fill: str,
    radius: float = 24,
    shadow: bool = True,
    stroke: str | None = None,
) -> None:
    kit.add(kit.frame(name, x, y, w, h, fill=fill, radius=radius, stroke=stroke, shadow=shadow))


def section_buttons(kit: Kit) -> None:
    kit.heading("Кнопка")
    items = [
        ("Кнопка / Основная / Обычная", "primary", "default", "Продолжить", 320),
        ("Кнопка / Основная / Недоступна", "primary", "disabled", "Продолжить", 320),
        ("Кнопка / Вторичная / Обычная", "secondary", "default", "Назад", 320),
        ("Кнопка / Google / Обычная", "google", "default", "Продолжить с Google", 320),
        ("Кнопка / Текстовая / Обычная", "text", "default", "Подробнее", 160),
        ("Кнопка / Назад / Обычная", "back", "default", "←", 40),
        ("Кнопка / Чип / Обычная", "chip", "default", "Вариант", 200),
        ("Кнопка / Чип / Выбрана", "chip", "selected", "Вариант", 200),
        ("Кнопка / Квиз / Обычная", "quiz", "default", "Ответ", 200),
        ("Кнопка / Квиз / Верно", "quiz", "correct", "Ответ", 200),
        ("Кнопка / Квиз / Неверно", "quiz", "wrong", "Ответ", 200),
        ("Кнопка / Буква / Обычная", "letter", "default", "А", 44),
        ("Кнопка / Собранная буква / Обычная", "builtLetter", "default", "А", 44),
        ("Кнопка / Аудио / Обычная", "audio", "default", "Слушать", 120),
        ("Кнопка / Звук / Обычная", "sound", "default", "Слушать", 180),
    ]
    for name, kind, state, label, width in items:
        kit.caption(name)
        if kind == "secondary":
            kit.y += 12
        h = draw_button(kit, name, kind, state, label, PAD, kit.y, width)
        kit.y += h + 20
        if kind == "secondary":
            kit.y += 12


def section_links(kit: Kit) -> None:
    kit.heading("Ссылка")
    simples = [
        ("Ссылка / Основная / Обычная", GREEN, WHITE, 320, 48, 999, None, "Продолжить", 16, 600, "CENTER"),
        ("Ссылка / Вторичная / Обычная", GREEN_SOFT, GREEN_DARK, 320, 48, 999, None, "Продолжить без аккаунта", 16, 600, "CENTER"),
        ("Ссылка / Текстовая / Обычная", None, GREEN_DARK, 180, 24, 0, None, "Назад", 16, 400, "LEFT"),
        ("Ссылка / Обычная / Обычная", None, FG, 180, 24, 0, None, "Регистрация", 16, 400, "LEFT"),
    ]
    for name, fill, color, w, h, radius, stroke, label, size, weight, align in simples:
        kit.caption(name)
        children = []
        if fill:
            children.append(kit.rect(f"{name} / фон", PAD, kit.y, w, h, fill, radius, stroke))
        children.append(
            kit.text(
                f"{name} / подпись",
                PAD,
                kit.y + (h - size * 1.3) / 2,
                w,
                size * 1.3,
                label,
                size,
                weight,
                color,
                align,
            )
        )
        kit.add(kit.frame(name, PAD, kit.y, w, h, children=children))
        kit.y += h + 20

    kit.caption("Ссылка / Навигация / Боковая / Обычная")
    name = "Ссылка / Навигация / Боковая / Обычная"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            240,
            44,
            children=[
                kit.text(f"{name} / подпись", PAD + 14, kit.y + 12, 212, 20, "Главная", 16, 400, MUTED)
            ],
        )
    )
    kit.y += 56
    kit.caption("Ссылка / Навигация / Боковая / Активна")
    name = "Ссылка / Навигация / Боковая / Активна"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            240,
            44,
            fill=GREEN_SOFT,
            radius=14,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 240, 44, GREEN_SOFT, 14),
                kit.text(f"{name} / подпись", PAD + 14, kit.y + 12, 212, 20, "Главная", 16, 600, GREEN_DARK),
            ],
        )
    )
    kit.y += 64
    kit.caption("Ссылка / Навигация / Нижняя / Обычная")
    name = "Ссылка / Навигация / Нижняя / Обычная"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            72,
            48,
            children=[
                kit.text(f"{name} / подпись", PAD, kit.y + 16, 72, 16, "Главная", 11, 400, MUTED, "CENTER")
            ],
        )
    )
    kit.y += 60
    kit.caption("Ссылка / Навигация / Нижняя / Активна")
    name = "Ссылка / Навигация / Нижняя / Активна"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            72,
            48,
            children=[
                kit.text(f"{name} / подпись", PAD, kit.y + 16, 72, 16, "Главная", 11, 600, GREEN_DARK, "CENTER")
            ],
        )
    )
    kit.y += 64

    kit.caption("Ссылка / Курс / Обычная")
    name = "Ссылка / Курс / Обычная"
    h = 110
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            360,
            h,
            fill=CARD,
            radius=24,
            shadow=True,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 360, h, CARD, 24),
                kit.text(f"{name} / заголовок", PAD + 18, kit.y + 18, 324, 24, "Городские фразы", 18, 700),
                kit.text(f"{name} / описание", PAD + 18, kit.y + 48, 324, 22, "Короткие реплики для улицы.", 16, 400, FG),
                kit.text(f"{name} / мета", PAD + 18, kit.y + 74, 324, 20, "4 урока", 16, 400, MUTED),
            ],
        )
    )
    kit.y += h + 20

    kit.caption("Ссылка / Набор / Обычная")
    name = "Ссылка / Набор / Обычная"
    h = 110
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            360,
            h,
            fill=CARD,
            radius=24,
            shadow=True,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 360, h, CARD, 24),
                kit.text(f"{name} / заголовок", PAD + 18, kit.y + 18, 324, 24, "Базовые слова", 18, 700),
                kit.text(f"{name} / описание", PAD + 18, kit.y + 48, 324, 22, "Готовый набор карточек.", 16, 400, MUTED),
                kit.text(f"{name} / мета", PAD + 18, kit.y + 74, 324, 20, "12 карточек", 14, 600, GREEN_DARK),
            ],
        )
    )
    kit.y += h + 8


def section_fields(kit: Kit) -> None:
    kit.heading("Поле")
    kit.caption("Подпись / Обычная")
    kit.caption("Поле / Обычное / Обычное")
    name = "Поле / Обычное / Обычное"
    kit.add(kit.text("Подпись / Обычная", PAD, kit.y, 320, 18, "Имя", 14, 400, FG))
    kit.y += 24
    draw_field(kit, name, PAD, kit.y, 320, "Имя")
    kit.y += 66

    kit.caption("Подпись / Поиск")
    kit.caption("Поле / Обычное / Поиск")
    kit.add(kit.text("Подпись / Поиск", PAD, kit.y, 320, 18, "Поиск", 14, 400, FG))
    kit.y += 24
    draw_field(kit, "Поле / Обычное / Поиск", PAD, kit.y, 320, "Поиск")
    kit.y += 66

    kit.caption("Поле / Урок / Обычное")
    draw_field(kit, "Поле / Урок / Обычное", PAD, kit.y, 320, "Ответ", lesson=True)
    kit.y += 68

    kit.caption("Поле / Урок / Недоступно")
    draw_field(kit, "Поле / Урок / Недоступно", PAD, kit.y, 320, "Ответ", lesson=True)
    kit.y += 68

    kit.heading("Многострочное поле")
    kit.caption("Многострочное поле / Обычное")
    name = "Многострочное поле / Обычное"
    h = 88
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            360,
            h,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 360, h, INPUT_BG, 14, LINE),
                kit.text(f"{name} / значение", PAD + 14, kit.y + 10, 332, 40, "Короткое описание набора.", 16, 400),
            ],
        )
    )
    kit.y += h + 8

    kit.heading("Подпись")
    kit.caption("Подпись / Обычная")
    kit.add(
        kit.frame(
            "Подпись / Обычная",
            PAD,
            kit.y,
            320,
            24,
            children=[kit.text("Подпись / Обычная / текст", PAD, kit.y, 320, 20, "Название", 14, 400)],
        )
    )
    kit.y += 36
    kit.caption("Подпись / Поиск")
    kit.add(
        kit.frame(
            "Подпись / Поиск",
            PAD,
            kit.y,
            320,
            24,
            children=[kit.text("Подпись / Поиск / текст", PAD, kit.y, 320, 20, "Поиск", 14, 400)],
        )
    )
    kit.y += 36


def section_cards(kit: Kit) -> None:
    kit.heading("Карточка")
    cards = [
        ("Карточка / Вход", CARD, 24, True, None, 160, "Вход", "Поля формы входа."),
        ("Карточка / Опрос", CARD, 24, True, None, 140, "Опрос", "Шаг обязательного опроса."),
        ("Карточка / Главная", CARD, 24, True, None, 120, "Главная", "Блок главной страницы."),
        ("Карточка / Курс", CARD, 24, True, None, 120, "Курс", "Карточка курса в каталоге."),
        ("Карточка / Заготовка", CARD, 24, True, None, 120, "Раздел", "Карточка профиля или ошибок."),
        ("Карточка / Карточка набора", CARD, 24, True, None, 160, "Термин", "Лицевая сторона карточки."),
        ("Карточка / Панель", CARD, 24, True, None, 120, "Панель", "Панель экрана набора."),
        ("Карточка / Итог", CARD, 24, True, None, 120, "Итог", "Результат проверки набора."),
        ("Карточка / Подтверждение", CARD, 24, True, None, 120, "Удаление", "Подтверждение удаления."),
        ("Карточка / Урок", CARD, 24, True, None, 120, "Урок", "Карточка задания."),
        ("Карточка / Завершение", WHITE, 24, True, None, 120, "Готово", "Карточка завершения урока."),
        ("Карточка / Счётчик", GREEN_SOFT, 16, False, None, 88, "8", "Верных ответов"),
        ("Карточка / Пусто", WHITE, 24, False, None, 120, "Ничего не найдено", "Сбросьте поиск."),
        ("Карточка / Форма", CARD, 24, True, None, 120, "Новый набор", "Поля своего набора."),
        ("Карточка / Урок в курсе", WHITE, 24, True, None, 120, "Урок 1", "Короткое задание."),
    ]
    for name, fill, radius, shadow, stroke, h, title, body in cards:
        kit.caption(name)
        title_size = 28 if name == "Карточка / Счётчик" else 18
        kit.add(
            kit.frame(
                name,
                PAD,
                kit.y,
                400,
                h,
                fill=fill,
                radius=radius,
                shadow=shadow,
                stroke=stroke,
                children=[
                    kit.rect(f"{name} / фон", PAD, kit.y, 400, h, fill, radius),
                    kit.text(f"{name} / заголовок", PAD + 18, kit.y + 18, 364, 32, title, title_size, 700),
                    kit.text(f"{name} / текст", PAD + 18, kit.y + 54, 364, 40, body, 16, 400, MUTED),
                ],
            )
        )
        kit.y += h + 20

    kit.caption("Карточка / Отзыв / Обычная")
    name = "Карточка / Отзыв / Обычная"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            400,
            72,
            fill=WHITE,
            radius=16,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 400, 72, WHITE, 16),
                kit.text(f"{name} / текст", PAD + 14, kit.y + 24, 372, 24, "Ответ ещё не проверен.", 16, 400, FG),
            ],
        )
    )
    kit.y += 92
    kit.caption("Карточка / Отзыв / Верно")
    name = "Карточка / Отзыв / Верно"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            400,
            72,
            fill=GREEN_SOFT,
            radius=16,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 400, 72, GREEN_SOFT, 16),
                kit.text(f"{name} / текст", PAD + 14, kit.y + 24, 372, 24, "Верно.", 16, 400, GREEN_DARK),
            ],
        )
    )
    kit.y += 92
    kit.caption("Карточка / Отзыв / Неверно")
    name = "Карточка / Отзыв / Неверно"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            400,
            72,
            fill=WRONG_BG,
            radius=16,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 400, 72, WRONG_BG, 16),
                kit.text(f"{name} / текст", PAD + 14, kit.y + 24, 372, 24, "Неверно.", 16, 400, ERROR),
            ],
        )
    )
    kit.y += 92
    kit.caption("Карточка / Герой")
    name = "Карточка / Герой"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            400,
            140,
            fills=[
                {
                    "blendMode": "NORMAL",
                    "type": "GRADIENT_LINEAR",
                    "gradientHandlePositions": [
                        {"x": 0.5, "y": 0},
                        {"x": 0.5, "y": 1},
                        {"x": 0, "y": 0},
                    ],
                    "gradientStops": [
                        {"position": 0, "color": hex_rgba(AUTH_TOP)},
                        {"position": 1, "color": hex_rgba(AUTH_MID)},
                    ],
                }
            ],
            radius=0,
            children=[
                kit.text(f"{name} / бренд", PAD + 24, kit.y + 28, 352, 20, "Learn E", 16, 700, WHITE),
                kit.text(f"{name} / заголовок", PAD + 24, kit.y + 56, 352, 36, "Вход", 32, 700, WHITE),
                kit.text(f"{name} / текст", PAD + 24, kit.y + 98, 352, 22, "Локальный прототип без аккаунта.", 16, 400, WHITE),
            ],
        )
    )
    kit.y += 156


TYPOGRAPHY = [
    ("Текст / Заголовок", "Заголовок страницы", 28, 700, FG, None, 0, -1.1),
    ("Текст / Лид", "Короткое пояснение раздела.", 16, 400, MUTED, None, 0, 0),
    ("Текст / Основной", "Основной текст интерфейса.", 16, 400, FG, None, 0, 0),
    ("Текст / Мета", "4 урока", 16, 400, MUTED, None, 0, 0),
    ("Текст / Ошибка", "Проверьте ответ.", 16, 400, ERROR, None, 0, 0),
    ("Текст / Бренд", "Learn E", 16, 700, GREEN_DARK, None, 0, -0.5),
    ("Текст / Бренд светлый", "Learn E", 16, 700, WHITE, GREEN_DARK, 8, -0.5),
    ("Текст / Лид опроса", "Выберите один вариант.", 16, 400, MUTED, None, 0, 0),
    ("Текст / Заметка", "Свой набор можно удалить.", 16, 400, MUTED, None, 0, 0),
    ("Текст / Баннер", "Не удалось сохранить прогресс.", 16, 400, BANNER_FG, BANNER_BG, 14, 0),
    ("Текст / Переключатель", "Нет аккаунта? Регистрация", 14, 400, MUTED, None, 0, 0),
    ("Текст / Кикер", "Задание 2 из 6", 16, 400, MUTED, None, 0, 0),
    ("Текст / Подсказка задания", "Соберите слово", 26, 700, FG, None, 0, -0.8),
    ("Текст / Термин", "hello", 32, 700, FG, None, 0, -1.3),
    ("Текст / Определение", "привет", 22, 400, GREEN_DARK, None, 0, 0),
    ("Текст / Подсказка", "Можно ответить печатью.", 16, 400, MUTED, None, 0, 0),
    ("Текст / Подсказка карточки", "Нажмите, чтобы перевернуть.", 16, 400, MUTED, None, 0, 0),
    ("Текст / Квиз", "Верно", 16, 600, FG, None, 0, 0),
    ("Текст / Микрофон", "Микрофон недоступен.", 16, 400, BANNER_FG, BANNER_BG, 14, 0),
    ("Текст / Статус", "Проверяем ответ.", 16, 400, MUTED, None, 0, 0),
    ("Текст / Мета набора", "12 карточек", 14, 600, GREEN_DARK, None, 0, 0),
    ("Текст / Заголовок раздела", "Готовые наборы", 22, 700, FG, None, 0, -0.9),
]


def section_typography(kit: Kit) -> None:
    kit.heading("Текст")
    for name, sample, size, weight, color, bg, radius, tracking in TYPOGRAPHY:
        kit.caption(name)
        h = max(36, size * 1.4 + (24 if bg else 8))
        children = []
        if bg:
            children.append(kit.rect(f"{name} / фон", PAD, kit.y, 520, h, bg, radius))
        children.append(
            kit.text(
                f"{name} / значение",
                PAD + (14 if bg else 0),
                kit.y + (12 if bg else 0),
                500,
                size * 1.4,
                sample,
                size,
                weight,
                color,
                tracking=tracking,
            )
        )
        kit.add(kit.frame(name, PAD, kit.y, 520, h, children=children))
        kit.y += h + 12


def section_progress(kit: Kit) -> None:
    kit.heading("Прогресс")
    for name in (
        "Прогресс / Опрос",
        "Прогресс / Урок",
    ):
        kit.caption(name)
        w, h, value = 360, 8, 0.4
        kit.add(
            kit.frame(
                name,
                PAD,
                kit.y,
                w,
                h,
                children=[
                    kit.rect(f"{name} / дорожка", PAD, kit.y, w, h, PROGRESS_BG, 999),
                    kit.rect(f"{name} / значение", PAD, kit.y, w * value, h, GREEN, 999),
                ],
            )
        )
        kit.y += 28


def section_misc(kit: Kit) -> None:
    kit.heading("Загрузка")
    kit.caption("Загрузка / Обычная")
    name = "Загрузка / Обычная"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            360,
            80,
            fill=BG,
            children=[
                kit.text(f"{name} / текст", PAD, kit.y + 28, 360, 24, "Загружаем Learn E.", 16, 400, MUTED, "CENTER")
            ],
        )
    )
    kit.y += 96

    kit.heading("Список")
    kit.caption("Список / Обычный")
    name = "Список / Обычный"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            360,
            112,
            children=[
                kit.rect(f"{name} / пункт 1", PAD, kit.y, 360, 50, WHITE, 16, LINE),
                kit.text(f"{name} / термин 1", PAD + 14, kit.y + 8, 332, 18, "hello", 16, 700),
                kit.text(f"{name} / перевод 1", PAD + 14, kit.y + 26, 332, 18, "привет", 14, 400, MUTED),
                kit.rect(f"{name} / пункт 2", PAD, kit.y + 58, 360, 50, WHITE, 16, LINE),
                kit.text(f"{name} / термин 2", PAD + 14, kit.y + 66, 332, 18, "please", 16, 700),
                kit.text(f"{name} / перевод 2", PAD + 14, kit.y + 84, 332, 18, "пожалуйста", 14, 400, MUTED),
            ],
        )
    )
    kit.y += 128

    kit.heading("Точки")
    kit.caption("Точки / Активна первая")
    name = "Точки / Активна первая"
    children = []
    x = PAD + 140
    for i in range(3):
        w = 22 if i == 0 else 8
        children.append(kit.rect(f"{name} / точка {i + 1}", x, kit.y, w, 8, GREEN if i == 0 else DOT, 999))
        x += w + 8
    kit.add(kit.frame(name, PAD, kit.y, 360, 8, children=children))
    kit.y += 28
    kit.caption("Точки / Активна вторая")
    name = "Точки / Активна вторая"
    children = []
    x = PAD + 140
    for i in range(3):
        w = 22 if i == 1 else 8
        children.append(kit.rect(f"{name} / точка {i + 1}", x, kit.y, w, 8, GREEN if i == 1 else DOT, 999))
        x += w + 8
    kit.add(kit.frame(name, PAD, kit.y, 360, 8, children=children))
    kit.y += 28


def section_layout(kit: Kit) -> None:
    kit.heading("Ряд")
    rows = [
        ("Ряд / Онбординг", 360, 48, "Назад", "Дальше"),
        ("Ряд / Панель", 520, 70, "Поиск", "Создать"),
        ("Ряд / Карточки", 360, 48, "Назад", "Дальше"),
        ("Ряд / Опрос", 360, 40, "←", "Полоса"),
        ("Ряд / Урок", 360, 24, "К курсу", "2 / 6"),
    ]
    for name, w, h, left, right in rows:
        kit.caption(name)
        kit.add(
            kit.frame(
                name,
                PAD,
                kit.y,
                w,
                h,
                fill=WHITE,
                radius=12,
                stroke=LINE,
                children=[
                    kit.text(f"{name} / слева", PAD + 12, kit.y + (h - 20) / 2, w / 2 - 16, 20, left, 14, 600),
                    kit.text(f"{name} / справа", PAD + w / 2, kit.y + (h - 20) / 2, w / 2 - 12, 20, right, 14, 600, FG, "RIGHT"),
                ],
            )
        )
        kit.y += h + 16

    kit.heading("Стопка")
    stacks = [
        "Стопка / Страница",
        "Стопка / Текст онбординга",
        "Стопка / Герой",
        "Стопка / Арт",
        "Стопка / Раздел",
        "Стопка / Сетка",
        "Стопка / Курсы",
        "Стопка / Уроки",
        "Стопка / Выбор",
        "Стопка / Темы",
        "Стопка / Буквы",
        "Стопка / Сборка",
        "Стопка / Запасной ответ",
        "Стопка / Счётчики",
        "Стопка / Действия",
        "Стопка / Квиз",
        "Стопка / Выбор урока",
    ]
    for name in stacks:
        kit.caption(name)
        kit.add(
            kit.frame(
                name,
                PAD,
                kit.y,
                360,
                84,
                fill=WHITE,
                radius=12,
                stroke=LINE,
                children=[
                    kit.rect(f"{name} / блок 1", PAD + 12, kit.y + 12, 336, 24, GREEN_SOFT, 8),
                    kit.rect(f"{name} / блок 2", PAD + 12, kit.y + 46, 336, 24, GREEN_SOFT, 8),
                ],
            )
        )
        kit.y += 100

    kit.heading("Страница")
    pages = [
        ("Страница / Онбординг", WHITE, None),
        ("Страница / Вход", None, "auth"),
        ("Страница / Опрос", BG, None),
        ("Страница / Урок", BG, None),
        ("Страница / Завершение", BG, None),
    ]
    for name, fill, kind in pages:
        kit.caption(name)
        h = 160
        fills = None
        if kind == "auth":
            fills = [
                {
                    "blendMode": "NORMAL",
                    "type": "GRADIENT_LINEAR",
                    "gradientHandlePositions": [
                        {"x": 0.5, "y": 0},
                        {"x": 0.5, "y": 1},
                        {"x": 0, "y": 0},
                    ],
                    "gradientStops": [
                        {"position": 0, "color": hex_rgba(AUTH_TOP)},
                        {"position": 0.42, "color": hex_rgba(AUTH_MID)},
                        {"position": 0.42, "color": hex_rgba(BG)},
                        {"position": 1, "color": hex_rgba(BG)},
                    ],
                }
            ]
        kit.add(
            kit.frame(
                name,
                PAD,
                kit.y,
                280,
                h,
                fill=fill,
                fills=fills,
                radius=16,
                stroke=LINE,
                clips=True,
                children=[
                    kit.text(
                        f"{name} / подпись",
                        PAD + 16,
                        kit.y + 16,
                        248,
                        22,
                        name.split(" / ")[1],
                        16,
                        700,
                        WHITE if kind == "auth" else FG,
                    )
                ],
            )
        )
        kit.y += h + 16


def section_shell(kit: Kit) -> None:
    kit.heading("Оболочка")
    kit.caption("Оболочка / Обычная")
    name = "Оболочка / Обычная"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            520,
            180,
            fill=BG,
            radius=16,
            stroke=LINE,
            clips=True,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 520, 180, BG, 16),
                kit.text(f"{name} / текст", PAD + 16, kit.y + 78, 488, 24, "Каркас разделов после опроса", 16, 400, MUTED, "CENTER"),
            ],
        )
    )
    kit.y += 200

    kit.heading("Боковая панель")
    kit.caption("Боковая панель / Обычная")
    name = "Боковая панель / Обычная"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            240,
            220,
            fill=WHITE,
            stroke=LINE,
            children=[
                kit.rect(f"{name} / фон", PAD, kit.y, 240, 220, WHITE, 0, LINE),
                kit.text(f"{name} / бренд", PAD + 18, kit.y + 28, 204, 22, "Learn E", 16, 700, GREEN_DARK),
                kit.text(f"{name} / пункт", PAD + 18, kit.y + 72, 204, 22, "Главная", 16, 600, GREEN_DARK),
            ],
        )
    )
    kit.y += 240

    kit.heading("Основная область")
    kit.caption("Основная область / Обычная")
    name = "Основная область / Обычная"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            400,
            120,
            fill=BG,
            radius=12,
            stroke=LINE,
            children=[
                kit.text(f"{name} / текст", PAD + 16, kit.y + 48, 368, 24, "Содержимое раздела", 16, 400, MUTED, "CENTER")
            ],
        )
    )
    kit.y += 140

    kit.heading("Навигация")
    kit.caption("Навигация / Боковая")
    name = "Навигация / Боковая"
    items = ["Главная", "Курсы", "Карточки", "Ошибки", "Профиль"]
    children = [kit.rect(f"{name} / фон", PAD, kit.y, 240, 220, WHITE, 12, LINE)]
    for i, item in enumerate(items):
        yy = kit.y + 12 + i * 40
        if i == 0:
            children.append(kit.rect(f"{name} / активный", PAD + 8, yy, 224, 36, GREEN_SOFT, 14))
            children.append(kit.text(f"{name} / {item}", PAD + 22, yy + 8, 196, 20, item, 16, 600, GREEN_DARK))
        else:
            children.append(kit.text(f"{name} / {item}", PAD + 22, yy + 8, 196, 20, item, 16, 400, MUTED))
    kit.add(kit.frame(name, PAD, kit.y, 240, 220, children=children))
    kit.y += 240

    kit.caption("Навигация / Нижняя")
    name = "Навигация / Нижняя"
    children = [kit.rect(f"{name} / фон", PAD, kit.y, 400, 64, WHITE, 0, LINE)]
    for i, item in enumerate(items):
        xx = PAD + 8 + i * 78
        color = GREEN_DARK if i == 0 else MUTED
        weight = 600 if i == 0 else 400
        children.append(kit.text(f"{name} / {item}", xx, kit.y + 24, 74, 16, item, 11, weight, color, "CENTER"))
    kit.add(kit.frame(name, PAD, kit.y, 400, 64, children=children))
    kit.y += 84


def section_art(kit: Kit) -> None:
    kit.heading("Иллюстрация")
    kit.caption("Иллюстрация / Обычная")
    name = "Иллюстрация / Обычная"
    x, y, w, h = PAD, kit.y, 320, 180
    kit.add(
        kit.frame(
            name,
            x,
            y,
            w,
            h,
            fill="#d9f8e4",
            radius=24,
            shadow=True,
            clips=True,
            children=[
                kit.rect(f"{name} / фон", x, y, w, h, "#d9f8e4", 24),
                kit.rect(f"{name} / полка", x + 28, y + 108, 264, 18, WHITE, 9),
                kit.rect(f"{name} / блок", x + 46, y + 42, 92, 58, GREEN_DARK, 12),
                kit.rect(f"{name} / линия 1", x + 156, y + 50, 118, 14, GREEN, 7),
                kit.rect(f"{name} / линия 2", x + 156, y + 74, 86, 12, "#8fd9a8", 6),
            ],
        )
    )
    kit.y += h + 24

    kit.heading("Радар навыков")
    kit.caption("Радар навыков / Обычный")
    name = "Радар навыков / Обычный"
    size = 240
    cx = PAD + 120
    cy = kit.y + 120
    radius = 78
    axes = [("Словарь", 70), ("Перевод", 40), ("Сборка", 55), ("Голос", 0)]
    children: list[dict] = []

    def point(index: int, scale: float, extra: float = 0) -> tuple[float, float]:
        angle = -math.pi / 2 + (index * 2 * math.pi) / len(axes)
        r = radius * scale + extra
        return cx + math.cos(angle) * r, cy + math.sin(angle) * r

    origin_x, origin_y = PAD, kit.y
    def local_poly(pts: list[tuple[float, float]]) -> str:
        local = [(px - origin_x, py - origin_y) for px, py in pts]
        return "M" + "L".join(f"{px} {py}" for px, py in local) + "Z"

    for ring in (0.25, 0.5, 0.75, 1):
        outer = [point(i, ring) for i in range(len(axes))]
        inner = [point(i, max(ring - 0.018, 0.01)) for i in range(len(axes))]
        path = local_poly(outer) + local_poly(list(reversed(inner)))
        children.append(
            {
                **kit.vector(
                    f"{name} / кольцо {ring}",
                    origin_x,
                    origin_y,
                    size,
                    size,
                    path,
                    fill=MUTED,
                ),
                "fillGeometry": [{"path": path, "windingRule": "EVENODD"}],
            }
        )
    for i, (label, _value) in enumerate(axes):
        x2, y2 = point(i, 1)
        dx, dy = x2 - cx, y2 - cy
        length = math.hypot(dx, dy) or 1
        ox, oy = -dy / length * 0.6, dx / length * 0.6
        path = local_poly([(cx + ox, cy + oy), (x2 + ox, y2 + oy), (x2 - ox, y2 - oy), (cx - ox, cy - oy)])
        children.append(
            kit.vector(f"{name} / ось {label}", origin_x, origin_y, size, size, path, fill=MUTED)
        )
    value_pts = [point(i, axes[i][1] / 100) for i in range(len(axes))]
    path = local_poly(value_pts)
    children.append(
        kit.vector(
            f"{name} / значение",
            origin_x,
            origin_y,
            size,
            size,
            path,
            fill=GREEN,
            fill_alpha=0.28,
            stroke=GREEN_DARK,
            stroke_weight=2,
        )
    )
    for i, (label, _value) in enumerate(axes):
        lx, ly = point(i, 1, 22)
        children.append(
            kit.text(f"{name} / {label}", lx - 36, ly - 8, 72, 16, label, 11, 400, MUTED, "CENTER")
        )
    kit.add(kit.frame(name, PAD, kit.y, size, size, children=children))
    kit.y += size + 16

    kit.heading("Документ")
    kit.caption("Документ / Обычный")
    name = "Документ / Обычный"
    kit.add(
        kit.frame(
            name,
            PAD,
            kit.y,
            360,
            100,
            fill=WHITE,
            radius=12,
            stroke=LINE,
            children=[
                kit.text(f"{name} / lang", PAD + 16, kit.y + 24, 328, 22, "lang = ru", 16, 700),
                kit.text(f"{name} / body", PAD + 16, kit.y + 52, 328, 22, "html и body приложения", 16, 400, MUTED),
            ],
        )
    )
    kit.y += 120


def build_page() -> dict:
    kit = Kit()
    kit.y = 36
    kit.add(kit.text("UI kit", PAD, kit.y, CONTENT_W, 40, "UI kit", 32, 700, FG, tracking=-1.2))
    kit.y += 44
    kit.add(
        kit.text(
            "Пояснение",
            PAD,
            kit.y,
            CONTENT_W,
            40,
            "Текущие компоненты кода. Одна ширина. Только существующие варианты и состояния.",
            16,
            400,
            MUTED,
        )
    )
    kit.y += 36

    section_buttons(kit)
    section_links(kit)
    section_fields(kit)
    section_cards(kit)
    section_typography(kit)
    section_progress(kit)
    section_misc(kit)
    section_layout(kit)
    section_shell(kit)
    section_art(kit)

    height = kit.y + 40
    root = kit.frame(
        "UI kit",
        0,
        0,
        CANVAS_W,
        height,
        fill=BG,
        clips=True,
        children=kit.root_children,
    )
    return {
        "id": "kit:page",
        "name": "UI kit",
        "type": "CANVAS",
        "scrollBehavior": "SCROLLS",
        "backgroundColor": hex_rgba(BG),
        "children": [root],
    }


def main() -> None:
    document = json.loads(DOCUMENT.read_text())
    children = [
        child
        for child in document["document"]["children"]
        if child.get("id") != "kit:page" and child.get("name") != "UI kit"
    ]
    children.append(build_page())
    document["document"]["children"] = children
    DOCUMENT.write_text(json.dumps(document, ensure_ascii=False, separators=(",", ":")))
    print("UI kit page written")


if __name__ == "__main__":
    main()
