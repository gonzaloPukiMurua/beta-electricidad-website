@echo off
setlocal EnableExtensions
:: ============================================================================
::  Sincronizador ERP -> Web (Supabase)
::
::  Uso:
::    sincronizar.bat          manual: muestra todo en pantalla y pausa si falla
::    sincronizar.bat /auto    tarea programada: sin pausas, deja un log en logs\
::
::  Solo LEE el ERP (copia los DBF a una carpeta temporal). Compara contra
::  lo que hay en Supabase, asi que si una corrida falla la siguiente se
::  pone al dia sola.
:: ============================================================================

:: --- CONFIGURACION (editar si cambian las rutas) ----------------------------
set "DATOS=C:\a\datos"
set "DIAS_LOGS=90"
:: ----------------------------------------------------------------------------

set "SCRIPTS=%~dp0"
set "LOGS=%SCRIPTS%logs"
set "PYTHONIOENCODING=utf-8"
set "PYTHONUTF8=1"

:: Python: el instalado por el usuario si existe (el alias de WindowsApps
:: puede no andar en una tarea programada); si no, el del PATH.
set "PYTHON=python"
if exist "%LOCALAPPDATA%\Python\bin\python.exe" set "PYTHON=%LOCALAPPDATA%\Python\bin\python.exe"

:: Fecha y hora sin depender de la configuracion regional
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmm"') do set "STAMP=%%i"

if not exist "%LOGS%" mkdir "%LOGS%"

if /i "%~1"=="/auto" (
    call "%~f0" /run > "%LOGS%\sync_%STAMP%.log" 2>&1
    exit /b %errorlevel%
)
if /i "%~1"=="/run" goto :sincronizar

:: Modo manual
call :sincronizar
if errorlevel 1 (
    echo.
    echo  La sincronizacion fallo. Revisa los mensajes de arriba.
    pause
    exit /b 1
)
timeout /t 5 >nul
exit /b 0

:: ============================================================================
:sincronizar
echo === Sincronizador ERP ^> Web  %STAMP% ===
echo Python: %PYTHON%

:: Lee una copia de los DBF, compara contra Supabase y sube solo lo que
:: cambio. Si el ERP trae muy pocos articulos o habria que desactivar
:: demasiados, frena sin escribir (codigo 2) y queda en el log.
echo.
echo [1/2] Sincronizando ERP con Supabase...
"%PYTHON%" "%SCRIPTS%sincronizar_erp.py" --datos "%DATOS%"
if errorlevel 1 (
    echo ERROR en la sincronizacion. Revisa logs\sincronizar_erp.log, el .env y la conexion.
    exit /b 1
)

:: Respaldo semanal de Supabase (solo si el ultimo tiene 7 dias o mas).
:: Si falla, la sincronizacion ya quedo hecha; se informa como error para
:: que se vea en el log y se reintenta en la proxima corrida.
echo.
echo [2/2] Respaldo semanal de Supabase...
"%PYTHON%" "%SCRIPTS%respaldar_supabase.py" --si-pasaron-dias 7
set "ERROR_RESPALDO=%errorlevel%"

:: Limpieza: archivos viejos (forfiles da error si no hay nada que borrar)
forfiles /p "%LOGS%" /m sync_*.log /d -%DIAS_LOGS% /c "cmd /c del @path" >nul 2>&1

echo.
echo === Sincronizacion completada ===
if not "%ERROR_RESPALDO%"=="0" (
    echo ERROR: el respaldo semanal fallo. Se reintenta en la proxima corrida.
    exit /b 1
)
exit /b 0
