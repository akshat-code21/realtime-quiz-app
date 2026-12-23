#!/usr/bin/env python3
"""Build docs/report/Quizly-Writeup.pdf.

Usage (from any directory):
    python3 -m venv /path/outside/repo/venv
    /path/outside/repo/venv/bin/pip install reportlab
    /path/outside/repo/venv/bin/python docs/report/build_writeup.py

Fonts (Poppins, JetBrains Mono; both SIL Open Font License) are downloaded on
first run into $QUIZLY_FONT_DIR (default: ~/.cache/quizly-writeup-fonts).
"""

import io
import os
import re
import urllib.request
import zipfile
from pathlib import Path
from typing import Any

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import (
    Flowable, KeepTogether, Paragraph, SimpleDocTemplate,
    Spacer, Table, TableStyle,
)

HERE = Path(__file__).resolve().parent
OUT = HERE / "Quizly-Writeup.pdf"
FONT_DIR = Path(os.environ.get("QUIZLY_FONT_DIR", Path.home() / ".cache" / "quizly-writeup-fonts"))

POPPINS_URL = "https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-{w}.ttf"
JBM_ZIP = "https://github.com/JetBrains/JetBrainsMono/releases/download/v2.304/JetBrainsMono-2.304.zip"

PROJECT = "Quizly"
SUBTITLE = "A real-time multiple-choice quiz platform built on WebSockets"
AUTHOR = "Akshat Sipany"
LIVE_URL = "https://quizly.akshat21.me"
REPO_URL = "https://github.com/akshat-code21/realtime-quiz-app"

BLACK = colors.black
GREY = colors.HexColor("#595959")
LIGHT = colors.HexColor("#EDEDED")
RULE = colors.HexColor("#BFBFBF")


# ---------------------------------------------------------------- fonts
def ensure_fonts():
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    for w in ("Regular", "Medium", "SemiBold", "Bold"):
        f = FONT_DIR / f"Poppins-{w}.ttf"
        if not f.exists():
            f.write_bytes(urllib.request.urlopen(POPPINS_URL.format(w=w)).read())
    need = [FONT_DIR / "JetBrainsMono-Regular.ttf", FONT_DIR / "JetBrainsMono-Bold.ttf"]
    if not all(p.exists() for p in need):
        z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(JBM_ZIP).read()))
        for p in need:
            p.write_bytes(z.read(f"fonts/ttf/{p.name}"))
    for name, file in [
        ("Pop", "Poppins-Regular.ttf"), ("Pop-Md", "Poppins-Medium.ttf"),
        ("Pop-SB", "Poppins-SemiBold.ttf"), ("Pop-B", "Poppins-Bold.ttf"),
        ("Mono", "JetBrainsMono-Regular.ttf"), ("Mono-B", "JetBrainsMono-Bold.ttf"),
    ]:
        pdfmetrics.registerFont(TTFont(name, str(FONT_DIR / file)))
    pdfmetrics.registerFontFamily("Pop", normal="Pop", bold="Pop-B", italic="Pop", boldItalic="Pop-B")
    pdfmetrics.registerFontFamily("Mono", normal="Mono", bold="Mono-B", italic="Mono", boldItalic="Mono-B")


# ---------------------------------------------------------------- styles
def S(name, **kw):
    base: dict[str, Any] = dict(fontName="Pop", fontSize=9.4, leading=14, textColor=BLACK, alignment=TA_LEFT)
    base.update(kw)
    return ParagraphStyle(name, **base)


ST = {}


def build_styles():
    ST.update(
        title=S("title", fontName="Pop-B", fontSize=30, leading=34, spaceAfter=4),
        subtitle=S("subtitle", fontName="Pop-Md", fontSize=13, leading=17, textColor=GREY, spaceAfter=3),
        meta=S("meta", fontSize=8.2, leading=11, textColor=GREY),
        h1=S("h1", fontName="Pop-B", fontSize=15, leading=19, spaceBefore=10, spaceAfter=5),
        h2=S("h2", fontName="Pop-B", fontSize=11, leading=14, spaceBefore=6, spaceAfter=3),
        body=S("body", spaceAfter=5),
        bullet=S("bullet", leftIndent=11, bulletIndent=0, bulletFontName="Pop", spaceAfter=3),
        cell=S("cell", fontSize=8.4, leading=11.2),
        cellb=S("cellb", fontName="Pop-B", fontSize=8.4, leading=11.2),
        head=S("head", fontName="Pop-B", fontSize=8.4, leading=11.2, textColor=colors.white),
        note=S("note", fontSize=7.6, leading=10.4, textColor=GREY, spaceBefore=3, spaceAfter=4),
        callout=S("callout", fontSize=9.4, leading=14),
        code=S("code", fontName="Mono", fontSize=8.2, leading=11.6),
        closing=S("closing", fontName="Pop-Md", fontSize=9.4, leading=14, spaceBefore=8),
    )


