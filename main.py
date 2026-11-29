"""
UniverSub - Live English subtitles for Indian-language audio.
Runs fully offline on your PC (Windows 10/11).
"""

import os
import sys
import json
import math
import time
import queue
import threading
import logging
from collections import Counter

import numpy as np
import tkinter as tk
from tkinter import ttk, messagebox, filedialog

APP_NAME = "UniverSub"
APP_VERSION = "1.2.0"

# Windowed (no-console) builds have no stdout/stderr; some libraries crash without them.
if sys.stdout is None:
    sys.stdout = open(os.devnull, "w")
if sys.stderr is None:
    sys.stderr = open(os.devnull, "w")

os.environ["HF_HUB_DISABLE_XET"] = "1"
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"

# ---------------------------------------------------------------- paths
DATA_DIR = os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser("~"), APP_NAME)
MODELS_DIR = os.path.join(DATA_DIR, "models")
SETTINGS_PATH = os.path.join(DATA_DIR, "settings.json")
LOG_PATH = os.path.join(DATA_DIR, "universub.log")
os.makedirs(MODELS_DIR, exist_ok=True)

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s",
                    handlers=[logging.FileHandler(LOG_PATH, encoding="utf-8")])
log = logging.getLogger("universub")

try:
    import pyaudiowpatch as pyaudio
    from faster_whisper import WhisperModel
    from faster_whisper.utils import download_model
except ImportError as e:
    log.error("Missing package: %s", e)
    _r = tk.Tk()
    _r.withdraw()
    messagebox.showerror(APP_NAME, "Missing required packages.\n\nRun:\n"
                         "pip install pyaudiowpatch faster-whisper numpy\n\n" + str(e))
    sys.exit(1)

# ---------------------------------------------------------------- config
SAMPLE_RATE = 16000
SILENCE_THRESH = 0.005
CHUNK_SEC = 4.0
OVERLAP_SEC = 0.5
CLEAR_AFTER_SEC = 6.0      # clear subtitle after this much silence
MAX_BACKLOG_CHUNKS = 3     # drop old audio if transcription falls behind

# name -> (whisper code, native script)
LANGUAGES = {
    "Hindi": ("hi", "हिन्दी"), "Tamil": ("ta", "தமிழ்"), "Telugu": ("te", "తెలుగు"),
    "Kannada": ("kn", "ಕನ್ನಡ"), "Malayalam": ("ml", "മലയാളം"), "Bengali": ("bn", "বাংলা"),
    "Marathi": ("mr", "मराठी"), "Gujarati": ("gu", "ગુજરાતી"), "Punjabi": ("pa", "ਪੰਜਾਬੀ"),
    "Urdu": ("ur", "اردو"),
}
QUALITIES = {
    "Fastest": dict(model="tiny", mb=75, desc="Quickest. Fine for clear speech on older PCs."),
    "Fast": dict(model="small", mb=480, desc="Balanced speed and accuracy for most PCs.",
                 badge="RECOMMENDED"),
    "Best": dict(model="medium", mb=1500, desc="Most accurate. Needs a fast PC."),
}
DEFAULTS = {"language": "Hindi", "quality": "Fast", "font_size": 26}

# ---------------------------------------------------------------- theme
C = dict(
    bg="#0f172a", card="#1e293b", card_hover="#293a54", sel_bg="#123b44", border="#475569",
    text="#f1f5f9", muted="#94a3b8", accent="#2dd4bf", accent_hover="#5eead4", on_accent="#042f2e",
    ok="#22c55e", warn="#f59e0b", err="#ef4444", ctl="#1f2937", ctl_hover="#374151",
)


def load_settings():
    s = dict(DEFAULTS)
    try:
        with open(SETTINGS_PATH, "r", encoding="utf-8") as f:
            s.update(json.load(f))
    except Exception:
        pass
    if s["language"] not in LANGUAGES:
        s["language"] = DEFAULTS["language"]
    if s["quality"] not in QUALITIES:
        s["quality"] = DEFAULTS["quality"]
    return s


def save_settings(s):
    try:
        with open(SETTINGS_PATH, "w", encoding="utf-8") as f:
            json.dump(s, f, indent=2)
    except Exception as e:
        log.warning("Could not save settings: %s", e)


def folder_size(path):
    total = 0
    for root, _, files in os.walk(path):
        for name in files:
            try:
                total += os.path.getsize(os.path.join(root, name))
            except OSError:
                pass
    return total


def model_cached(name):
    try:
        download_model(name, local_files_only=True, cache_dir=MODELS_DIR)
        return True
    except Exception:
        return False


def fmt_size(mb):
    return f"{mb / 1000:.1f} GB" if mb >= 1000 else f"{mb} MB"


