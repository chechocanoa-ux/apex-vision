---
name: paddle-biomechanics
description: Revisar video lateral de C1 o K1 y mediciones de APEX Vision para un informe técnico en español.
---
Inspecciona metadatos con ffprobe. Distingue tiempo real y reproducción editada. Comprueba modalidad, lado de paleo, perspectiva y visibilidad. Si falta el CSV, extrae cuadros con FFmpeg y marca manualmente solo los puntos visibles. Conserva tiempos, dimensiones y puntos en píxeles. Usa index.html como referencia de las fórmulas. Codo interno entre muñeca, codo y hombro. Hombro entre codo, hombro y cadera. Pértiga respecto de la vertical de imagen. No infieras rotación 3D ni fuerza.
Separa contacto, vertical, fin del impulso, salida y recobro. En C1 diferencia el paso por la cadera de la salida y verifica si se aprecia corrección en J. En K1 registra lado de pala activa. Entre dos entradas del mismo lado hay un ciclo si hubo una entrada contraria. Distingue ciclos/min de paladas/min. Descarta intervalos incompletos y comunica incertidumbre temporal y puntos ocultos.
Entrega tabla por ciclo y cuadros con tiempos. Consulta Fuentes.html y verifica en la publicación cualquier recomendación. Distingue observación, hipótesis, ejercicio y criterio de reevaluación. Si faltan datos, propone una toma adicional concreta. No subas videos ni sincronices sensores.

Consulta Tecnica.html por modalidad y fase. Trata las transcripciones de YouTube como material pedagógico y cita el minuto. En C1 deja sin puntuar los ángulos finales contradictorios de 03:00 y 03:34. En K1 no compares ángulos sin eje confirmado con la vertical de pantalla. Registra contacto, inmersión completa, vertical, inicio de extracción y hoja fuera. En K1 mide el intervalo aéreo hasta la entrada opuesta. Para cada consejo identifica cuadro, lado, repetición, consigna y reevaluación a igual ritmo.

En v0.2 usa pose.py según README para un único palista a frecuencia constante. Contrasta con marcas manuales usando los mismos puntos y lados. Documenta cobertura y discrepancias por separado. Consulta research/Piraguismo.csv y verifica el nivel de acceso antes de atribuir hallazgos.

Consulta research/fases.md para las fichas por evento. No apliques criterios de va’a a otras modalidades.

En C1 lateral, tras pose.py usa scan.cjs según README. Confirma FPS, proa y continuidad de lectura. Separa verticales candidatas de contacto y salida observados. Informa cuántos cuadros tienen ángulo y comprueba los cruces contra marcas manuales sin rellenar huecos. No usar el detector de C1 en K1.