def fx(text):
    """Draw glyphs Poppins lacks in the monospace font; mark up `code`."""
    text = re.sub(r"`([^`]+)`",
                  lambda m: '<font name="Mono" size="8.4">' + m.group(1).replace(" ", "&nbsp;") + "</font>",
                  text)
    return text.replace("→", '<font name="Mono">→</font>')


def P(text, style="body"):
    return Paragraph(fx(text), ST[style])


def bullets(items):
    return [Paragraph(fx(t), ST["bullet"], bulletText="•") for t in items]


def heading(text, after):
    """Keep a heading with the first block that follows it."""
    return KeepTogether([P(text, "h1")] + (after if isinstance(after, list) else [after]))


# ---------------------------------------------------------------- tables
def table(rows, widths, bold_rows=(), first_col_bold=False):
    data = []
    for r, row in enumerate(rows):
        cells = []
        for c, val in enumerate(row):
            if r == 0:
                st = "head"
            elif r in bold_rows or (first_col_bold and c == 0):
                st = "cellb"
            else:
                st = "cell"
            cells.append(Paragraph(fx(val), ST[st]))
        data.append(cells)
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), BLACK),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 2.8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.2),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("LINEBELOW", (0, 1), (-1, -2), 0.4, RULE),
        ("BOX", (0, 0), (-1, -1), 0.9, BLACK),
    ]
    for r in range(1, len(rows)):
        style.append(("BACKGROUND", (0, r), (-1, r), colors.white if r % 2 else LIGHT))
    t.setStyle(TableStyle(style))
    return t


# ---------------------------------------------------------------- flowables
class Callout(Flowable):
    """#EDEDED box with a thick black bar on the left."""

    def __init__(self, label, text, width):
        super().__init__()
        self.width = width
        self.para = Paragraph(f'<font name="Pop-B">{label}</font> ' + fx(text), ST["callout"])
        self.pad = 9

    def wrap(self, aw, ah):
        _, h = self.para.wrap(self.width - 2 * self.pad - 4, ah)
        self.height = h + 2 * self.pad
        return self.width, self.height

    def draw(self):
        c = self.canv
        c.setFillColor(LIGHT)
        c.rect(0, 0, self.width, self.height, stroke=0, fill=1)
        c.setFillColor(BLACK)
        c.rect(0, 0, 4, self.height, stroke=0, fill=1)
        self.para.drawOn(c, self.pad + 4, self.pad)


class Rule(Flowable):
    def __init__(self, width, thickness=0.8, color=BLACK, space=6):
        super().__init__()
        self.width, self.t, self.color, self.space = width, thickness, color, space

    def wrap(self, aw, ah):
        return self.width, self.space * 2

    def draw(self):
        self.canv.setStrokeColor(self.color)
        self.canv.setLineWidth(self.t)
        self.canv.line(0, self.space, self.width, self.space)


class CodeBlock(Flowable):
    def __init__(self, lines, width):
        super().__init__()
        self.lines, self.width = lines, width
        self.lh = 11.2

    def wrap(self, aw, ah):
        self.height = len(self.lines) * self.lh + 14
        return self.width, self.height

    def draw(self):
        c = self.canv
        c.setFillColor(LIGHT)
        c.rect(0, 0, self.width, self.height, stroke=0, fill=1)
        c.setFillColor(BLACK)
        c.setFont("Mono", 8.2)
        y = self.height - 7 - 8.2
        for line in self.lines:
            c.drawString(9, y, line)
            y -= self.lh


