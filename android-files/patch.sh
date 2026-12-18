#!/bin/sh
# Дорабатывает сгенерированный Android-проект: «назад», микрофон, иконка, версия.
set -e
M=android/app/src/main
cp android-files/MainActivity.java $M/java/tj/mrazota/hardcore/MainActivity.java
cp -r android-files/res/. $M/res/
sed -i 's#</manifest>#<uses-permission android:name="android.permission.RECORD_AUDIO" /><uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" /></manifest>#' $M/AndroidManifest.xml
sed -i "s/versionCode 1\$/versionCode ${GITHUB_RUN_NUMBER:-1}/; s/versionName \"1.0\"/versionName \"2.${GITHUB_RUN_NUMBER:-0}\"/" android/app/build.gradle
