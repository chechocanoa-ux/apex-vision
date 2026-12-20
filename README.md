# APEX Vision 0.2.1
Herramienta experimental independiente para un palista en C1 o K1. Abre index.html en Chrome, selecciona un MP4 H.264, ajusta FPS y pulsa Detectar pose. La primera ejecución descarga la biblioteca MediaPipe desde jsDelivr y el modelo de Google. El vídeo se procesa localmente. Cada imagen se estima por separado. Para revisión manual, oculta la pose, selecciona fase, lado de paleo y medida, toca los puntos y pulsa Registrar. El CSV de la interfaz recoge los registros manuales. Descárgalo antes de cerrar.

## Procesamiento completo
Python 3.12, FFmpeg con libx264 y vídeo de frecuencia constante. Usa una carpeta de salida nueva. El programa escribe un MP4 sin sonido a velocidad original y un CSV por cuadro. Las coordenadas en píxeles pertenecen al vídeo de entrada sin las bandas. Para varias personas, recorta primero alrededor del palista.
```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
curl -fL https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task -o full.task
python -m unittest
python pose.py video.mp4 --out resultado
```
SHA256 de full.task probado: 5134a3aad27a58b93da0088d431f366da362b44e3ccfbe3462b3827a839011b1

I/D son lados anatómicos inferidos. Pueden invertirse con la perspectiva. El motor Python usa seguimiento temporal y filtra presencia y visibilidad inferiores a 0,65. El navegador filtra visibilidad. Los resultados pueden diferir. Se estiman ángulos internos de muñeca-codo-hombro y codo-hombro-cadera en el plano de imagen. Las fases, la pala y el conteo por eventos aún son manuales. En K1 registra un evento por ciclo del mismo lado y verifica alternancia. No infieras correcciones de un ángulo aislado.

Bibliografía en research y Fuentes.html. Guía didáctica en Tecnica.html. La demo personal y las grabaciones se distribuyen fuera del repositorio.

## Ficha de fase
Con el video pausado, elige la fase y el lado, escribe la observación y pulsa Señalar. Toca el video para colocar el número. Exporta el PNG antes de cambiar de cuadro. La ficha usa las observaciones del entrenador. Consulta [criterios por fase](research/fases.md).