class ArchDiagram(Flowable):
    """Architecture diagram: three columns, horizontal main flows, dashed auth."""

    def __init__(self, width):
        super().__init__()
        self.width = width
        self.height = 206

    def wrap(self, aw, ah):
        return self.width, self.height

    # -- primitives
    def box(self, x, y, w, h, name, tech, entry=False):
        c = self.canv
        c.setLineWidth(1)
        c.setStrokeColor(BLACK)
        c.setFillColor(BLACK if entry else colors.white)
        c.roundRect(x, y, w, h, 6, stroke=1, fill=1)
        cx = x + w / 2
        c.setFillColor(colors.white if entry else BLACK)
        c.setFont("Pop-B", 9)
        c.drawCentredString(cx, y + h / 2 + 2.5, name)
        c.setFillColor(colors.HexColor("#D9D9D9") if entry else GREY)
        c.setFont("Pop", 6.6)
        c.drawCentredString(cx, y + h / 2 - 8.5, tech)

    def arrow(self, x1, y1, x2, y2, dashed=False):
        c = self.canv
        c.setStrokeColor(BLACK)
        c.setFillColor(BLACK)
        c.setLineWidth(0.9)
        c.setDash(3, 2.2) if dashed else c.setDash()
        import math
        ang = math.atan2(y2 - y1, x2 - x1)
        hl = 5.5
        ex, ey = x2 - hl * 0.8 * math.cos(ang), y2 - hl * 0.8 * math.sin(ang)
        c.line(x1, y1, ex, ey)
        c.setDash()
        p = c.beginPath()
        p.moveTo(x2, y2)
        p.lineTo(x2 - hl * math.cos(ang - 0.42), y2 - hl * math.sin(ang - 0.42))
        p.lineTo(x2 - hl * math.cos(ang + 0.42), y2 - hl * math.sin(ang + 0.42))
        p.close()
        c.drawPath(p, stroke=0, fill=1)

    def label(self, x, y, text, anchor="middle"):
        c = self.canv
        c.setFont("Mono", 6.4)
        w = pdfmetrics.stringWidth(text, "Mono", 6.4)
        lx = {"middle": x - w / 2, "start": x, "end": x - w}[anchor]
        c.setFillColor(colors.white)
        c.rect(lx - 1.5, y - 2, w + 3, 8.2, stroke=0, fill=1)
        c.setFillColor(BLACK)
        c.drawString(lx, y, text)

    def draw(self):
        W = self.width
        bw, mw, dw = 96, 124, 90          # column widths
        g2 = 64                           # right gap
        g1 = W - bw - mw - dw - g2        # left gap (labels live here)
        x0, x1 = 0, bw + g1
        x2 = x1 + mw + g2
        rh, gap = 44, 37                  # row height, vertical gap
        yW = 4                            # WebSocket row
        yC = yW + rh + gap                # Clerk row
        yA = yC + rh + gap                # API row
        top = yA + rh

        # boxes
        self.box(x0, yW, bw, top - yW, "Browser", "React SPA on Vercel", entry=True)
        self.box(x1, yA, mw, rh, "REST API", "Express 5 on Bun · Render")
        self.box(x1, yC, mw, rh, "Clerk", "hosted sign-in, JWTs")
        self.box(x1, yW, mw, rh, "WebSocket server", "Bun.serve :8080 · Render")
        self.box(x2, yW, dw, top - yW, "PostgreSQL", "Neon · Prisma 7")

        # main flows (solid)
        self.arrow(bw, yA + rh / 2, x1, yA + rh / 2)
        self.label(bw + g1 / 2, yA + rh / 2 + 5, "HTTPS /api/v1 + Bearer")
        self.arrow(bw, yW + rh / 2, x1, yW + rh / 2)
        self.label(bw + g1 / 2, yW + rh / 2 + 5, "WSS …/quiz/:id?token=")
        self.label(bw + g1 / 2, yW + rh / 2 - 10, "events and broadcasts")
        self.arrow(x1 + mw, yA + rh / 2, x2, yA + rh / 2)
        self.label(x1 + mw + g2 / 2, yA + rh / 2 + 5, "Prisma")
        self.arrow(x1 + mw, yW + rh / 2, x2, yW + rh / 2)
        self.label(x1 + mw + g2 / 2, yW + rh / 2 + 5, "Prisma")

        # auth (dashed)
        self.arrow(bw, yC + rh / 2, x1, yC + rh / 2, dashed=True)
        self.label(bw + g1 / 2, yC + rh / 2 + 5, "sign in, get token")
        cx = x1 + mw / 2
        self.arrow(cx, yA, cx, yC + rh, dashed=True)
        self.label(cx + 5, yC + rh + gap / 2 - 2, "verify token", anchor="start")
        self.arrow(cx, yW + rh, cx, yC, dashed=True)
        self.label(cx + 5, yW + rh + gap / 2 - 2, "verifyToken on upgrade", anchor="start")


