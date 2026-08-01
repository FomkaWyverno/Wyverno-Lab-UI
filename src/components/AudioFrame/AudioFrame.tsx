import { useEffect, useRef, useState, type ReactNode } from "react";
import style from "./AudioFrame.module.scss"
import AudioWave, { type AudioBounds } from "../AudioWave/AudioWave";
import DropzoneAudiofile from "../DropzoneAudiofile/DropzoneAudiofile";
import AudioText from "../AudioText/AudioText";

interface IAudioFrameProps {
    title: string;
    /** Текст кнопки для скидання файлу, якщо текст відсутній, буде відсутня кнопка */
    buttonTextResetFile?: string;
    /** Початковий URL (якщо є) */
    url?: string | undefined;
    /** Чи потрібно щоб це вікно приймало ДропЗону та міг отримати файл */
    isDropzone?: boolean;
    /** Текст або компонент який буде відображений вседині дропзони */
    children: ReactNode;
    /** Каллбек зміни URL */
    onFileChange?: (file: File | null) => void;
    /** Івент який викликається при зміні регіона меж аудіо */
    onChangeAudioBounds?: (region: AudioBounds) => void;
}

function AudioFrame({
    title,
    buttonTextResetFile,
    url,
    isDropzone = true,
    onFileChange,
    onChangeAudioBounds,
    children
}: IAudioFrameProps) {
    // Власний стейт для URL. Пріоритет: те, що прийшло в пропсах, або порожньо.
    const [internalUrl, setInteralUrl] = useState<string | undefined>(url);
    const [isSelected, setIsSelected] = useState(false);
    const frameRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (url) {
            if (internalUrl && internalUrl.startsWith('blob:') && internalUrl !== url) {
                URL.revokeObjectURL(internalUrl);
            }
            setInteralUrl(url);
        }
    }, [url]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (!frameRef.current) return;
            const isClickInside = frameRef.current.contains(event.target as Node);
            setIsSelected(isClickInside);
        }

        document.addEventListener('mousedown', handleClickOutside);

        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleFileDrop = (file: File) => {
        if (internalUrl && internalUrl.startsWith("blob:")) {
            URL.revokeObjectURL(internalUrl);
        }

        const newUrl = URL.createObjectURL(file);
        setInteralUrl(newUrl);
        if (onFileChange) onFileChange(file);
    }

    const onResetFile = () => {
        if (internalUrl && internalUrl.startsWith('blob:')) {
            URL.revokeObjectURL(internalUrl);
        }
        setInteralUrl(undefined);
        if (onFileChange) onFileChange(null);
    }

    return (
        <div
            ref={frameRef}
            className={`${style.audioFrame}`}>
            <div className={`${style.headerBox}`}>
                <span className={`${style.title}`}>{title}</span>
                {buttonTextResetFile ? <button className={`${style.resetButton}`} onClick={onResetFile}>{buttonTextResetFile}</button> : ''}
            </div>

            <div className={`${style.box}`}>{internalUrl
                ? <AudioWave url={internalUrl} isSelected={isSelected} onChangeAudioBounds={onChangeAudioBounds} />
                // Якщо тексту для дропзони немає, не створюємо дропзону
                : isDropzone ? <DropzoneAudiofile onFileDropped={handleFileDrop}>{children}</DropzoneAudiofile>
                    : <div className={`${style.emptyTextBox}`}><AudioText>{children}</AudioText></div>}</div>
        </div>
    )
}

export default AudioFrame