def lerp_color(a, b, t):
    return "#%02x%02x%02x" % tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


# ---------------------------------------------------------------- audio
def find_loopback(p):
    """Find the WASAPI loopback device of the default speakers/headphones."""
    try:
        d = p.get_default_wasapi_loopback()
        return d["index"], d
    except Exception:
        pass
    try:
        api = p.get_host_api_info_by_type(pyaudio.paWASAPI)
        out = p.get_device_info_by_index(api["defaultOutputDevice"])
        for i in range(p.get_device_count()):
            d = p.get_device_info_by_index(i)
            if d.get("isLoopbackDevice") and out["name"] in d["name"]:
                return i, d
        for i in range(p.get_device_count()):
            d = p.get_device_info_by_index(i)
            if d.get("isLoopbackDevice"):
                return i, d
    except Exception as e:
        log.error("Loopback error: %s", e)
    return None, None


def to_16k(audio, rate):
    if rate == SAMPLE_RATE:
        return audio
    if rate % SAMPLE_RATE == 0:  # e.g. 48000 -> 16000: average samples (acts as a low-pass)
        f = rate // SAMPLE_RATE
        n = len(audio) // f * f
        return audio[:n].reshape(-1, f).mean(axis=1)
    n_out = int(len(audio) * SAMPLE_RATE / rate)
    x = np.linspace(0, len(audio) - 1, n_out)
    return np.interp(x, np.arange(len(audio)), audio).astype(np.float32)


# ---------------------------------------------------------------- UI widgets
def _descendants(w):
    out = []
    for c in w.winfo_children():
        out.append(c)
        out.extend(_descendants(c))
    return out


class Card(tk.Frame):
    """Clickable selectable card with hover + selected states."""

    def __init__(self, parent, command):
        super().__init__(parent, bg=C["card"], bd=0, highlightthickness=2,
                         highlightbackground=C["card"], highlightcolor=C["card"], cursor="hand2")
        self.command = command
        self.selected = False
        self.hover = False

    def finish(self):
        for w in [self] + _descendants(self):
            w.bind("<Enter>", self._on_enter, add="+")
            w.bind("<Leave>", self._on_leave, add="+")
            w.bind("<Button-1>", lambda e: self.command(), add="+")
            try:
                w.configure(cursor="hand2")
            except tk.TclError:
                pass
        self.paint()

    def _on_enter(self, _e):
        self.hover = True
        self.paint()

    def _on_leave(self, _e):
        self.after(30, self._check_hover)

    def _check_hover(self):
        try:
            x, y = self.winfo_pointerxy()
            w = self.winfo_containing(x, y)
        except Exception:
            return
        inside = False
        while w is not None:
            if w is self:
                inside = True
                break
            w = w.master
        if inside != self.hover:
            self.hover = inside
            self.paint()

    def set_selected(self, value):
        self.selected = value
        self.paint()

    def paint(self):
        if self.selected:
            bg, border = C["sel_bg"], C["accent"]
        elif self.hover:
            bg, border = C["card_hover"], C["border"]
        else:
            bg, border = C["card"], C["card"]
        self.configure(bg=bg, highlightbackground=border, highlightcolor=border)
        for w in _descendants(self):
            try:
                w.configure(bg=bg)
            except tk.TclError:
                pass


class Session:
    """State for one subtitle session (so going back to settings cleanly stops old threads)."""

    def __init__(self):
        self.stop = threading.Event()
        self.paused = False
        self.processing = False
        self.level = 0.0
        self.audio_q = queue.Queue()
        self.ui_q = queue.Queue()  # ("subtitle"|"status"|"error", text)