# ---------------------------------------------------------------- page decor
def on_page(canv, doc):
    canv.saveState()
    left, right = doc.leftMargin, A4[0] - doc.rightMargin
    y = 13 * mm
    canv.setStrokeColor(RULE)
    canv.setLineWidth(0.5)
    canv.line(left, y + 9, right, y + 9)
    canv.setFont("Pop-B", 7.6)
    canv.setFillColor(BLACK)
    canv.drawString(left, y, PROJECT)
    w = pdfmetrics.stringWidth(PROJECT + "  ", "Pop-B", 7.6)
    canv.setFont("Pop", 7.6)
    canv.setFillColor(GREY)
    canv.drawString(left + w, y, SUBTITLE)
    canv.drawRightString(right, y, str(doc.page))
    canv.restoreState()


# ---------------------------------------------------------------- content
def story(W):
    s = []
    s.append(Paragraph(PROJECT, ST["title"]))
    s.append(Paragraph(SUBTITLE, ST["subtitle"]))
    s.append(Paragraph(f"{AUTHOR} · Personal project, 2026 · Project write-up", ST["meta"]))
    s.append(Rule(W, 0.8, BLACK, 5))
    s.append(Spacer(1, 4))
    s.append(Callout(
        "In one line:",
        "a host's quiz and a 6-character join code go in; a Bun WebSocket server moves every "
        "participant to the same question, checks each answer against PostgreSQL and keeps a "
        "score; a ranked leaderboard and per-option results come out.", W))

    # 1 Problem
    s.append(heading("1. Problem", [
        P("A live quiz only works if everyone in the room sees the same question at the same time. "
          "Ordinary web pages fetch data only when they ask for it, so the server needs a way to push "
          "changes. Participants also join late or reload the page and must land on the current "
          "question, the right answer must be decided somewhere the participant cannot change, and "
          "only the quiz's host may start, advance or end it."),
    ]))
    s.append(P("Quizly is a full-stack web app for this. A host writes a multiple-choice quiz with a "
               "time limit per question and shares a join code. Participants sign in, enter the code and "
               "wait in a lobby. When the host starts, a WebSocket room for that quiz pushes each question "
               "to every screen. Answers are checked and scored on the server, and a leaderboard ranks "
               "people by correct answers, with speed as the tie-breaker. I built it to learn how Bun "
               "handles WebSockets and how Clerk authentication fits into an Express and WebSocket backend."))

    # 2 Architecture
    s.append(heading("2. Architecture", [
        P("The React app talks to two Bun processes that share one service layer and one PostgreSQL "
          "database. The REST API handles creating, editing and joining quizzes, plus start, next and end, "
          "the leaderboard and results. The WebSocket server keeps one room per quiz in memory, broadcasts "
          "live events and records answers. The two processes never call each other; the database is "
          "their only shared state. Both check Clerk session tokens: as a Bearer header on REST, and as a "
          "query parameter on the WebSocket upgrade (the browser WebSocket API cannot set custom headers)."),
    ]))
    s.append(KeepTogether([
        Spacer(1, 2), ArchDiagram(W),
        P("Legend: black box = entry point · solid arrow = main data flow · dashed arrow = authentication · "
          "labels give the protocol or route.", "note"),
    ]))
    s.append(KeepTogether(table([
        ["Component", "Language / stack", "Responsibility"],
        ["Web client", "TypeScript, React 19, Vite 7, React Query 5", "Screens, live phase machine (lobby → question → revealed → finished), per-question countdown, 2 s polling of leaderboard and score"],
        ["REST API", "TypeScript, Express 5 on Bun", "Quiz and question CRUD, join by code, start / next / end, leaderboard, results; Zod validation; role and ownership checks"],
        ["WebSocket server", "TypeScript, Bun.serve", "Token check on upgrade, rooms keyed by quiz ID, start / question-changed / end broadcasts, answer checking and score upsert"],
        ["Database", "PostgreSQL (Neon), Prisma 7", "6 models: User, Quiz, Question, Answer, UserQuizScore, QuizParticipant; stores the current question"],
        ["Auth", "Clerk", "Sign-in UI and session tokens; local User row created on first request"],
    ], [0.17 * W, 0.29 * W, 0.54 * W], first_col_bold=True)))

    # 3 Design concern
    s.append(heading("3. Design concern: one source of truth for live state", [
        P("The main risk in a live quiz is that clients disagree about the current question, about whether "
          "an answer was right, or about the score. Quizly keeps each decision on the server or in the database:"),
    ]))
    s += bullets([
        "<b>Current question.</b> `Quiz.currentQuestionId` is written by the start and next-question "
        "routes. A participant who opens the page while a quiz is `ACTIVE` resumes from it.",
        "<b>Question changes.</b> The WebSocket server broadcasts an index computed from database order; "
        "every client, the host included, changes question only on that message.",
        "<b>Correctness and score.</b> The server compares the submitted index with "
        "`correctOptionIndex` and keeps one `UserQuizScore` row per user and quiz.",
        "<b>Control.</b> REST writes require role `ADMIN` and ownership of the quiz; WebSocket "
        "start / next / end events require role `ADMIN`.",
    ])
    s.append(P("Timers are the exception: each browser runs its own countdown from the question's "
               "duration, so a late joiner's timer starts from the full duration.", "note"))

    # 4 Challenge
    s.append(heading("4. Biggest challenge: keeping every screen on the same question", [
        P("In the first live version, pressing Next made the host's browser send the whole next question "
          "inside the event, advance its own index and restart its own timer. Each participant did "
          "`index = index + 1` when the event arrived, and a separate React effect also kept the "
          "displayed question in step with that index, so the screen had two sources of truth: the event "
          "payload and a counter each client kept itself. Such a counter goes wrong if one event is "
          "missed, and it has no answer for a client that joins late or reloads."),
    ]))
    s.append(KeepTogether([
        P("Design options", "h2"),
        table([
            ["Option", "Trade-off"],
            ["Each client counts forward on every “next” event (first version)", "Position lives in every client; a missed event or a reload leaves it off by one"],
            ["Host sends the full question in the event (first version)", "Repeats data loaded over REST; a second source for the screen"],
            ["Event carries the ID; each client looks it up (24 Feb 2026)", "One source per client, but the index comes from each client's lookup"],
            ["Server broadcasts an index computed from database order; database keeps the current question (current)", "Clients only follow server messages; one extra ordered query per change"],
        ], [0.53 * W, 0.47 * W], bold_rows=(4,)),
    ]))
    s.append(KeepTogether([P("The solution", "h2"), P("I changed this in three steps, visible in the git history. First, the `change-question` "
               "event stopped carrying the question object: it carries only `questionId` and `order`, "
               "the host stopped advancing locally, and I removed the effect that synced the question to "
               "the index. Second, the WebSocket server began loading the quiz's questions ordered by "
               "`order`, computing `questionIndex`, and adding it to the `question-changed` broadcast. "
               "Clients use that index directly and ignore out-of-range values. Third, late joiners read "
               "`currentQuestion` from the REST quiz details on page load. The commits record what changed "
               "but not the exact symptom behind the last step, so I describe the design rather than a "
               "specific bug.")]))

    # 5 Core method
    s.append(heading("5. Core method: scoring and ranking", [
        P("Scoring happens when an answer arrives over the socket. Ranking is computed from the stored "
          "answers with one database `groupBy`, sorted and paginated in PostgreSQL:"),
        CodeBlock([
            "isCorrect      = (question.correctOptionIndex == selectedIdx)",
            "responseTimeMs = (duration − timeRemaining) × 1000      // sent by the browser",
            "totalScore    += isCorrect ? 100 : 0;  totalQuestions += 1",
            "",
            "rank users with ≥ 1 correct answer by:",
            "    correctCount DESC,  Σ responseTimeMs of correct answers ASC",
        ], W),
    ]))
    s.append(Spacer(1, 5))
    s.append(KeepTogether([
        P("Example: three 20-second questions, and Alice and Bob each get two right and one wrong. "
          "Alice's correct answers took 4 000 ms and 7 000 ms, Bob's 2 000 ms and 6 000 ms. Both have "
          "`correctCount = 2` and 200 points; Bob's sum is 8 000 ms against Alice's 11 000 ms, so Bob "
          "ranks first. Wrong answers count toward `totalQuestions` but not toward the time sum."),
    ]))

    # 6 What works today
    s.append(heading("6. What works today", [
        P("No performance was measured. The table lists behaviour I verified, and how."),
    ]))
    s.append(KeepTogether([
        table([
            ["Area", "Verified behaviour", "How verified"],
            ["Sign-in", "Clerk sign-in; token checked on every REST call and before every WebSocket upgrade", "Code and live use"],
            ["Hosting", "Create, edit (drafts) and delete quizzes; 6-character join codes, unique in the database", "Live use"],
            ["Live session", "Lobby, start, question changes, answers and end across several devices; final leaderboard", "Informal session with 4–5 friends"],
            ["Scoring", "Server-side correctness, 100 points per correct answer, ranked leaderboard, per-option results", "Code and live use"],
            ["Build health", "Backend and frontend type-check with 0 errors; production build succeeds (JS 469.51 kB, 141.38 kB gzip)", "Commands run on a clean copy for this write-up"],
        ], [0.15 * W, 0.55 * W, 0.30 * W], first_col_bold=True),
    ]))
    s.append(Spacer(1, 4))
    s += bullets([
        "<b>The real-time path works end to end.</b> A full quiz ran from lobby to leaderboard with several "
        "people on separate devices.",
        "<b>Late joiners are handled by design.</b> The live page reads the stored current question on "
        "load, so a participant who opens it mid-quiz starts on that question (from the code; not "
        "separately tested).",
        "<b>Both apps compile cleanly.</b> Strict TypeScript passes on the backend and frontend; the "
        "bundle size is a size, not a speed.",
        "<b>Some planned parts are not built.</b> Poll and word-cloud question types exist only as "
        "frontend types, and the results page's Export button has no action.",
    ])
    s.append(P("Caveat: the session with friends was informal and no numbers were recorded; there were no "
               "load or latency measurements. The usage, uptime and latency figures on the landing page "
               "are placeholder design copy, not measurements.", "note"))

    # 7 Tech stack
    s.append(heading("7. Tech stack", table([
        ["Area", "Technology"],
        ["Frontend", "React 19, TypeScript 5.9, Vite 7, React Router 7, TanStack React Query 5, Axios, Tailwind CSS 4"],
        ["Backend", "Bun (runtime and WebSocket server), Express 5, Zod 4"],
        ["Data", "PostgreSQL on Neon, Prisma 7 with the pg adapter, 9 migrations"],
        ["Auth", "Clerk (React SDK in the browser, Express SDK on the server)"],
        ["Hosting", "Vercel (frontend, SPA rewrite), Render (REST API and WebSocket server)"],
    ], [0.17 * W, 0.83 * W], first_col_bold=True)))

    # 8 Improvements
    s.append(heading("8. What I would improve next", bullets([
        "<b>Server-owned deadlines.</b> Store when each question was broadcast, send a deadline with it, "
        "and measure response time on the server instead of in the browser.",
        "<b>Reconnect and resync.</b> Reconnect the socket with backoff and reload the quiz state after a "
        "drop; today the client shows “Disconnected” until the page is reloaded.",
        "<b>Atomic quiz creation.</b> Create a quiz and all its questions in one Prisma transaction "
        "instead of one request per question.",
        "<b>Push the leaderboard.</b> Send leaderboard updates over the socket after each question instead "
        "of polling every 2 seconds.",
        "<b>More question types.</b> Finish the poll and word-cloud types the frontend already models.",
    ])))

    s.append(Paragraph(
        f'Live at <a href="{LIVE_URL}" color="black"><u>quizly.akshat21.me</u></a> (running as of '
        f'December 2026) · Source: <a href="{REPO_URL}" color="black"><u>github.com/akshat-code21/realtime-quiz-app</u></a> (public)',
        ST["closing"]))
    return s


def main():
    ensure_fonts()
    build_styles()
    doc = SimpleDocTemplate(
        str(OUT), pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm, topMargin=17 * mm, bottomMargin=22 * mm,
        title=f"{PROJECT}: project write-up", author=AUTHOR,
        subject=SUBTITLE, creator="build_writeup.py (ReportLab)",
    )
    W = doc.width
    def canvasmaker(*args, **kw):
        kw.update(initialFontName="Pop", initialFontSize=9.4)
        return Canvas(*args, **kw)

    doc.build(story(W), onFirstPage=on_page, onLaterPages=on_page, canvasmaker=canvasmaker)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
