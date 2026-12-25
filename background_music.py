from pathlib import Path

import pygame


def play_background_music():
    """Play the local song quietly while the ASCII renderer runs."""
    song = Path(__file__).resolve().with_name("guzarish.wav")
    try:
        if not pygame.mixer.get_init():
            pygame.mixer.init()
        pygame.mixer.music.load(str(song))
        pygame.mixer.music.set_volume(0.35)
        pygame.mixer.music.play(loops=-1)
    except (pygame.error, OSError) as exc:
        print(f"Background music unavailable: {exc}")
