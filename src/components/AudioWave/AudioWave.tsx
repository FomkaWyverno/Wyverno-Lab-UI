import style from './AudioWave.module.scss'
import { useEffect, useRef, useState } from 'react'
import WaveSurfer from 'wavesurfer.js'
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.js'
import PauseIcon from '@/assets/icons/pause.svg?react'
import PlayIcon from '@/assets/icons/play.svg?react'

export interface AudioBounds {
    start: number;
    end: number;
}

interface IAudioWaveProps {
    /** Чи активна зараз ця хвиля (для фокусу клавіатури) */
    isSelected: boolean;
    /** URL або Blob-URL аудіофайлу */
    url: string;
    /** Івент який викликається при зміні регіона меж аудіо. Якщо відсутністній не буде створений регіон */
    onChangeAudioBounds?: (region: AudioBounds) => void;
    /** Колір неактивної частини хвилі */
    waveColor?: string;
    /** Колір прогресу відтворення */
    progressColor?: string;
    /** Колір вертикального курсору */
    cursorColor?: string;
}
/**
 * Форматує час у форматі mm:ss (наприклад, 01:10)
 * @param seconds 
 * @returns 
 */
function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    const formattedMins = mins.toString().padStart(2, '0');
    const formattedSecs = secs.toString().padStart(2, '0');

    return `${formattedMins}:${formattedSecs}`
}
/**
 * Сповіщує зміну регіону меж аудіо
 * @param region регіон меж аудіо
 * @param onChangeAudioBounds функція калбек для сповіщення
 */
function dispatchChangeAudioBounds(region: Region, onChangeAudioBounds?: (region: AudioBounds) => void) {
    if (onChangeAudioBounds) {
        onChangeAudioBounds({
            start: region.start,
            end: region.end
        })
    }
}

/**
 * Компонент AudioWave — аудіо-плеєр з підтримкою регіонів
 * та обмеженням відтворення (капсула часу).
 */
