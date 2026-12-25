import wave
from pathlib import Path

import pygame

# Approximate start times in seconds. Adjust these to match the recording.
LYRICS = [
    (12, 'Hamein chitthiyan mili hain mahtab se'),
    (16, 'Hamein chitthiyan mili hain mahtab se'),
    (20, 'Koi bach nahi payega shabab se'),
    (24, 'Aaj aaye hain huzoor benaqab se'),
    (28, 'Guzarishon pe gaur kijiye'),
    (32, 'Guzarishon pe gaur kijiye'),
    (36, 'Baat hui hai baharon ki gulab se'),
    (40, 'Waqfiyatein bhi ho gayi shadaab se'),
    (44, 'Woh toh maangte hain shokhiyan janab se'),
    (48, 'Guzarishon pe gaur kijiye'),
    (52, 'Guzarishon pe gaur kijiye'),
    (56, 'Aashiqana sa mizaj hai adaon mein'),
    (60, 'Woh milayenge suroor bhi fizaon mein'),
    (64, 'Aashiqana sa mizaj hai adaon mein'),
    (68, 'Woh milayenge suroor bhi fizaon mein...'),
]
END_SECONDS = 72

with wave.open(str(Path(__file__).resolve().with_name("guzarish.wav")), "rb") as song:
    SONG_SECONDS = song.getnframes() / song.getframerate()

_font = None


def draw_lyrics(screen):
    global _font
    position = pygame.mixer.music.get_pos() if pygame.mixer.get_init() else -1
    if position < 0:
        return
    seconds = (position / 1000) % SONG_SECONDS
    if seconds < LYRICS[0][0] or seconds >= END_SECONDS:
        return

    line = next(text for start, text in reversed(LYRICS) if seconds >= start)
    if _font is None:
        _font = pygame.font.SysFont("Arial", 22, bold=True)
    label = _font.render(line, True, (255, 225, 150))
    width, height = screen.get_size()
    if label.get_width() > width - 20:
        scale = (width - 20) / label.get_width()
        label = pygame.transform.smoothscale(
            label, (max(1, int(label.get_width() * scale)), max(1, int(label.get_height() * scale)))
        )
    panel = pygame.Surface((width, label.get_height() + 16), pygame.SRCALPHA)
    panel.fill((0, 0, 0, 190))
    screen.blit(panel, (0, height - panel.get_height()))
    screen.blit(label, ((width - label.get_width()) // 2, height - label.get_height() - 8))