# ---------------------------------------------------------------- app
class App:
    def __init__(self):
        self.settings = load_settings()
        self.root = tk.Tk()
        self.root.protocol("WM_DELETE_WINDOW", self.quit)

        st = ttk.Style(self.root)
        try:
            st.theme_use("clam")
        except tk.TclError:
            pass
        st.configure("Accent.Horizontal.TProgressbar", troughcolor=C["card"], background=C["accent"],
                     bordercolor=C["card"], lightcolor=C["accent"], darkcolor=C["accent"], thickness=10)

        self.model = None
        self.lang_code = "hi"
        self.session = None
        self.closing = False
        self.load_token = 0
        self.load_state = ("", "")
        self._bound = []
        self.borderless = False
        self.tr_win = None
        self.tr_text = None

        self.show_setup()

    # ------------------------------------------------ helpers
    def clear(self):
        self._unbind_all()
        for w in self.root.winfo_children():
            w.destroy()

    def _bind(self, seq, fn):
        self.root.bind(seq, fn)
        self._bound.append(seq)

    def _unbind_all(self):
        for seq in self._bound:
            self.root.unbind(seq)
        self._bound = []

    def center(self, w, h):
        sw, sh = self.root.winfo_screenwidth(), self.root.winfo_screenheight()
        self.root.geometry(f"{w}x{h}+{(sw - w) // 2}+{max(10, (sh - h) // 3)}")

    def end_session(self):
        if self.session:
            self.session.stop.set()
            self.session = None
        if self.tr_win is not None:
            try:
                self.tr_win.destroy()
            except Exception:
                pass
            self.tr_win = None

    def quit(self):
        self.closing = True
        self.load_token += 1
        self.end_session()
        save_settings(self.settings)
        try:
            self.root.destroy()
        except Exception:
            pass

    # ================================================ screen 1: setup
    def show_setup(self):
        self.end_session()
        self.clear()
        r = self.root
        r.title(f"{APP_NAME} Setup")
        r.configure(bg=C["bg"])
        r.attributes("-topmost", False)
        r.attributes("-alpha", 1.0)
        r.overrideredirect(False)
        r.resizable(False, False)
        r.minsize(0, 0)
        self.borderless = False
        self.center(580, 700)

        self.sel_lang = self.settings["language"]
        self.sel_quality = self.settings["quality"]
        cached = {n: model_cached(q["model"]) for n, q in QUALITIES.items()}

        tk.Label(r, text=f"v{APP_VERSION}", fg="#64748b", bg=C["bg"],
                 font=("Segoe UI", 8)).pack(side="bottom", pady=(0, 8))
        wrap = tk.Frame(r, bg=C["bg"])
        wrap.pack(fill="both", expand=True, padx=30)

        # header
        head = tk.Frame(wrap, bg=C["bg"])
        head.pack(pady=(26, 2))
        logo = tk.Canvas(head, width=46, height=34, bg=C["bg"], highlightthickness=0)
        logo.pack(side="left", padx=(0, 10))
        logo.create_rectangle(2, 2, 44, 32, outline=C["accent"], width=2)
        logo.create_line(9, 15, 37, 15, fill=C["accent"], width=3)
        logo.create_line(15, 23, 31, 23, fill=C["accent"], width=3)
        tk.Label(head, text="Univer", font=("Segoe UI", 28, "bold"), fg=C["text"], bg=C["bg"]).pack(side="left")
        tk.Label(head, text="Sub", font=("Segoe UI", 28, "bold"), fg=C["accent"], bg=C["bg"]).pack(side="left")
        tk.Label(wrap, text="Live English subtitles for any Indian-language audio",
                 font=("Segoe UI", 10), fg=C["muted"], bg=C["bg"]).pack(pady=(0, 22))

        # step 1: language
        tk.Label(wrap, text="1   WHAT LANGUAGE IS BEING SPOKEN?", font=("Segoe UI", 9, "bold"),
                 fg=C["muted"], bg=C["bg"], anchor="w").pack(fill="x", pady=(0, 8))
        lg = tk.Frame(wrap, bg=C["bg"])
        lg.pack(fill="x")
        for c in range(5):
            lg.columnconfigure(c, weight=1, uniform="lang")
        self.lang_cards = {}
        for i, (name, (_code, native)) in enumerate(LANGUAGES.items()):
            card = Card(lg, command=lambda n=name: self.pick_lang(n))
            tk.Label(card, text=native, font=("Nirmala UI", 13), fg=C["text"], bg=C["card"]).pack(pady=(10, 0))
            tk.Label(card, text=name, font=("Segoe UI", 9), fg=C["muted"], bg=C["card"]).pack(pady=(0, 10))
            card.finish()
            card.grid(row=i // 5, column=i % 5, sticky="nsew", padx=3, pady=3)
            self.lang_cards[name] = card

        # step 2: quality
        tk.Label(wrap, text="2   CHOOSE QUALITY", font=("Segoe UI", 9, "bold"),
                 fg=C["muted"], bg=C["bg"], anchor="w").pack(fill="x", pady=(18, 8))
        qg = tk.Frame(wrap, bg=C["bg"])
        qg.pack(fill="x")
        for c in range(3):
            qg.columnconfigure(c, weight=1, uniform="qual")
        self.q_cards = {}
        for i, (name, q) in enumerate(QUALITIES.items()):
            card = Card(qg, command=lambda n=name: self.pick_quality(n))
            tk.Label(card, text=q.get("badge", " "), font=("Segoe UI", 7, "bold"),
                     fg=C["accent"], bg=C["card"]).pack(pady=(8, 0))
            tk.Label(card, text=name, font=("Segoe UI", 14, "bold"), fg=C["text"], bg=C["card"]).pack()
            tk.Label(card, text=q["desc"], font=("Segoe UI", 9), fg=C["muted"], bg=C["card"],
                     wraplength=150, justify="center", height=3).pack(padx=8, pady=(2, 4))
            if cached[name]:
                tk.Label(card, text="✓ Downloaded", font=("Segoe UI", 9, "bold"),
                         fg=C["ok"], bg=C["card"]).pack(pady=(0, 10))
            else:
                tk.Label(card, text=f"↓ {fmt_size(q['mb'])} download", font=("Segoe UI", 9),
                         fg=C["muted"], bg=C["card"]).pack(pady=(0, 10))
            card.finish()
            card.grid(row=0, column=i, sticky="nsew", padx=3)
            self.q_cards[name] = card

        # summary + start
        self.summary = tk.Label(wrap, text="", font=("Segoe UI", 10), fg=C["muted"], bg=C["bg"])
        self.summary.pack(pady=(22, 8))
        btn = tk.Label(wrap, text="▶   Start Subtitles", font=("Segoe UI", 13, "bold"),
                       bg=C["accent"], fg=C["on_accent"], padx=48, pady=12, cursor="hand2")
        btn.pack()
        btn.bind("<Enter>", lambda e: btn.config(bg=C["accent_hover"]))
        btn.bind("<Leave>", lambda e: btn.config(bg=C["accent"]))
        btn.bind("<Button-1>", lambda e: self.on_start())
        tk.Label(wrap, text="Works with anything playing on your PC: videos, streams, calls.\n"
                            "Everything runs offline after the first download.",
                 font=("Segoe UI", 9), fg="#64748b", bg=C["bg"], justify="center").pack(pady=(16, 0))

        self._bind("<Return>", lambda e: self.on_start())
        self.refresh_selection()

    def pick_lang(self, name):
        self.sel_lang = name
        self.refresh_selection()

    def pick_quality(self, name):
        self.sel_quality = name
        self.refresh_selection()

    def refresh_selection(self):
        for n, c in self.lang_cards.items():
            c.set_selected(n == self.sel_lang)
        for n, c in self.q_cards.items():
            c.set_selected(n == self.sel_quality)
        self.summary.config(text=f"{self.sel_lang} → English     •     {self.sel_quality} quality")

    def on_start(self):
        self.settings["language"] = self.sel_lang
        self.settings["quality"] = self.sel_quality
        save_settings(self.settings)
        self.lang_code = LANGUAGES[self.sel_lang][0]
        q = QUALITIES[self.sel_quality]
        self.show_loading(q["model"], q["mb"])

    # ================================================ screen 2: download / load model
    def show_loading(self, model_name, size_mb):
        self.clear()
        r = self.root
        r.title(f"{APP_NAME} - Loading")
        r.configure(bg=C["bg"])
        self.center(480, 280)

        tk.Label(r, text="Getting ready…", font=("Segoe UI", 18, "bold"), fg=C["text"], bg=C["bg"]).pack(pady=(28, 6))
        self.load_label = tk.Label(r, text="Checking model…", fg=C["text"], bg=C["bg"],
                                   font=("Segoe UI", 10), wraplength=420, justify="center")
        self.load_label.pack(pady=4)
        self.load_bar = ttk.Progressbar(r, length=380, mode="indeterminate", style="Accent.Horizontal.TProgressbar")
        self.load_bar.pack(pady=14)
        self.load_bar.start(12)
        self.load_hint = tk.Label(r, text="", fg=C["muted"], bg=C["bg"], font=("Segoe UI", 9), wraplength=420)
        self.load_hint.pack()
        self.back_btn = tk.Label(r, text="← Back", fg=C["text"], bg=C["card"], padx=16, pady=5,
                                 font=("Segoe UI", 10), cursor="hand2")
        self.back_btn.pack(pady=18)
        self.back_btn.bind("<Button-1>", lambda e: self.cancel_loading())
        self.back_btn.bind("<Enter>", lambda e: self.back_btn.config(bg=C["card_hover"]))
        self.back_btn.bind("<Leave>", lambda e: self.back_btn.config(bg=C["card"]))

        self.load_token += 1
        token = self.load_token
        self.load_state = ("check", "")
        baseline = folder_size(MODELS_DIR)
        threading.Thread(target=self._load_worker, args=(model_name, token), daemon=True).start()
        self._poll_loading(token, size_mb, baseline)

    def _load_worker(self, model_name, token):
        try:
            try:
                path = download_model(model_name, local_files_only=True, cache_dir=MODELS_DIR)
            except Exception:
                self.load_state = ("download", "")
                log.info("Downloading model %s", model_name)
                path = download_model(model_name, cache_dir=MODELS_DIR)
            self.load_state = ("load", "")
            log.info("Loading model %s", model_name)
            model = WhisperModel(path, device="cpu", compute_type="int8")
            if token == self.load_token:
                self.model = model
                self.load_state = ("ready", "")
                log.info("Model ready")
        except Exception as e:
            log.exception("Model load failed")
            if token == self.load_token:
                self.load_state = ("error", str(e))

    def _poll_loading(self, token, size_mb, baseline):
        if token != self.load_token or self.closing:
            return
        phase, detail = self.load_state
        if phase == "download":
            done_mb = max(0, folder_size(MODELS_DIR) - baseline) / 1e6
            pct = min(99, done_mb / size_mb * 100)
            if str(self.load_bar["mode"]) != "determinate":
                self.load_bar.stop()
                self.load_bar.config(mode="determinate", maximum=100)
            self.load_bar["value"] = pct
            self.load_label.config(text=f"Downloading model (one time only)…  {done_mb:,.0f} / ~{size_mb:,} MB")
            self.load_hint.config(text="Keep this window open. Needs an internet connection.")
        elif phase == "load":
            if str(self.load_bar["mode"]) != "indeterminate":
                self.load_bar.config(mode="indeterminate")
                self.load_bar.start(12)
            self.load_label.config(text="Loading model into memory…")
            self.load_hint.config(text="This can take up to a minute.")
        elif phase == "ready":
            self.load_bar.stop()
            self.show_overlay()
            return
        elif phase == "error":
            self.load_bar.stop()
            self.load_label.config(text="Could not load the model.", fg=C["err"])
            self.load_hint.config(text=f"{detail}\n\nIf this is the first run, check your internet connection.")
            return
        self.root.after(400, self._poll_loading, token, size_mb, baseline)

    def cancel_loading(self):
        self.load_token += 1
        self.show_setup()

    # ================================================ screen 3: subtitle overlay
    def show_overlay(self):
        self.clear()
        r = self.root
        s = self.session = Session()
        self.history = []
        self.last_text = ""
        self.last_sub = None
        self.fade_t0 = None
        self.err = False
        self.flash_until = 0.0
        self.disp_level = 0.0
        self.ctl_visible = False
        self._status_cache = None

        r.title(f"{APP_NAME} Subtitles")
        r.configure(bg="black")
        r.attributes("-topmost", True)
        r.attributes("-alpha", 0.92)
        r.resizable(True, True)
        r.minsize(460, 110)
        sw = r.winfo_screenwidth()
        w = min(1000, sw - 100)
        r.geometry(f"{w}x170+{(sw - w) // 2}+60")

        # top strip: live meter + status on the left, controls (on hover) on the right
        self.strip = tk.Frame(r, bg="black", height=26)
        self.strip.pack(fill="x", padx=8, pady=(6, 0))
        self.strip.pack_propagate(False)
        self.meter = tk.Canvas(self.strip, width=30, height=18, bg="black", highlightthickness=0)
        self.meter.pack(side="left")
        self.bars = [self.meter.create_rectangle(i * 6, 16, i * 6 + 4, 18, fill=C["accent"], width=0)
                     for i in range(5)]
        self.status = tk.Label(self.strip, text="", font=("Segoe UI", 9), fg=C["muted"], bg="black")
        self.status.pack(side="left", padx=(8, 0))

        self.controls = tk.Frame(self.strip, bg="black")
        self.btn_pause = self._ctl("⏸ Pause", self.toggle_pause)
        self._ctl("A−", lambda: self.change_font(-2))
        self._ctl("A+", lambda: self.change_font(+2))
        self._ctl("Copy", self.copy_last)
        self._ctl("Transcript", self.open_transcript)
        self._ctl("⚙ Settings", self.show_setup)
        self._ctl("✕", self.quit)

        self.label = tk.Label(r, text="Listening…", font=("Segoe UI", self.settings["font_size"], "bold"),
                              fg=C["muted"], bg="black", wraplength=w - 30)
        self.label.pack(expand=True, fill="both", padx=12, pady=(2, 10))

        self.menu = tk.Menu(r, tearoff=0)
        self.menu.add_command(label="Pause / Resume   (Space)", command=self.toggle_pause)
        self.menu.add_command(label="Copy last line   (C)", command=self.copy_last)
        self.menu.add_command(label="Transcript   (T)", command=self.open_transcript)
        self.menu.add_separator()
        self.menu.add_command(label="Larger text   (+)", command=lambda: self.change_font(+2))
        self.menu.add_command(label="Smaller text   (-)", command=lambda: self.change_font(-2))
        self.menu.add_command(label="Show / hide title bar", command=self.toggle_borderless)
        self.menu.add_separator()
        self.menu.add_command(label="Change language / quality", command=self.show_setup)
        self.menu.add_command(label="Quit", command=self.quit)

        self._bind("<Button-1>", self._start_move)
        self._bind("<B1-Motion>", self._do_move)
        self._bind("<Button-3>", lambda e: self.menu.tk_popup(e.x_root, e.y_root))
        self._bind("<Configure>", self._on_resize)
        self._bind("<MouseWheel>", lambda e: self.change_font(+2 if e.delta > 0 else -2))
        self._bind("<space>", lambda e: self.toggle_pause())
        self._bind("<plus>", lambda e: self.change_font(+2))
        self._bind("<equal>", lambda e: self.change_font(+2))
        self._bind("<minus>", lambda e: self.change_font(-2))
        self._bind("<Key-c>", lambda e: self.copy_last())
        self._bind("<Key-t>", lambda e: self.open_transcript())

        threading.Thread(target=self._audio_capture, args=(s,), daemon=True).start()
        threading.Thread(target=self._transcribe, args=(s,), daemon=True).start()
        self._tick(s)

    def _ctl(self, text, cmd):
        b = tk.Label(self.controls, text=text, font=("Segoe UI", 9), fg=C["text"], bg=C["ctl"],
                     padx=8, pady=1, cursor="hand2")
        b.pack(side="left", padx=2)
        b.bind("<Enter>", lambda e: b.config(bg=C["ctl_hover"]))
        b.bind("<Leave>", lambda e: b.config(bg=C["ctl"]))
        b.bind("<Button-1>", lambda e: (cmd(), "break")[1])
        return b

    def _on_resize(self, e):
        if e.widget is self.root and self.session:
            self.label.config(wraplength=max(120, e.width - 30))

    def _start_move(self, e):
        self._drag = (e.x_root, e.y_root, self.root.winfo_x(), self.root.winfo_y())

    def _do_move(self, e):
        if getattr(self, "_drag", None):
            x0, y0, wx, wy = self._drag
            self.root.geometry(f"+{wx + e.x_root - x0}+{wy + e.y_root - y0}")

    # ---- interactions
    def change_font(self, delta):
        if not self.session:
            return
        self.settings["font_size"] = max(12, min(72, self.settings["font_size"] + delta))
        self.label.config(font=("Segoe UI", self.settings["font_size"], "bold"))

    def toggle_borderless(self):
        self.borderless = not self.borderless
        self.root.overrideredirect(self.borderless)

    def toggle_pause(self):
        s = self.session
        if not s:
            return
        s.paused = not s.paused
        self.fade_t0 = None
        self.last_sub = None
        if s.paused:
            while not s.audio_q.empty():
                try:
                    s.audio_q.get_nowait()
                except queue.Empty:
                    break
            self.label.config(text="Paused  (press Space to resume)", fg=C["muted"])
            self.btn_pause.config(text="▶ Resume")
        else:
            self.label.config(text="Listening…", fg=C["muted"])
            self.btn_pause.config(text="⏸ Pause")

    def copy_last(self):
        if not self.session:
            return
        if self.last_text:
            self.root.clipboard_clear()
            self.root.clipboard_append(self.last_text)
            self.root.update()
            self.flash_text = "Copied ✓"
        else:
            self.flash_text = "Nothing to copy yet"
        self.flash_until = time.time() + 1.5

    def open_transcript(self):
        if self.tr_win is not None:
            try:
                self.tr_win.lift()
                return
            except Exception:
                self.tr_win = None
        w = tk.Toplevel(self.root)
        self.tr_win = w
        w.title(f"{APP_NAME} Transcript")
        w.geometry("540x400")
        w.configure(bg=C["bg"])
        w.attributes("-topmost", True)

        bar = tk.Frame(w, bg=C["bg"])
        bar.pack(fill="x", padx=10, pady=(10, 6))

        def mk(text, cmd):
            b = tk.Label(bar, text=text, font=("Segoe UI", 9), fg=C["text"], bg=C["card"],
                         padx=12, pady=4, cursor="hand2")
            b.pack(side="left", padx=(0, 6))
            b.bind("<Enter>", lambda e: b.config(bg=C["card_hover"]))
            b.bind("<Leave>", lambda e: b.config(bg=C["card"]))
            b.bind("<Button-1>", lambda e: cmd())

        mk("Copy all", self._tr_copy)
        mk("Save as .txt", self._tr_save)
        mk("Clear", self._tr_clear)

        body = tk.Frame(w, bg=C["bg"])
        body.pack(fill="both", expand=True, padx=10, pady=(0, 10))
        sb = tk.Scrollbar(body)
        sb.pack(side="right", fill="y")
        self.tr_text = tk.Text(body, bg=C["card"], fg=C["text"], font=("Segoe UI", 11), wrap="word",
                               relief="flat", padx=10, pady=8, yscrollcommand=sb.set, state="disabled")
        self.tr_text.pack(fill="both", expand=True)
        sb.config(command=self.tr_text.yview)
        for ts, text in self.history:
            self._tr_append(ts, text)

        def on_close():
            self.tr_win = None
            self.tr_text = None
            w.destroy()
        w.protocol("WM_DELETE_WINDOW", on_close)

    def _tr_append(self, ts, text):
        if self.tr_text is None:
            return
        try:
            self.tr_text.config(state="normal")
            self.tr_text.insert("end", f"[{ts}]  {text}\n")
            self.tr_text.see("end")
            self.tr_text.config(state="disabled")
        except Exception:
            pass

    def _tr_copy(self):
        self.root.clipboard_clear()
        self.root.clipboard_append("\n".join(f"[{t}] {x}" for t, x in self.history))
        self.root.update()

    def _tr_save(self):
        path = filedialog.asksaveasfilename(parent=self.tr_win, defaultextension=".txt",
                                            filetypes=[("Text file", "*.txt")],
                                            initialfile="universub-transcript.txt")
        if path:
            try:
                with open(path, "w", encoding="utf-8") as f:
                    f.write("\n".join(f"[{t}] {x}" for t, x in self.history))
            except Exception as e:
                messagebox.showerror(APP_NAME, f"Could not save:\n{e}", parent=self.tr_win)

    def _tr_clear(self):
        self.history = []
        if self.tr_text is not None:
            self.tr_text.config(state="normal")
            self.tr_text.delete("1.0", "end")
            self.tr_text.config(state="disabled")

    # ---- animation / UI loop (runs every 60 ms)
    def _tick(self, s):
        if self.closing or s.stop.is_set() or s is not self.session:
            return
        now = time.time()
        try:
            while True:
                kind, text = s.ui_q.get_nowait()
                if kind == "subtitle":
                    if s.paused:
                        continue
                    self.err = False
                    self.label.config(text=text, fg="#475569")
                    self.fade_t0 = now
                    self.last_sub = now
                    self.last_text = text
                    ts = time.strftime("%H:%M:%S")
                    self.history.append((ts, text))
                    self._tr_append(ts, text)
                elif kind == "error":
                    self.err = True
                    self.label.config(text=text, fg=C["err"])
                    self.fade_t0 = None
                    self.last_sub = None
                else:
                    self.err = False
                    if not s.paused:
                        self.label.config(text=text, fg=C["muted"])
                    self.last_sub = None
        except queue.Empty:
            pass

        # fade-in of a new subtitle
        if self.fade_t0 is not None:
            p = min(1.0, (now - self.fade_t0) / 0.25)
            self.label.config(fg=lerp_color((71, 85, 105), (255, 255, 255), p))
            if p >= 1.0:
                self.fade_t0 = None

        # clear stale subtitle after silence
        if self.last_sub and now - self.last_sub > CLEAR_AFTER_SEC:
            self.label.config(text="Listening…", fg=C["muted"])
            self.last_sub = None

        # status text
        if self.err:
            state, col = "No audio", C["err"]
        elif s.paused:
            state, col = "Paused", C["warn"]
        elif now < self.flash_until:
            state, col = self.flash_text, C["ok"]
        elif s.processing:
            state, col = "Translating…", C["warn"]
        else:
            state, col = "Listening", C["accent"]
        status = f"{state}   ·   {self.settings['language']} → English"
        if (status, col) != self._status_cache:
            self.status.config(text=status, fg=col)
            self._status_cache = (status, col)

        # live level meter
        lvl = min(1.0, s.level * 6)
        self.disp_level = max(lvl, self.disp_level * 0.85)
        if self.err:
            bar_col, amp = C["err"], 0.0
        elif s.paused:
            bar_col, amp = C["muted"], 0.0
        else:
            bar_col, amp = (C["warn"] if s.processing else C["accent"]), self.disp_level
        for i, bar in enumerate(self.bars):
            wob = 0.55 + 0.45 * abs(math.sin(now * 7 + i * 1.4))
            h = 2 + 14 * amp * wob
            self.meter.coords(bar, i * 6, 18 - h, i * 6 + 4, 18)
            self.meter.itemconfig(bar, fill=bar_col)

        # show controls only while the pointer is over the window
        x, y = self.root.winfo_pointerxy()
        rx, ry = self.root.winfo_rootx(), self.root.winfo_rooty()
        inside = rx <= x < rx + self.root.winfo_width() and ry <= y < ry + self.root.winfo_height()
        if inside and not self.ctl_visible:
            self.controls.pack(side="right")
            self.ctl_visible = True
        elif not inside and self.ctl_visible:
            self.controls.pack_forget()
            self.ctl_visible = False

        self.root.after(60, self._tick, s)

    # ================================================ worker: audio capture
    def _audio_capture(self, s):
        p = None
        stream = None
        try:
            p = pyaudio.PyAudio()
            idx, info = None, None
            while not s.stop.is_set():
                idx, info = find_loopback(p)
                if idx is not None:
                    break
                s.ui_q.put(("error", "No audio output found. Plug in speakers or headphones, then play something…"))
                time.sleep(2)
                p.terminate()
                p = pyaudio.PyAudio()
            if idx is None:
                return

            rate = int(info["defaultSampleRate"])
            channels = max(1, int(info["maxInputChannels"]))
            frames = int(rate * 0.5)
            log.info("Capturing from: %s (%d Hz, %d ch)", info["name"], rate, channels)

            def callback(in_data, frame_count, time_info, status):
                if s.stop.is_set():
                    return (None, pyaudio.paAbort)
                audio = np.frombuffer(in_data, dtype=np.float32)
                if channels > 1:
                    audio = audio[: len(audio) // channels * channels].reshape(-1, channels).mean(axis=1)
                if len(audio):
                    s.level = float(np.sqrt(np.mean(audio * audio)))
                if not s.paused:
                    s.audio_q.put(to_16k(audio, rate))
                return (None, pyaudio.paContinue)

            stream = p.open(format=pyaudio.paFloat32, channels=channels, rate=rate, input=True,
                            input_device_index=idx, frames_per_buffer=frames, stream_callback=callback)
            stream.start_stream()
            s.ui_q.put(("status", "Listening…"))
            while not s.stop.is_set():
                time.sleep(0.2)
        except Exception as e:
            log.exception("Audio capture failed")
            s.ui_q.put(("error", f"Audio capture failed: {e}"))
        finally:
            try:
                if stream:
                    stream.stop_stream()
                    stream.close()
                if p:
                    p.terminate()
            except Exception:
                pass

    # ================================================ worker: transcription
    def _transcribe(self, s):
        buffer = np.zeros(0, dtype=np.float32)
        chunk_samples = int(SAMPLE_RATE * CHUNK_SEC)
        overlap_samples = int(SAMPLE_RATE * OVERLAP_SEC)

        while not s.stop.is_set():
            try:
                chunk = s.audio_q.get(timeout=0.5)
            except queue.Empty:
                continue
            if s.paused:
                buffer = np.zeros(0, dtype=np.float32)
                continue
            buffer = np.concatenate([buffer, chunk])

            # keep latency bounded if the PC can't keep up
            if len(buffer) > chunk_samples * MAX_BACKLOG_CHUNKS:
                buffer = buffer[-chunk_samples * 2:]

            while len(buffer) >= chunk_samples and not s.stop.is_set() and not s.paused:
                segment = buffer[:chunk_samples].copy()
                buffer = buffer[chunk_samples - overlap_samples:]

                if np.abs(segment).mean() < SILENCE_THRESH:
                    continue
                fft = np.abs(np.fft.rfft(segment))
                if np.std(fft) / (np.mean(fft) + 1e-6) > 12.0:
                    continue  # tonal noise / beeps

                s.processing = True
                try:
                    segments, _ = self.model.transcribe(
                        segment, beam_size=3, language=self.lang_code, task="translate",
                        vad_filter=True, vad_parameters={"min_silence_duration_ms": 100},
                        condition_on_previous_text=False, no_speech_threshold=0.4)
                    texts = []
                    for seg in segments:
                        txt = seg.text.strip()
                        words = txt.split()
                        if len(words) > 4 and len(set(words)) <= 3:
                            continue  # repetition hallucination
                        if words and Counter(words).most_common(1)[0][1] > 4:
                            continue
                        texts.append(txt)
                    final = " ".join(texts).strip()
                    if final:
                        log.info("-> %s", final)
                        s.ui_q.put(("subtitle", final))
                except Exception as e:
                    log.error("Transcription error: %s", e)
                finally:
                    s.processing = False

    def run(self):
        self.root.mainloop()
        self.end_session()
        log.info("Goodbye")


def main():
    try:
        App().run()
    except Exception as e:
        log.exception("Fatal error")
        r = tk.Tk()
        r.withdraw()
        messagebox.showerror(APP_NAME, f"Unexpected error:\n{e}\n\nLog: {LOG_PATH}")


if __name__ == "__main__":
    main()