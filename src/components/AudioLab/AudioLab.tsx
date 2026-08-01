import { useEffect, useRef, useState } from 'react'
import AudioFrame from '../AudioFrame/AudioFrame'
import AudioInputGroup, { type IAudioInputGroup, type LabFile } from '../AudioInputGroup/AudioInputGroup'
import style from './AudioLab.module.scss'
import LabControll from '../LabControll/LabControll';
import type { AudioBounds } from '../AudioWave/AudioWave';
import MintHighlight from '../MintHighlight/MintHighlight';

interface ProcessSettingsDTO {
    isEQ: boolean;
    isCompressor: boolean;
}

interface FileDTO {
    fileName: string;
    data: string;

    bounds: AudioBounds
}

interface ProcessDTO {
    process: FileDTO;
    reference: FileDTO;
    settings: ProcessSettingsDTO
}

interface IAudioLabProps { }

function AudioLab({

}: IAudioLabProps) {
    // Файли які ініцілізуються разом з програмою, якщо це інтеграція з Reaper
    const [processLabFile, setProcessLabFile] = useState<LabFile | undefined>();
    const [referenceLabFile, setReferenceLabFile] = useState<LabFile | undefined>();
    
    const [resultUrl, setResultUrl] = useState<string | undefined>(undefined);
    const [isReadyToProcess, setIsReadyToProcess] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const audioInputRef = useRef<IAudioInputGroup>(null);
    const boundsProcessRef = useRef<AudioBounds>(null);
    const boundsReferenceRef = useRef<AudioBounds>(null);

    const eqRef = useRef(true);
    const compressorRef = useRef(true);

    // При ініцілізації звернутись до Пайтона, за інформацію про інтеграції
    useEffect(() => {
        const waitForApiMethod = async (methodName: string, maxAttempts: number = 50): Promise<boolean> => {
            for (let i = 0; i < maxAttempts; i++) {
                const api = (window as any).pywebview?.api;
                if (api && typeof api[methodName] === 'function') return true;
                await new Promise(resolve => setTimeout(resolve, 30));
            }

            return false;
        }

        const reaperIntegration = async () => {
            
            if (!window.pywebview || !window.pywebview.api) {
                console.warn("WyvernoLab: API don't init")
                return;
            }

            const api = window.pywebview.api;

            // Очікуємо ініцілізації методів у PyWebview
            const isReady = await waitForApiMethod('is_reaper_integration');

            if (!isReady) { // Якщо не ініцілізується тоді просто ігноруємо подальші дії
                console.error('PyWebview API dont init!!')
                return;
            }

            try {
                if (await api.is_reaper_integration()) {
                    const [procData, refData, procFilename, refFilename] = await Promise.all([
                        api.get_reaper_proc_audio(),
                        api.get_reaper_ref_audio(),
                        api.get_reaper_proc_basename_audio(),
                        api.get_reaper_ref_basename_audio()
                    ]);

                    if (procData) setProcessLabFile({
                        name: procFilename,
                        getData: async () => procData
                    });
                    if (refData) setReferenceLabFile({
                        name: refFilename,
                        getData: async () => refData
                    });
                }
            } catch (error) {
                console.error('Error reaper init: ', error);
            }

        }
        
        if (window.pywebview) {
            reaperIntegration();
        } else {
            window.addEventListener('pywebviewready', reaperIntegration);
        }

        return () => window.removeEventListener('pywebviewready', reaperIntegration);
    }, [])

    const onChangeAudioInput = (audioInput: IAudioInputGroup) => {
        audioInputRef.current = audioInput;
        const { process, reference } = audioInput;
        setIsReadyToProcess(!!(process && reference));
    }

    const onClickProcess = async () => {
        const audioInput = audioInputRef.current;
        const processFile = audioInput?.process;
        const referenceFile = audioInput?.reference;

        const processBounds = boundsProcessRef.current;
        const referenceBounds = boundsReferenceRef.current;

        if (!isProcessing && isReadyToProcess && processFile && referenceFile && processBounds && referenceBounds) {
            setIsProcessing(true);
            const [processData, referenceData] = await Promise.all([
                processFile.getData(),
                referenceFile.getData()
            ]);

            const processDTO: ProcessDTO = {
                process: {
                    fileName: processFile.name,
                    data: processData,
                    bounds: processBounds
                },
                reference: {
                    fileName: referenceFile.name,
                    data: referenceData,
                    bounds: referenceBounds
                },
                settings: {
                    isEQ: eqRef.current,
                    isCompressor: compressorRef.current
                }
            }

            const dataURL = await window.pywebview?.api.wyverno_lab_process(JSON.stringify(processDTO));
            setResultUrl(dataURL);
            console.log('Wyverno lab processed')

            setIsProcessing(false);
        }
    }

    const onClickSave = async () => {
        if (!resultUrl) return;

        const result = await window.pywebview?.api.save_last_result();

        if (typeof result === 'boolean') {
            if (result) {
                console.log(`Save latest processed file!`)
            } else {
                console.log(`Window - choose save-path is closed by user`);
            }
            return
        }

        if (typeof result === 'string') console.error(result);
    }


    const onChangeBoundsProcess = (bounds: AudioBounds) => boundsProcessRef.current = bounds;
    const onChangeBoundsReference = (bounds: AudioBounds) => boundsReferenceRef.current = bounds;

    const onChangeEQ = (check: boolean) => eqRef.current = check;
    const onChangeCompressor = (check: boolean) => compressorRef.current = check;

    return (
        <div className={`${style.labContainer}`}>
            <AudioInputGroup
                onChangeAudio={onChangeAudioInput}
                onChangeAudioBoundsProcess={onChangeBoundsProcess}
                onChangeAudioBoundsReference={onChangeBoundsReference}
                processLabFile={processLabFile}
                referenceLabFile={referenceLabFile}
            />
            <div className={`${style.controllAndResultBox}`}>
                <LabControll
                    onClickProcess={onClickProcess}
                    onClickSave={onClickSave}
                    isReadyToProcess={isReadyToProcess}
                    isProcessing={isProcessing}
                    hasProcessed={!!(resultUrl)}
                    onChangeCheckboxEQ={onChangeEQ}
                    onChangeCheckboxCompressor={onChangeCompressor}
                    textToProcess='Обробка'
                    textProcessing='Обробляється'
                    textSave='Зберегти' />
                <AudioFrame title='Результат' url={resultUrl} isDropzone={false}>
                    Зробіть першу <MintHighlight>обробку</MintHighlight>
                </AudioFrame>
            </div>

        </div>
    )
}

export default AudioLab
