#!/data/data/com.termux/files/usr/bin/bash

cd "$(dirname "$0")" || exit 1

command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock

while true; do
  node index.js
  codigo=$?
  case $codigo in
    0|130|143)
      echo "NyxBot terminó (código $codigo)."
      break ;;
    2)
      echo "⛔ WhatsApp cerró la sesión. Borra la carpeta auth/ y vuelve a ejecutar para vincular."
      break ;;
    3)
      echo "⛔ Hay otra instancia usando esta sesión. Revisa con: ps aux | grep node  (y cierra la otra)."
      break ;;
  esac
  echo "⚠️ NyxBot se cerró con código $codigo. Reiniciando en 5 s... (Ctrl+C para cancelar)"
  sleep 5
done
