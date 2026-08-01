import { useCallback, useEffect, useRef, useState } from 'react';
import AudioFrame from '../AudioFrame/AudioFrame'
import MintHighlight from '../MintHighlight/MintHighlight'
import style from './AudioInputGroup.module.scss'
import type { AudioBounds } from '../AudioWave/AudioWave';

export interface LabFile {
    name: string;
    getData: () => Promise<string>;
}

export interface IAudioInputGroup {
    process?: LabFile | null;
    reference?: LabFile | null;
}

/**
 * Конвертує вміст файлу у Base64
 * @param file Файл
 * @returns Проміс який поверне base64 вміст файлу
 */
function fileToDataString(file: File): Promise<string> {
    return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
}

/**
 * Перевіряє чи передана змінна є інтерфейсом LabFile
 * @param file файл
 * @returns {file is LabFile}
 */
function isLabFile(file: any): file is LabFile {
    return (
        file &&
        typeof file.name === 'string' &&
        typeof file.getData === 'function'
    )
}

interface IAudioInputGroupProps {
    /** Івент сповіщення про зміну файлів у вхідних даних */
    onChangeAudio?: (audioInput: IAudioInputGroup) => void;

    /** Івент який викликається при зміні регіона меж аудіо для обробки */
    onChangeAudioBoundsProcess?: (region: AudioBounds) => void;
    /** Івент який викликається при зміні регіона меж аудіо як референсу */
    onChangeAudioBoundsReference?: (region: AudioBounds) => void;

    /** Початковий URL (якщо є) для обробки */
    processLabFile?: LabFile;
    /** Початковий URL (якщо є) для референсу */
    referenceLabFile?: LabFile;
}

function AudioInputGroup({
    onChangeAudio,
    onChangeAudioBoundsProcess,
    onChangeAudioBoundsReference,

    processLabFile,
    referenceLabFile
}: IAudioInputGroupProps) {
    const audioInputRef = useRef<IAudioInputGroup>({});

    // Стани для того, щоб processLabFile та referenceLabFile міг передати url у AudioFrame, змінюється виключно при змінні processLabFile та referenceLabFile, через зміну onFileChange у AudioFrame не змінюється
    const [internalProcUrl, setInternalProcUrl] = useState<string | undefined>();
    const [internalRefUrl, setInternalRefUrl] = useState<string | undefined>();

    const updateAudioInput = useCallback((type: keyof IAudioInputGroup & string, file: File | LabFile | null) => {
        if (!file) {
            audioInputRef.current[type] = null;
        } else if (isLabFile(file)) { // Перевірка на LabFile - у звичайного File не існує поля data
            audioInputRef.current[type] = file;
        } else { // Якщо не пройшло перевірку це звичайний File
            audioInputRef.current[type] = {
                name: file.name,
                getData: () => fileToDataString(file)
            }
        }

        if (onChangeAudio) onChangeAudio(audioInputRef.current);
    }, [onChangeAudio]);

    useEffect(() => {
        if (processLabFile) {
            updateAudioInput('process', processLabFile);
            (async () => {
                const getData = audioInputRef.current.process?.getData
                if (getData) {
                    setInternalProcUrl(await getData())
                }
            })();
        }
    }, [processLabFile]);

    useEffect(() => {
        if (referenceLabFile) {
            updateAudioInput('reference', referenceLabFile);
            (async () => {
                const getData = audioInputRef.current.reference?.getData;
                if (getData) {
                    setInternalRefUrl(await getData());
                }
            })();
        }
    }, [referenceLabFile]);

    const onFileChangeProcess = (file: File | null) => updateAudioInput('process', file);
    const onFileChangeReference = (file: File | null) => updateAudioInput('reference', file);

    return (
        <div className={`${style.audioGroup}`}>
            <AudioFrame
                title='Файл для обробки'
                buttonTextResetFile='Скинути'
                onFileChange={onFileChangeProcess}
                onChangeAudioBounds={onChangeAudioBoundsProcess}
                url={internalProcUrl}>
                Перетягни сюди <MintHighlight>аудіо-файл</MintHighlight> або обери
            </AudioFrame>
            <AudioFrame
                title='Референс файл'
                buttonTextResetFile='Скинути'
                onFileChange={onFileChangeReference}
                onChangeAudioBounds={onChangeAudioBoundsReference}
                url={internalRefUrl}>
                Додай референсний <MintHighlight>аудіо-файл</MintHighlight> або обери
            </AudioFrame>
        </div>
    )
}

export default AudioInputGroup
