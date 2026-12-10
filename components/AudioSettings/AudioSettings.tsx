"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { faGear, faVolumeHigh, faVolumeXmark, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./AudioSettings.module.css";

type Props = {
  musicVolume: number;
  effectsVolume: number;
  onMusicVolumeChange: (volume: number) => void;
  onEffectsVolumeChange: (volume: number) => void;
  onToggleMusicMute: () => void;
  onToggleEffectsMute: () => void;
};

export default function AudioSettings({ musicVolume, effectsVolume, onMusicVolumeChange, onEffectsVolumeChange, onToggleMusicMute, onToggleEffectsMute }: Props) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button ref={settingsButton} className={styles.settingsButton} type="button" aria-label="Audio settings"
        aria-haspopup="dialog" aria-expanded={open} aria-controls="audio-settings-dialog"
        onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
        <FontAwesomeIcon icon={faGear} aria-hidden="true" />
      </button>
      <dialog ref={dialog} id="audio-settings-dialog" className={styles.settingsOverlay}
        aria-labelledby="audio-settings-title" aria-describedby="audio-settings-description"
        onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); dialog.current?.close(); } }}
        onClose={() => { setOpen(false); settingsButton.current?.focus(); }}>
        <header className={styles.settingsHeader}>
          <div className={styles.brand}>
            <Image className={styles.brandIcon} src="/logo.svg" alt="" width={42} height={42} />
            <span><small>THE NAVAL STRATEGY CLASSIC</small><strong>Battleship<span>.</span></strong></span>
          </div>
          <button className={styles.settingsClose} type="button" onClick={() => dialog.current?.close()} aria-label="Close settings" autoFocus>
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </button>
        </header>
        <div className={styles.settingsContent}>
          <p className={styles.eyebrow}>PREFERENCES</p>
          <h2 id="audio-settings-title">Audio settings</h2>
          <p id="audio-settings-description" className={styles.settingsDescription}>Adjust the music and game sounds to your liking.</p>
          {open && <div className={styles.volumeControls}>
            <div className={styles.volumeControl}>
              <div className={styles.volumeLabel}><label htmlFor="music-volume">Music</label><span>{musicVolume}%</span></div>
              <div className={styles.volumeControlRow}>
                <button className={styles.volumeMuteButton} type="button" onClick={onToggleMusicMute} aria-label={musicVolume === 0 ? "Unmute music" : "Mute music"} aria-pressed={musicVolume === 0}><FontAwesomeIcon icon={musicVolume === 0 ? faVolumeXmark : faVolumeHigh} aria-hidden="true" /></button>
                <input id="music-volume" type="range" min="0" max="100" step="1" value={musicVolume} onChange={(event) => onMusicVolumeChange(Number(event.currentTarget.value))} />
              </div>
            </div>
            <div className={styles.volumeControl}>
              <div className={styles.volumeLabel}><label htmlFor="effects-volume">Sound effects</label><span>{effectsVolume}%</span></div>
              <div className={styles.volumeControlRow}>
                <button className={styles.volumeMuteButton} type="button" onClick={onToggleEffectsMute} aria-label={effectsVolume === 0 ? "Unmute sound effects" : "Mute sound effects"} aria-pressed={effectsVolume === 0}><FontAwesomeIcon icon={effectsVolume === 0 ? faVolumeXmark : faVolumeHigh} aria-hidden="true" /></button>
                <input id="effects-volume" type="range" min="0" max="100" step="1" value={effectsVolume} onChange={(event) => onEffectsVolumeChange(Number(event.currentTarget.value))} />
              </div>
            </div>
          </div>}
        </div>
      </dialog>
    </>
  );
}
