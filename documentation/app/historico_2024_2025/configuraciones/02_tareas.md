---
source: 00 CARGA DE CONFIGURACIONES.xlsx
sheet: TAREAS
rows: 82
---

# TAREAS

| COD TAREAS | Nº | CONCEPTO | TAREA GLOBAL | Requiere V/A (vehiculo, apero y combustibles) | PRECONFIG x Fecha CAMPAÑA+1 | Requiere automat de reparto | Requiere PANTALLA complementaria? |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Obligatorio | Obligatorio | Obligatorio | Obligatorio |  |  |  |  |  |
|  |  | G1. RECOLECCIÓN | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 101 | 101. RECOLECCION CUADRILLA | G1. Recolección | no | no | no | no |  |
| AUTOMÁTICO | 102 | 102. MAQ. VIBRO/BUGGY/COSECHADORA | G1. Recolección | si (diario trabajador) no (diario de cuadrilla) | no | no | no |  |
| AUTOMÁTICO | 103 | 103. LIMPIADORA Y TOLVA | G1. Recolección | no | no | si, por cuadrilla exist | no |  |
| AUTOMÁTICO | 104 | 104. CARGA DE REMOLQUES RECOLECCION | G1. Recolección | si (diario trabajador) | no | si, por cuadrilla exist | si (diario trabajador) | * Pantalla de productividad de remolques/horas/cuadrill |
| AUTOMÁTICO | 106 | 106. RECOLECCIÓN CUAD. SUELO | G1. Recolección | no | no | no | no |  |
| AUTOMÁTICO | 107 | 107. CAMBIAR FARDOS/LIENZOS | G1. Recolección | no | no | no | no |  |
| AUTOMÁTICO | 108 | 108. ENCARGADO/MANIJERO RECOLEC. | G1. Recolección | no | no | no | no |  |
|  |  | G2. PODA Y DESVARETO | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 201 | 201. PODA CON MOTOSIERRA | G2. Poda y Desvareto | no | si | no | no |  |
| AUTOMÁTICO | 202 | 202. PODA MANUAL | G2. Poda y Desvareto | no | si | no | no |  |
| AUTOMÁTICO | 203 | 203. PODA MECANICA CON DISCO | G2. Poda y Desvareto | si (diario trabajador) | si | no | no |  |
| AUTOMÁTICO | 204 | 204. CARGA DE REMOLQUES PODA | G2. Poda y Desvareto | si (diario trabajador) | si | si, por cuadrilla exist | no |  |
| AUTOMÁTICO | 205 | 205. ENCARRAR CUADRILLA | G2. Poda y Desvareto | no | si |  | no |  |
| AUTOMÁTICO | 206 | 206. PICAR PODA | G2. Poda y Desvareto | si (diario trabajador) | si |  | no |  |
| AUTOMÁTICO | 207 | 207. RECOGER LEÑA | G2. Poda y Desvareto | si (diario trabajador) | si |  | no |  |
| AUTOMÁTICO | 208 | 208. DESVARETO MANUAL | G2. Poda y Desvareto | no | si |  | no |  |
| AUTOMÁTICO | 209 | 209. PICADO VARETA | G2. Poda y Desvareto | si (diario trabajador) | si |  | no |  |
| AUTOMÁTICO | 210 | 210. DESVARETO QUIMICO | G2. Poda y Desvareto | no | si |  | no |  |
| AUTOMÁTICO | 211 | 211. PODA MANIJERO | G2. Poda y Desvareto | no | si |  | no |  |
| AUTOMÁTICO | 212 | 212. PODA MECANICA BAJERAS | G2. Poda y Desvareto | si (diario trabajador) | si |  | no |  |
|  |  | G3. LABORES DE SUELO | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 301 | 301. ARAR CALLES | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 302 | 302. DAR RULO | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 303 | 303. DESBROZAR | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 304 | 304. DAR RASTRON | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 305 | 305. SIEMBRA | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 306 | 306. KONSKILDE | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 307 | 307. ESCARIFICADOR | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 308 | 308. GRADA | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 309 | 309. CHISEL Y SEMICHISEL | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 310 | 310. SUBSOLAR | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 311 | 311. CUCHILLA Y TRAILLA | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 312 | 312. VOLTEAR | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 313 | 313. QUEMAR/QUITAR HIERBAS | G3. Labores de suelo | si (diario trabajador) | no | no | no |  |
|  |  | G4. PLANTACIÓN Y REP. | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 401 | 401. PLANTAR/REPLANTAR | G4. Plantacion y Rep. | no | si |  | no |  |
| AUTOMÁTICO | 402 | 402. ARRANCAR | G4. Plantacion y Rep. | no | si |  | no |  |
| AUTOMÁTICO | 403 | 403. SOLTAR-AMARRAR | G4. Plantacion y Rep. | no | si |  | no |  |
| AUTOMÁTICO | 404 | 404. CARGA DE REMOLQUES PLANTACION | G4. Plantacion y Rep. | si (diario trabajador) | no | si, por cuadrilla exist | no |  |
| AUTOMÁTICO | 404 | 405. LIMPIEZA PREVIA REPLANTAR | G4. Plantacion y Rep. | no | si |  | no |  |
|  |  | G5. APLICACIÓN FITO Y FERTI | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 501 | 501. TRATAMIENTO FOLIAR | G5. Aplicación Fito Y ferti | si (diario trabajador) | no |  | si (diario trabajador) | * Pantalla de tratamientos |
| AUTOMÁTICO | 502 | 502. TRATAMIENTO SUELO | G5. Aplicación Fito Y ferti | si (diario trabajador) | no |  | si (diario trabajador) | * Pantalla de tratamientos |
| AUTOMÁTICO | 503 | 503. TRATAMIENTO PISTOLA | G5. Aplicación Fito Y ferti | si (diario trabajador) | no |  | si (diario trabajador) | * Pantalla de tratamientos |
| AUTOMÁTICO | 504 | 504. CARGA DE REMOLQUES APLICAC | G5. Aplicación Fito Y ferti | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 504 | 504. ABONAR (SOLIDO) | G5. Aplicación Fito Y ferti | si (diario trabajador) | no |  | si (diario trabajador) | * Pantalla de tratamientos |
| AUTOMÁTICO | 505 | 505. FERTIRRIGACION (LIQUIDO) | G5. Aplicación Fito Y ferti | no | no |  | si (diario trabajador) | * Pantalla de tratamientos |
|  |  | G6. RIEGO | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 601 | 601. REGAR | G6. Riego | no | no |  | no |  |
| AUTOMÁTICO | 602 | 602. REPASO DE GOMAS RIEGO/ARQUILLOS | G6. Riego | no | no |  | no |  |
| AUTOMÁTICO | 603 | 603. REGAR CON PIPA | G6. Riego | no | no |  | no |  |
| AUTOMÁTICO | 604 | 604. CARGA DE REMOLQUES RIEGO | G6. Riego | si (diario trabajador) | no | no | no |  |
| AUTOMÁTICO | 604 | 604. TIRAR GOMAS | G6. Riego | no | no |  | no |  |
| AUTOMÁTICO | 605 | 605. MANTENIMIENTO BALSA/POZOS/COLECTOR | G6. Riego | no | no |  | no |  |
|  |  | G7. VARIOS | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 701 | 701. LIMPIEZA PATIO, NAVE Y COTIJO | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 702 | 702. LIMPIEZA MAQUINAS/APEROS Y VEHICULOS | G7. Varios | si (diario trabajador) | no |  | no |  |
| AUTOMÁTICO | 703 | 703. PINTAR (DEFINIR EN OBSERVAC) | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 704 | 704. ORDENAR TALLER/NAVE | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 705 | 705. IR A TALLER/REPUESTO | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 706 | 706. IR A OTRA EXPLOTACIÓN (DEFINIR EN OBSERVAC) | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 707 | 707. MANTENIMIENTO MAQUINARIA Y APEROS | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 708 | 708. MANTENIMIENTO VEHICULOS | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 709 | 709. MANTENIMIENTO DE CAMINOS Y FLORA | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 710 | 710. MANTENIMIENTO NAVE/CORTIJO | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 711 | 711. MANTENIMIENTO INSTALAC (TOLVAS) | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 712 | 712. MANTENIMIENT. VARIOS (DEFINIR EN OBSERVAC) | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 713 | 713. SEGURIDAD Y VIGILANCIA | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 714 | 714. CARGA/DESCARGA DE CAMIÓN | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 715 | 715. VACACIONES | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 716 | 716. OTROS (DEFINIR EN OBSERVAC y COMUNICAR A OFI) | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 717 | 717. ENCARGADO | G7. Varios |  | no | Si rellena diario trabajador se anula | no |  |
| AUTOMÁTICO | 751 | 751. CHALET | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 752 | 752.REPARTO AGROGENIL | G7. Varios |  | no |  | no |  |
| AUTOMÁTICO | 797 | FESTIVO NO TRABAJADO | G7. Varios |  | no |  | no |  |
|  |  | G8. TRANSPORTE | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 801 | 801. PORTE CAMIÓN A FÁBRICA/INDUSTRIA | G8. Transporte | si (diario trabajador) | no | no | si | * Pantalla foto tickets |
|  |  | G9. MAQUILA (INDUSTRIA) | * modulable por rol usuario |  |  |  |  |  |
| AUTOMÁTICO | 901 | 901. MAQUILA | G9. Maquila | no | no | no | no | no |
|  |  | G10. Ir a otra explotación |  |  |  |  |  |  |
