@echo off
echo Exporting royalsuite database...
"C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" -U postgres -d royalsuite -f royalsuite_backup.sql
echo Done! Database backup saved to royalsuite_backup.sql.
pause
