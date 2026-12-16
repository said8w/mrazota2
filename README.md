# Hardcore Мразота (v2)

Обновлённая версия программы (`v2`), упакованная для сборки Android APK через **Capacitor** и **GitHub Actions**.

## Как собрать APK на GitHub
1. Создай новый репозиторий на GitHub (например, `hardcore-mrazota-v2`).
2. Залей туда содержимое этого архива (в корень репозитория должны попасть папки `www/`, `.github/` и файлы `package.json`, `capacitor.config.json`).
3. Перейди во вкладку **Actions** — workflow **Build Hardcore Мразота APK** запустится автоматически (или нажми **Run workflow**).
4. После завершения сборки скачай `app-debug.apk` из раздела **Artifacts** (`Hardcore-Mrazota-v2-debug-apk`).
