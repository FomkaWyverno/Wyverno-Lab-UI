
interface IPythonAPI {

    /**
     * Перевіряє чи це інтеграції з Ріпером
     */
    is_reaper_integration(): Promise<boolean>;

    /**
     * Повертає Data URL Base64 для файла обробки
     */
    get_reaper_proc_audio(): Promise<string>;

    /**
     * Повертає Data URL Base64 для аудіо файлу референса
     */
    get_reaper_ref_audio(): Promise<string>;

    /**
     * Повертає імя файлу яке потрібно обробити
     */
    get_reaper_proc_basename_audio(): Promise<string>;

    /**
     * Повертає імя референсного файлу
     */
    get_reaper_ref_basename_audio(): Promise<string>;

    /**
     * Запускає обробку Wyverno Lab поверне DATA URL обробленого файлу
     * @param json_payload дані про аудіо
     */
    wyverno_lab_process(json_payload: string): Promise<string>;

    /**
     * Зберігає останній результат Wyverno Lab.
     * Якщо все пройшло успішно поверне True
     * Якщо користувач закрив вікно збереження False
     * Якщо помилка поверне рядок з описом помилки
     */
    save_last_result(): Promise<string | boolean>
}

interface PyWebView {
    api: IPythonAPI;
}

declare const pywebview: PyWebView;

interface Window {
    pywebview: PyWebView;
}