function AudioWave({
    isSelected,
    url,
    waveColor,
    progressColor,
    cursorColor,
    onChangeAudioBounds
}: IAudioWaveProps) {
    // --- Посилання на DOM та екземпляри плагінів ---
    const containerRef = useRef<HTMLDivElement>(null);
    const waveSurferRef = useRef<WaveSurfer | null>(null);
    const regionPluginRef = useRef<RegionsPlugin | null>(null);
    const [isFirstLoad, setIsFirstLoad] = useState(true);

    // --- Рефи для внутрішньої логіки (без перерендерів) ---
    const regionRef = useRef<Region | null>(null);
    /** Прапорець: чи була зупинка викликана досягненням кінця регіону */
    const wasRegionEndRef = useRef(false);
    /** Чи грав трек до того, як користувач почав його перетягувати */
    const isPlayBeforeDragRef = useRef(false);

    // --- Стейт для відображення в UI ---
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isPlay, setIsPlay] = useState(false);
    /** Ключ для перезапуску CSS-анімації іконки спалаху */
    const [animationKey, setAnimationKey] = useState(0);

    /**
     * Основний ефект: Ініціалізація WaveSurfer та налаштування подій
     */
    useEffect(() => {
        if (!containerRef.current) return;

        const colors = {
            mint: "#7fffdd",
            dark_mint: "#41b495",
        }



        // Ініціалізація головного плеєра
        const ws = WaveSurfer.create({
            container: containerRef.current,
            height: containerRef.current.offsetHeight,
            waveColor: waveColor ? waveColor : colors.mint,
            progressColor: progressColor ? progressColor : colors.dark_mint,
            cursorColor: cursorColor ? cursorColor : colors.mint,
            cursorWidth: 1,
            mediaControls: false,
            interact: true,
            dragToSeek: true,
        });

        // Створюємо плагін регіонів
        if (onChangeAudioBounds) {
            const regionPlugin = RegionsPlugin.create();
            regionPluginRef.current = regionPlugin;

            ws.registerPlugin(regionPlugin)
        }


        ws.load(url);

        // Скидання часу при зміні джерела
        ws.on('load', () => {
            setTime(0)
        });

        // Налаштування при готовності аудіо
        ws.on(`ready`, duration => {
            setDuration(duration)

            if (onChangeAudioBounds && regionPluginRef.current) {
                const audioBounds = regionPluginRef.current.addRegion({
                    start: 0,
                    drag: true,
                    end: ws.getDuration(),
                    minLength: 0.5
                });

                audioBounds.on('update-end', () => {
                    dispatchChangeAudioBounds(audioBounds, onChangeAudioBounds);
                });

                dispatchChangeAudioBounds(audioBounds, onChangeAudioBounds);

                regionRef.current = audioBounds;
            }
        });

        // Події відтворення
        ws.on('play', () => {
            setIsPlay(true)
            setAnimationKey(prev => prev + 1); // Запуск анімації
            wasRegionEndRef.current = false; // Скидаємо прапорець при ручному запуску
            setIsFirstLoad(false);
        });
        ws.on('pause', () => {
            setIsPlay(false);

            // Перевіряємо, чи це кінець файлу або кінець нашого регіону
            const isEnd = ws.getCurrentTime() === ws.getDuration();

            // Якщо пауза "природна" (користувач сам натиснув), показуємо анімацію.
            // Якщо це авто-пауза в кінці регіону — анімацію не тригеримо.
            if (!isEnd && !wasRegionEndRef.current) setAnimationKey(prev => prev + 1);
        });

        // Обробка Drag курсору (Seek)
        ws.on('dragstart', () => {
            if (ws.isPlaying()) {
                isPlayBeforeDragRef.current = true;
                ws.pause();
            }
        });

        ws.on('dragend', () => {
            // Повертаємо відтворення, якщо воно було активним до драгу
            if (isPlayBeforeDragRef.current) {
                isPlayBeforeDragRef.current = false;
                // Невелика затримка для стабілізації аудіо-буфера. (Фіксить блимання коли ще внутрішньо курсор не був переміщений до переміщеної візуально точки, після затримки внутрішньо курсор переходить у переміщену точку та починає відтворюватись)
                setTimeout(() => ws.play(), 250);
            }
        });

        /**
         * Головна логіка обмеження: не даємо вийти за межі регіону
         */
        ws.on('timeupdate', () => {
            const currentTime = ws.getCurrentTime();

            const region = regionRef.current;
            if (region) {
                const { start, end } = region

                // Точність порівняння до 4 знаків, щоб уникнути мікро-циклів JS
                const isPastEnd = parseFloat(currentTime.toFixed(4)) > parseFloat(end.toFixed(4));
                const isBeforeStart = parseFloat(currentTime.toFixed(4)) < parseFloat(start.toFixed(4));

                // 1. Повертаємо курсор в межі, якщо він за межами регіону
                if (isPastEnd || isBeforeStart) {
                    ws.setTime(start);
                }

                // 2. Якщо під час гри дійшли до кінця капсули — зупиняємо
                if (currentTime > end) {
                    ws.pause();
                    wasRegionEndRef.current = true;
                }
            }

            setTime(ws.getCurrentTime())
        });
        waveSurferRef.current = ws;

        // Очистка при видаленні компонента
        return () => {
            waveSurferRef.current?.destroy();
            regionPluginRef.current?.destroy();
        }
    }, [url, waveColor, progressColor]);

    /**
     * Ефект для обробки гарячих клавіш (Пробіл)
     */
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Реагуємо на пробіл тільки якщо цей компонент вибрано
            if (e.code === 'Space' && isSelected) {
                e.preventDefault();
                const ws = waveSurferRef.current;
                // Перевіряємо, чи не виконується зараз пошук (seeking)
                if (ws && !ws.isSeeking()) {
                    ws.playPause();
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isSelected]);


    return (
        <div className={`${style.wavewrapper} ${isSelected ? style.active : ''}`}>
            {/* Таймлайн: Поточний час / Загальна тривалість */}
            <span className={`${style.timeline}`}>{`${formatTime(time)}/${formatTime(duration)}`}</span>
            {/* Візуальний індикатор стану (Flash Icon) */}
            {isFirstLoad ? '' : <div key={animationKey}
                className={`${style.iconFlash}`}>
                {isPlay
                    ? <PlayIcon />
                    : <PauseIcon />}
            </div>}
            {/* Контейнер, куди WaveSurfer малює хвилю */}
            <div className={`${style.wavecontainer}`} ref={containerRef} />
        </div>
    )
}

export default AudioWave
